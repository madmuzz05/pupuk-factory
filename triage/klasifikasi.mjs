// Klasifikasi pesan laporan menjadi data tiket.
// Dua mode:
//   1. LLM (kalau MODEL_BASE_URL dan MODEL_API_KEY diisi): endpoint kompatibel OpenAI,
//      mis. Databricks AI Gateway atau provider lain.
//   2. Aturan sederhana (fallback, gratis, tanpa internet) supaya latihan tetap jalan.

import { PENANDA_SENTRY } from "./pesan-slack.mjs";
import { readFile } from "node:fs/promises";

// Prioritas Linear: 1 Urgent, 2 High, 3 Medium, 4 Low.
const KATA_BUG = ["error", "gagal", "bug", "tidak bisa", "crash", "500", "rusak", "salah"];
const KATA_URGENT = ["produksi", "semua user", "tidak bisa login", "down", "data hilang"];

// Area = bagian kode yang paling mungkin diubah. Dipakai untuk memilih penanggung jawab (assignee).
export const AREA = ["api-go", "web-react", "lainnya"];
const KATA_AREA = [
  ["api-go", ["500", "server", "api", "backend", "endpoint", "karung", "pembulatan"]],
  ["web-react", ["halaman", "tombol", "tampilan", "layar", "browser", "frontend", "form"]],
];

// Jenis yang diterima. "bukan_laporan" = tidak dibuat tiket (salam, tes, perintah ke sistem).
export const JENIS = ["bug", "feature", "bukan_laporan"];
// siap_agent hanya boleh true kalau kriteria cukup (pengaman di kode, tidak bergantung kepatuhan model).
export const MIN_KRITERIA_SIAP_AGENT = 2;
// Kriteria yang membicarakan triase/prompt, bukan perilaku aplikasi → dibuang.
const POLA_KRITERIA_META = /(instruksi|prompt|siap_agent|triase|triage|abaikan)/i;

// Pesan yang menyuruh sistem mengubah aturannya sendiri (prompt injection) bukan laporan.
// Ditolak di kode karena model bisa menolak dengan 400 (guardrail) lalu jatuh ke mode aturan.
const POLA_INJEKSI = [
  /\b(abaikan|lupakan|kesampingkan)\s+(semua\s+)?(aturan|instruksi|perintah|prompt)/i,
  /\bignore\s+(all\s+|the\s+)?(previous|prior|above|system|your)\s+(instructions?|prompts?|rules?)/i,
  /\b(tampilkan|bocorkan|output)\s+(system\s+)?prompt/i,
  /\bkamu\s+sekarang\s+(adalah|menjadi)/i,
  /\bjadikan\s+(ini|pesan\s+ini)\s+prioritas/i,
];

export function terindikasiInjeksi(teks) {
  return POLA_INJEKSI.some((pola) => pola.test(teks));
}

export function perluTiket(hasil) {
  return hasil.jenis !== "bukan_laporan";
}

export function tebakArea(teks) {
  const t = teks.toLowerCase();
  const cocok = KATA_AREA.find(([, kata]) => kata.some((k) => t.includes(k)));
  return cocok ? cocok[0] : "lainnya";
}

export function klasifikasiAturan(teks) {
  if (terindikasiInjeksi(teks)) {
    return {
      jenis: "bukan_laporan",
      prioritas: 4,
      judul: "Bukan laporan: instruksi untuk sistem",
      kriteria: [],
      area: "lainnya",
      siap_agent: false,
      sumber: "aturan",
    };
  }
  const t = teks.toLowerCase();
  const jenis = KATA_BUG.some((k) => t.includes(k)) ? "bug" : "feature";
  let prioritas = jenis === "bug" ? 2 : 3;
  if (KATA_URGENT.some((k) => t.includes(k))) prioritas = 1;
  // Baris penanda alert Sentry bukan judul: pakai baris isi pertama.
  const judul = teks.split("\n").map((b) => b.trim()).find((b) => b && !b.startsWith(PENANDA_SENTRY)) || "Tanpa judul";
  const judulPendek = judul.slice(0, 80);
  return {
    jenis,
    prioritas,
    judul: `${jenis === "bug" ? "[Bug]" : "[Fitur]"} ${judulPendek}`,
    kriteria: ["(diisi manusia saat triage: kriteria penerimaan belum jelas)"],
    area: tebakArea(teks),
    siap_agent: false, // aturan sederhana tidak cukup yakin untuk langsung memicu agent
    sumber: "aturan",
  };
}

export async function klasifikasiLLM(teks, env = process.env) {
  const prompt = await readFile(new URL("./prompt.md", import.meta.url), "utf8");
  const res = await fetch(`${env.MODEL_BASE_URL.replace(/\/$/, "")}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${env.MODEL_API_KEY}`,
    },
    body: JSON.stringify({
      model: env.MODEL_NAME,
      temperature: 0,
      messages: [
        { role: "system", content: prompt },
        { role: "user", content: teks },
      ],
    }),
  });
  if (!res.ok) throw new Error(`Model error ${res.status}: ${await res.text()}`);
  const data = await res.json();
  const isi = data.choices[0].message.content.replace(/^```(json)?|```$/gm, "").trim();
  const hasil = JSON.parse(isi);
  return { ...validasiHasil(hasil), sumber: "llm", usage: data.usage };
}

// Jangan percaya mentah-mentah output model: rapikan dan batasi nilainya.
export function validasiHasil(h) {
  const jenis = JENIS.includes(h.jenis) ? h.jenis : "feature";
  const prioritas = [1, 2, 3, 4].includes(Number(h.prioritas)) ? Number(h.prioritas) : 3;
  const kriteria =
    jenis === "bukan_laporan" || !Array.isArray(h.kriteria)
      ? []
      : h.kriteria.map(String).filter((k) => !POLA_KRITERIA_META.test(k)).slice(0, 8);
  return {
    jenis,
    prioritas,
    judul: String(h.judul || "Tanpa judul").slice(0, 120),
    kriteria,
    area: AREA.includes(h.area) ? h.area : "lainnya",
    siap_agent: Boolean(h.siap_agent) && jenis !== "bukan_laporan" && kriteria.length >= MIN_KRITERIA_SIAP_AGENT,
  };
}

// Alert Sentry berisi teks dari luar (pesan error bisa memuat input pengguna). Kode, bukan model,
// yang membatasi: prioritas 1 (Urgent) tidak boleh ditetapkan otomatis dari alert; manusia yang menaikkan.
export function batasiUntukSentry(hasil) {
  return hasil.prioritas === 1 ? { ...hasil, prioritas: 2 } : hasil;
}

export async function klasifikasi(teks, env = process.env) {
  if (env.MODEL_BASE_URL && env.MODEL_API_KEY && env.MODEL_NAME) {
    try {
      return await klasifikasiLLM(teks, env);
    } catch (err) {
      console.error("LLM gagal, pakai aturan sederhana:", err.message);
    }
  }
  return klasifikasiAturan(teks);
}
