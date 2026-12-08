// Putaran polling Linear (skema A+), dipanggil tiap POLLING_LINEAR_DETIK oleh index.mjs:
//   1. tiket baru dari Sentry → ambil laporan Sentry → klasifikasi → lengkapi tiket (deskripsi, label)
//   2. tiket siap-agent tanpa agent-berjalan → pasang agent-berjalan DULU → picu agent
// Kosong/0 = polling mati (perilaku lama tetap: tiket hanya dari pesan Slack).

import { klasifikasi, batasiUntukSentry } from "./klasifikasi.mjs";
import { PENANDA_SENTRY } from "./pesan-slack.mjs";
import * as linear from "./integrasi.mjs";
import * as sentry from "./sentry.mjs";

export function intervalPolling(env = process.env) {
  const detik = Number(env.POLLING_LINEAR_DETIK);
  return Number.isFinite(detik) && detik > 0 ? Math.max(detik, 30) * 1000 : 0;
}

export function bolehDispatch(env = process.env) {
  return env.AUTO_DISPATCH === "true" && Boolean(env.GITHUB_REPO && env.GITHUB_DISPATCH_TOKEN);
}

// Rem biaya: banyak error sekaligus tidak boleh berubah jadi banyak run agent.
// Disimpan di memori: bot restart = hitungan mulai lagi (cukup untuk laptop/server tunggal).
export class BatasPerJam {
  constructor(batas) {
    this.batas = batas;
    this.waktu = [];
  }
  sisa(sekarang = Date.now()) {
    this.waktu = this.waktu.filter((t) => sekarang - t < 3600_000);
    return Math.max(0, this.batas - this.waktu.length);
  }
  catat(sekarang = Date.now()) {
    this.waktu.push(sekarang);
  }
}

export function buatBatasDispatch(env = process.env) {
  const n = Number(env.BATAS_DISPATCH_PER_JAM);
  return new BatasPerJam(Number.isFinite(n) && n >= 0 && env.BATAS_DISPATCH_PER_JAM !== "" ? n : 3);
}

// Token panggilan model untuk log (bahan biaya Hari 3: hari3/kumpul-biaya.mjs membaca baris ini).
// Format sama dengan footer AI review. Tanpa usage (jawaban dari aturan, bukan model) → teks kosong.
export function teksToken(usage) {
  if (!usage) return "";
  const berpikir = usage.completion_tokens_details?.reasoning_tokens ?? "?";
  return ` · token masuk ${usage.prompt_tokens ?? "?"}, keluar ${usage.completion_tokens ?? "?"} (berpikir ${berpikir})`;
}

// Teks untuk model: penanda Sentry + judul + laporan (stack trace, endpoint bila ada).
export function teksUntukModel(tiket, laporanMd) {
  return [PENANDA_SENTRY, tiket.title, laporanMd].join("\n");
}

async function lengkapiTiketSentry(tiket, env, log) {
  const lampiran = linear.lampiranSentry(tiket);
  const laporan = await sentry.ambilLaporanSentry(lampiran?.url, env);
  if (laporan) laporan.endpoint = await sentry.bacaEndpointDariKode(laporan, env);
  const laporanMd = sentry.susunLaporanSentry(laporan, { judul: tiket.title, url: lampiran?.url });

  const hasil = batasiUntukSentry(await klasifikasi(teksUntukModel(tiket, laporanMd), env));
  const r = await linear.lengkapiTiket(tiket, hasil, laporanMd, env, { adaLaporan: Boolean(laporan) });
  log(`${tiket.identifier}: dilengkapi (${hasil.sumber}, ${hasil.jenis}, ${hasil.kriteria.length} kriteria, ` +
    `stack ${laporan ? "ada" : "tidak"}, endpoint ${laporan?.endpoint?.nilai ?? "-"}) → ${r.siap ? "siap-agent" : "menunggu manusia"}${teksToken(hasil.usage)}`);
  if (r.komentarGagal) log(`${tiket.identifier}: ⚠️ komentar petunjuk gagal ditulis (key Linear bot perlu izin "Create comments"): ${r.komentarGagal}`);
}

