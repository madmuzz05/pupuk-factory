// Membaca angka dari teks yang diketik pengguna di form.
// Teks kosong atau bukan angka → NaN (validasi yang memutuskan pesan errornya).

export function bacaAngka(teks) {
  const t = String(teks ?? "").trim();
  if (t === "") return NaN;
  return Number(t);
}
