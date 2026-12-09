// Dashboard metrik v1 (Markdown) dari data PR GitHub + biaya.
// Pakai (dari root repo):
//   node hari3/metrik.mjs hari3/pr.json [hari3/biaya-run.csv] [hari3/harga.csv] > hari3/dashboard-v1.md
// pr.json dibuat dengan perintah di kumpul-biaya.mjs (field commits + comments dibutuhkan untuk rework).
//
// Kelompok PR (dari nama branch / judul):
//   agent CI   : branch <TIKET>-agent (dibuat agent.yml)
//   tiket lain : judul/branch diawali ID tiket (manusia, agent IDE Hari 1, kunci)
//   uji        : judul/branch memuat "uji" (PR sengaja dibuat untuk latihan, tidak dinilai)
//   infra      : sisanya (pasang patch, konfigurasi, dokumen) → tidak dihitung di metrik tiket
// Rework = PR yang mendapat commit SETELAH komentar review manusia pertama (komentar bot tidak dihitung).

import { readFileSync, existsSync } from "node:fs";
import { muatBiaya } from "./hitung-biaya.mjs";

const [fileJson = "hari3/pr.json", fileBiaya = "hari3/biaya-run.csv", fileHarga = "hari3/harga.csv"] = process.argv.slice(2);
const prs = JSON.parse(readFileSync(fileJson, "utf8"));

const BOT = /(\[bot\]$|^github-actions|^linear)/i;
const adaTiket = (p) => /^[A-Z]+-\d+/.test(p.headRefName || "") || /^[A-Z]+-\d+/.test(p.title || "");
function kelompok(p) {
  if (/uji/i.test(`${p.title} ${p.headRefName}`)) return "uji";
  if ((p.headRefName || "").endsWith("-agent")) return "agent CI";
  if (adaTiket(p)) return "tiket lain";
  return "infra";
}
function rework(p) {
  const reviewManusia = (p.comments || []).filter((k) => !BOT.test(k.author?.login || "")).map((k) => new Date(k.createdAt));
  if (!reviewManusia.length || !p.commits) return false;
  const pertama = Math.min(...reviewManusia);
  return p.commits.some((c) => new Date(c.committedDate || c.authoredDate) > pertama);
}
const median = (xs) => {
  if (!xs.length) return null;
  const s = [...xs].sort((a, b) => a - b);
  return s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2;
};
const jam = (x) => (x === null ? "-" : x < 1 ? `${Math.round(x * 60)} mnt` : `${x.toFixed(1)} jam`);
const persen = (a, b) => (b ? `${Math.round((a / b) * 100)}% (${a}/${b})` : "-");

const grup = { "agent CI": [], "tiket lain": [], uji: [], infra: [] };
for (const p of prs) grup[kelompok(p)].push(p);

const biaya = existsSync(fileBiaya) && existsSync(fileHarga) ? muatBiaya(fileBiaya, fileHarga) : null;
const tanggal = new Date().toISOString().slice(0, 10);

const out = [];
out.push(`# Dashboard metrik v1 (draft)`, "", `Dibuat ${tanggal} dari \`${fileJson}\` (${prs.length} PR). Ulangi: \`node hari3/metrik.mjs hari3/pr.json > hari3/dashboard-v1.md\`.`, "");
out.push("> **⚠️ n kecil:** angka ini menunjukkan **cara mengukur**, belum membuktikan 2–3x. Lead time ikut menghitung jam tunggu manusia (istirahat, malam).", "");
out.push("| Metrik | agent CI | tiket lain (manusia / IDE / kunci) |", "|---|---|---|");
const baris = (nama, f) => out.push(`| ${nama} | ${f(grup["agent CI"])} | ${f(grup["tiket lain"])} |`);
baris("Jumlah PR", (g) => g.length);
baris("Merged / ditutup / terbuka", (g) => ["MERGED", "CLOSED", "OPEN"].map((s) => g.filter((p) => p.state === s).length).join(" / "));
baris("Accept rate (merged ÷ selesai)", (g) => persen(g.filter((p) => p.state === "MERGED").length, g.filter((p) => p.state !== "OPEN").length));
baris("Rework rate (commit setelah review manusia)", (g) => persen(g.filter(rework).length, g.filter((p) => p.commits).length));
baris("Median lead time PR (dibuka → merge)", (g) => jam(median(g.filter((p) => p.mergedAt).map((p) => (new Date(p.mergedAt) - new Date(p.createdAt)) / 36e5))));
if (biaya) {
  out.push(`| Cost per merged PR (agent + AI review + triage) | ${biaya.costPerMergedPr === null ? "- (belum ada PR agent ber-token yang merged)" : `$${biaya.costPerMergedPr.toFixed(4)} (n=${biaya.mergedLengkap})`} | tidak terukur (kredit IDE) |`);
}
out.push("", `PR tidak dihitung di tabel: **uji** ${grup.uji.length} · **infra** ${grup.infra.length} (patch, konfigurasi, dokumen).`, "");

if (biaya) {
  out.push("## Biaya per komponen", "", "| Komponen | Run | Token masuk | Cache baca | Token keluar (berpikir) | Biaya USD |", "|---|---|---|---|---|---|");
  for (const [k, v] of Object.entries(biaya.perKomponen)) {
    out.push(`| ${k} | ${v.run} | ${v.masuk} | ${v.cache} | ${v.keluar} (${v.keluar ? Math.round((v.berpikir / v.keluar) * 100) : 0}%) | ${v.usd.toFixed(4)} |`);
  }
  out.push("");
}

out.push("## DORA (belum bisa dihitung di latihan)", "",
  "| Metrik | Data yang dibutuhkan | Sumber di Pupuk |", "|---|---|---|",
  "| Frekuensi deploy | catatan deploy per hari/minggu | pipeline deploy |",
  "| Lead time perubahan | commit → berjalan di produksi | git + deploy |",
  "| Change failure rate | deploy yang memicu error/rollback | deploy + Sentry |",
  "| Waktu pemulihan (MTTR) | error pertama → Resolved | Sentry (contoh manual di bawah) |", "",
  "## Catatan manual (isi sendiri)", "",
  "- Lead time tiket (Linear: dibuat → Done) untuk 2 tiket: …",
  "- MTTR 1 issue Sentry (First seen → Resolved): …",
  "- Membaca angka (2–3 kalimat): …", "");

console.log(out.join("\n"));