// Keadaan satu proses bot: kapan menyala + tiket lama yang sudah dilaporkan (log sekali saja).
export function buatKeadaan(sekarang = new Date()) {
  return { mulai: sekarang, lamaDilaporkan: new Set() };
}

async function picuTiketSiap(tiket, env, batas, log) {
  if (batas.sisa() === 0) {
    log(`${tiket.identifier}: siap-agent, tapi batas ${batas.batas} run/jam tercapai → dicoba putaran berikutnya`);
    return;
  }
  // Label dulu, baru dispatch: putaran lain (atau bot kedua) tidak memicu ulang.
  await linear.tandaiAgentBerjalan(tiket, env);
  try {
    await linear.picuAgent({ identifier: tiket.identifier, title: tiket.title, description: tiket.description ?? "" }, env);
    batas.catat();
    log(`${tiket.identifier}: agent dipicu (sisa ${batas.sisa()} run jam ini)`);
  } catch (err) {
    await linear.tandaiAgentBerjalan(tiket, env, false); // lepas label supaya bisa dicoba lagi
    throw err;
  }
}

// Satu putaran. Error per tiket dicatat 1 baris; putaran berikutnya mencoba lagi (bot tidak mati).
export async function putaranPolling(env = process.env, batas = buatBatasDispatch(env), log = console.log, keadaan = buatKeadaan()) {
  if (!env.LINEAR_API_KEY || !env.LINEAR_TEAM_ID || !env.LINEAR_LABEL_DIPROSES) {
    log("Polling: LINEAR_API_KEY / LINEAR_TEAM_ID / LINEAR_LABEL_DIPROSES kosong → dilewati");
    return;
  }
  const tahap = [
    ["tiket Sentry baru", () => linear.cariTiketBaruSentry(env), (t) => lengkapiTiketSentry(t, env, log)],
  ];
  if (bolehDispatch(env) && env.LINEAR_LABEL_SIAP_AGENT && env.LINEAR_LABEL_AGENT_BERJALAN) {
    const cariBaru = async () => {
      const { baru, lama } = linear.pisahkanTiketLama(await linear.cariTiketSiapAgent(env), keadaan.mulai);
      for (const t of lama.filter((t) => !keadaan.lamaDilaporkan.has(t.identifier))) {
        keadaan.lamaDilaporkan.add(t.identifier);
        log(`${t.identifier}: siap-agent sejak sebelum bot menyala → dilewati (lepas lalu pasang ulang label siap-agent bila memang ingin dikerjakan)`);
      }
      return baru;
    };
    tahap.push(["tiket siap-agent", cariBaru, (t) => picuTiketSiap(t, env, batas, log)]);
  }
  for (const [nama, cari, proses] of tahap) {
    let daftar;
    try {
      daftar = await cari();
    } catch (err) {
      log(`Polling (${nama}) gagal: ${err.message.slice(0, 200)}`);
      continue;
    }
    for (const t of daftar) {
      try {
        await proses(t);
      } catch (err) {
        log(`${t.identifier}: gagal: ${err.message.slice(0, 200)}`);
      }
    }
  }
}

// Pengatur waktu: satu putaran tidak boleh tumpang tindih dengan putaran berikutnya.
export function mulaiPolling(env = process.env, batas = buatBatasDispatch(env), keadaan = buatKeadaan()) {
  const ms = intervalPolling(env);
  if (!ms) return null;
  let sedangJalan = false;
  const jalan = async () => {
    if (sedangJalan) return;
    sedangJalan = true;
    try {
      await putaranPolling(env, batas, console.log, keadaan);
    } finally {
      sedangJalan = false;
    }
  };
  console.log(`Polling Linear aktif tiap ${ms / 1000} dtk (dispatch ${bolehDispatch(env) ? `aktif, maks ${batas.batas}/jam` : "mati"}).`);
  jalan();
  return setInterval(jalan, ms);
}
