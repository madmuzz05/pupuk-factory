// Triage agent: Slack (#bug-report) → klasifikasi → tiket Linear → (opsional) picu agent di CI.
// Sumber laporan: pesan manusia, dan alert app Sentry yang diizinkan (SENTRY_SLACK_BOT_ID).
// Berjalan dengan Slack Socket Mode, jadi tidak butuh URL publik. Cukup dijalankan di laptop.
//
// Mode uji tanpa Slack:  node index.mjs --uji "Luas lahan 0 diterima, dosis jadi 0"
// Uji alert Sentry:      node index.mjs --uji-sentry "panic: runtime error: integer divide by zero di hitungRingkasan"
// Melihat ID team/label/user Linear:  node index.mjs --info-linear

import { klasifikasi, perluTiket, batasiUntukSentry } from "./klasifikasi.mjs";
import { buatTiket, infoLinear, picuAgent } from "./integrasi.mjs";
import { jenisPengirim, teksDariPesan, PENANDA_SENTRY } from "./pesan-slack.mjs";

const env = process.env;

// konteks: { sumber: "slack" | "sentry", pelapor: "…" }
async function proses(teks, konteks = { sumber: "slack" }) {
  // Untuk alert Sentry, beri tahu model bahwa ini laporan otomatis (bukan tulisan pengguna).
  const teksModel = konteks.sumber === "sentry" ? `${PENANDA_SENTRY}\n${teks}` : teks;
  let hasil = await klasifikasi(teksModel);
  if (konteks.sumber === "sentry") hasil = batasiUntukSentry(hasil);
  console.log("Klasifikasi:", hasil);

  if (!perluTiket(hasil)) {
    console.log("Bukan laporan → tiket tidak dibuat.");
    return { hasil };
  }
  if (!env.LINEAR_API_KEY || !env.LINEAR_TEAM_ID) {
    console.log("LINEAR_API_KEY / LINEAR_TEAM_ID kosong → tiket tidak dibuat (mode kering).");
    return { hasil };
  }
  const tiket = await buatTiket(hasil, teks, konteks);
  console.log(`Tiket dibuat: ${tiket.identifier} ${tiket.url}`);

  let dipicu = false;
  if (hasil.siap_agent && env.AUTO_DISPATCH === "true" && env.GITHUB_REPO && env.GITHUB_DISPATCH_TOKEN) {
    await picuAgent(tiket);
    dipicu = true;
    console.log(`Agent di CI dipicu untuk ${tiket.identifier}`);
  }
  return { hasil, tiket, dipicu };
}

async function jalankanSlack() {
  const { default: bolt } = await import("@slack/bolt");
  const app = new bolt.App({
    token: env.SLACK_BOT_TOKEN,
    appToken: env.SLACK_APP_TOKEN,
    socketMode: true,
  });

  app.message(async ({ message, say }) => {
    // Abaikan channel lain, edit, balasan thread, dan bot lain (kecuali app Sentry yang diizinkan).
    if (env.SLACK_TRIAGE_CHANNEL_ID && message.channel !== env.SLACK_TRIAGE_CHANNEL_ID) return;
    const pengirim = jenisPengirim(message, env);
    if (pengirim === "abaikan") {
      if (env.DEBUG_PESAN_BOT === "true" && message.bot_id) {
        // Untuk mencari ID bot Sentry: isi SENTRY_SLACK_BOT_ID dengan bot_id yang tercetak di sini.
        // Hanya ID + panjang teks: isi pesan bot (mis. alert Sentry) bisa memuat data pribadi.
        console.log("Pesan bot diabaikan:", JSON.stringify({
          bot_id: message.bot_id, app_id: message.app_id, subtype: message.subtype,
          panjang_teks: teksDariPesan(message).length,
        }));
      }
      return;
    }
    const teks = teksDariPesan(message);
    const konteks = pengirim === "sentry"
      ? { sumber: "sentry", pelapor: "Sentry (alert otomatis)" }
      : { sumber: "slack", pelapor: `Slack user ${message.user}` };

    try {
      const { hasil, tiket, dipicu } = await proses(teks, konteks);
      if (!perluTiket(hasil)) {
        const text = konteks.sumber === "sentry"
          ? "Alert Sentry ini dinilai bukan error aplikasi (mis. notifikasi uji), jadi tidak dibuat tiket."
          : "Pesan ini tidak terlihat seperti laporan bug atau permintaan fitur, jadi tidak dibuat tiket. Kalau ini laporan, tulis ulang: apa yang dilakukan, apa yang terjadi, apa yang diharapkan.";
        await say({ text, thread_ts: message.ts });
        return;
      }
      const baris = [
        `Terima kasih, laporan dicatat sebagai *${hasil.jenis}* (prioritas ${hasil.prioritas}, area ${hasil.area}).`,
        tiket?.assignee ? `Penanggung jawab: ${tiket.assignee.name}` : "",
        tiket ? `Tiket: <${tiket.url}|${tiket.identifier}>` : "(mode kering: tiket tidak dibuat)",
        dipicu ? "Agent sedang mengerjakan, PR akan muncul untuk direview." : "",
      ].filter(Boolean);
      await say({ text: baris.join("\n"), thread_ts: message.ts });
    } catch (err) {
      console.error(err);
      await say({ text: `Triage gagal: ${err.message}`, thread_ts: message.ts });
    }
  });

  await app.start();
  console.log("Triage agent aktif (Socket Mode). Kirim pesan di channel #bug-report.");
}

const [, , perintah, ...sisa] = process.argv;
if (perintah === "--uji") {
  await proses(sisa.join(" "));
} else if (perintah === "--uji-sentry") {
  await proses(sisa.join(" "), { sumber: "sentry", pelapor: "Sentry (alert otomatis)" });
} else if (perintah === "--info-linear") {
  console.log(JSON.stringify(await infoLinear(), null, 2));
} else {
  await jalankanSlack();
}
