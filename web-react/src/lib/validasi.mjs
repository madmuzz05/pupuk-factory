// Validasi form di sisi frontend (kenyamanan pengguna).
// Backend (api-go) tetap sumber kebenaran: lihat docs/adr/0002-validasi-di-backend.md.
// Mengembalikan pesan error (string) atau null kalau valid.

import { bacaAngka } from "./angka.mjs";

export const KOMODITAS = ["padi", "jagung", "kedelai"];
export const TINGKAT_HARA = ["rendah", "sedang", "tinggi"];

export function validasiForm({ nama_petani, komoditas, luas_ha, hara_tanah = {} }) {
  if ((nama_petani ?? "").trim() === "") {
    return "Nama petani wajib diisi";
  }
  if (!KOMODITAS.includes(komoditas)) {
    return "Komoditas harus padi, jagung, atau kedelai";
  }
  const luas = bacaAngka(luas_ha);
  if (!Number.isFinite(luas) || luas <= 0) {
    return "Luas lahan harus lebih dari 0";
  }
  const { n, p, k } = hara_tanah;
  if (![n, p, k].every((h) => TINGKAT_HARA.includes(h))) {
    return "Hara tanah N, P, dan K harus rendah, sedang, atau tinggi";
  }
  return null;
}
