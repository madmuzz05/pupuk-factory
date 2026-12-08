// Melengkapi tiket yang dibuat Sentry di Linear: deskripsinya kosong, jadi isi laporan diambil
// dari API Sentry (stack trace) dan, bila bisa, endpoint dibaca dari kode di GitHub.
// Semua panggilan hanya membaca. Gagal = null, bot tetap jalan dengan judul + tautan saja.

const SENTRY_API = "https://sentry.io/api/0";
const MAKS_FRAME = 5;
// Folder aplikasi di repo: path absolut di server (mis. /home/<user>/pupuk-factory/api-go/x.go) dipotong mulai dari sini.
const FOLDER_APLIKASI = /(?:^|\/)((?:api-go|web-react)\/.+)$/;
const POLA_HANDLER = /HandleFunc\(\s*"([A-Z]+ \/[^"]*)"/;

// URL lampiran Sentry di tiket Linear → { org, issueId, eventId }.
export function uraiUrlSentry(url = "") {
  const m = String(url).match(/organizations\/([^/]+)\/issues\/(\d+)(?:\/events\/([0-9a-f]+))?/);
  return m ? { org: m[1], issueId: m[2], eventId: m[3] || "latest" } : null;
}

export function pathRepo(filename = "") {
  const m = filename.match(FOLDER_APLIKASI);
  return m ? m[1] : filename.split("/").slice(-2).join("/");
}

// JSON issue + event dari API Sentry → ringkasan untuk tiket (fungsi murni, dites).
// Sengaja tidak memuat server_name, user, atau isi variabel: tiket dibaca banyak orang.
export function ringkasEventSentry(issue, event) {
  const tag = (k) => event.tags?.find((t) => t.key === k)?.value;
  const ex = event.entries?.find((e) => e.type === "exception")?.data?.values?.at(-1);
  const frames = (ex?.stacktrace?.frames ?? [])
    .filter((f) => f.inApp)
    .reverse() // Sentry: luar → dalam. Tiket: dalam (tempat error) lebih dulu.
    .slice(0, MAKS_FRAME)
    .map((f) => ({ file: pathRepo(f.filename || f.absPath || ""), line: f.lineNo, fn: f.function }));
  return {
    shortId: issue.shortId,
    permalink: issue.permalink,
    level: issue.level,
    count: Number(issue.count) || 0,
    userCount: Number(issue.userCount) || 0,
    firstSeen: issue.firstSeen,
    error: ex ? `${ex.type}: ${ex.value}` : event.title || issue.title,
    release: tag("release") || event.release?.version,
    environment: tag("environment"),
    runtime: tag("runtime"),
    frames,
    endpoint: null,
  };
}

// Baris "METODE /path" terdekat di atas baris error (Go net/http: mux.HandleFunc("GET /x", ...)).
export function cariEndpoint(teksFile, line, jangkauan = 15) {
  const baris = String(teksFile).split("\n");
  for (let i = Math.min(line, baris.length) - 1; i >= Math.max(0, line - 1 - jangkauan); i--) {
    const m = baris[i].match(POLA_HANDLER);
    if (m) return m[1];
  }
  return null;
}

// Markdown bagian "## Laporan Sentry". laporan null → cukup judul error + tautan lampiran.
export function susunLaporanSentry(laporan, cadangan = {}) {
  if (!laporan) {
    return [
      `- Error: \`${cadangan.judul ?? "(tanpa judul)"}\``,
      `- Issue: ${cadangan.url ?? "-"}`,
      "- _Stack trace tidak diambil (SENTRY_TOKEN kosong atau API Sentry gagal). Buka tautan di atas._",
    ].join("\n");
  }
  const pertama = laporan.firstSeen ? ` · pertama ${laporan.firstSeen.slice(0, 16).replace("T", " ")} UTC` : "";
  const env = [
    laporan.release && `Release: \`${laporan.release}\``,
    laporan.environment && `env: \`${laporan.environment}\``,
    laporan.runtime && `runtime ${laporan.runtime}`,
  ].filter(Boolean).join(" · ");
  return [
    `- Issue: [${laporan.shortId}](${laporan.permalink}) · level ${laporan.level} · ${laporan.count} event · ${laporan.userCount} user${pertama}`,
    `- Error: \`${laporan.error}\``,
    ...(laporan.endpoint ? [`- Endpoint (dibaca dari kode ${laporan.endpoint.sumber}): \`${laporan.endpoint.nilai}\``] : []),
    ...(env ? [`- ${env}`] : []),
    ...(laporan.frames.length
      ? ["- Stack in-app (dalam → luar):", ...laporan.frames.map((f) => `  - \`${f.file}:${f.line}\` in \`${f.fn}\``)]
      : []),
  ].join("\n");
}

async function sentryGet(path, env) {
  const res = await fetch(`${SENTRY_API}${path}`, { headers: { Authorization: `Bearer ${env.SENTRY_TOKEN}` } });
  if (!res.ok) throw new Error(`Sentry ${res.status} ${path.replace(/[0-9a-f]{32}/, "<event>")}`);
  return res.json();
}

export async function ambilLaporanSentry(urlLampiran, env = process.env) {
  const id = uraiUrlSentry(urlLampiran);
  if (!id || !env.SENTRY_TOKEN) return null;
  try {
    const dasar = `/organizations/${id.org}/issues/${id.issueId}/`;
    const [issue, event] = await Promise.all([sentryGet(dasar, env), sentryGet(`${dasar}events/${id.eventId}/`, env)]);
    return ringkasEventSentry(issue, event);
  } catch (err) {
    console.error("Laporan Sentry tidak diambil:", err.message);
    return null;
  }
}

async function bacaFileGitHub(path, ref, env) {
  const res = await fetch(
    `https://api.github.com/repos/${env.GITHUB_REPO}/contents/${path}?ref=${encodeURIComponent(ref)}`,
    { headers: { Accept: "application/vnd.github.raw", Authorization: `Bearer ${env.GITHUB_DISPATCH_TOKEN}` } },
  );
  return res.ok ? res.text() : null;
}

// Endpoint dari frame teratas: baca file di commit = release; gagal → cabang utama (ditandai).
export async function bacaEndpointDariKode(laporan, env = process.env, bacaFile = bacaFileGitHub) {
  const frames = (laporan?.frames ?? []).filter((f) => f.file && f.line);
  if (!frames.length || !env.GITHUB_REPO || !env.GITHUB_DISPATCH_TOKEN) return null;
  try {
    for (const [ref, sumber] of [[laporan.release, `release ${laporan.release}`], ["main", "main, bukan release"]]) {
      if (!ref) continue;
      // Error bisa terjadi di fungsi pembantu (mis. store.go) → cari frame berikutnya sampai ketemu route.
      const isi = new Map();
      for (const f of frames) {
        if (!isi.has(f.file)) isi.set(f.file, await bacaFile(f.file, ref, env));
        const teks = isi.get(f.file);
        const nilai = teks && cariEndpoint(teks, f.line);
        if (nilai) return { nilai, sumber };
      }
    }
  } catch (err) {
    console.error("Endpoint tidak dibaca dari GitHub:", err.message);
  }
  return null;
}
