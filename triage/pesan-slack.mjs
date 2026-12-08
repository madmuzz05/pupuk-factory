// Membaca pesan Slack: siapa pengirimnya, dan apa teksnya.
// Pesan manusia: teks ada di message.text. Pesan app (mis. alert Sentry): teks tersebar
// di blocks/attachments (kartu), sementara message.text bisa kosong atau hanya ringkasan.

// Penanda di awal teks yang dikirim ke model untuk alert Sentry (dipakai index.mjs dan klasifikasi.mjs).
export const PENANDA_SENTRY = "[Alert otomatis dari Sentry]";

// "manusia" = laporan biasa · "sentry" = alert dari app Sentry yang diizinkan · "abaikan" = lainnya.
export function jenisPengirim(message, env = process.env) {
  if (message.thread_ts) return "abaikan"; // balasan di thread (termasuk balasan bot ini sendiri)

  const dariBot = Boolean(message.bot_id) || message.subtype === "bot_message";
  if (dariBot) {
    // Hanya app yang ID bot-nya ada di allowlist. Bot lain (termasuk bot ini) tetap diabaikan.
    const izin = String(env.SENTRY_SLACK_BOT_ID || "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    return izin.includes(message.bot_id) ? "sentry" : "abaikan";
  }

  if (message.subtype) return "abaikan"; // edit, hapus, bergabung ke channel, dll.
  return "manusia";
}

// Link Slack <https://url|label> → "label (https://url)"; <https://url> → "https://url".
export function rapikanMrkdwn(teks) {
  return teks
    .replace(/<(https?:[^|>]+)\|([^>]+)>/g, "$2 ($1)")
    .replace(/<(https?:[^>]+)>/g, "$1");
}

// Jenis elemen yang bukan isi laporan (tombol, pilihan assignee, gambar).
const BUKAN_ISI = new Set(["actions", "button", "static_select", "users_select", "overflow", "image"]);

export function teksDariPesan(message, batas = 4000) {
  const baris = [];
  const tambah = (t) => {
    if (typeof t !== "string") return;
    const s = rapikanMrkdwn(t.trim());
    if (s && !baris.includes(s)) baris.push(s);
  };
  const jelajah = (node) => {
    if (!node || typeof node !== "object") return;
    if (Array.isArray(node)) return node.forEach(jelajah);
    if (BUKAN_ISI.has(node.type)) return;
    for (const kunci of ["title", "pretext", "text", "fallback", "value"]) {
      if (typeof node[kunci] === "string") tambah(node[kunci]);
    }
    for (const nilai of Object.values(node)) {
      if (nilai && typeof nilai === "object") jelajah(nilai);
    }
  };

  tambah(message.text);
  jelajah(message.blocks);
  jelajah(message.attachments);
  return baris.join("\n").slice(0, batas);
}
