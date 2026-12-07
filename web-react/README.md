# web-react

Frontend React (Vite, JavaScript): form rekomendasi dosis pupuk + riwayat. Memanggil `api-go`.

## File
| File | Isi |
|---|---|
| `index.html` | Kerangka HTML (judul, `<div id="root">`) |
| `src/main.jsx` | Titik masuk: memasang `<App />` ke `#root` |
| `src/App.jsx` | Halaman utama: form (nama petani, komoditas, luas, hara N/P/K), tombol *Hitung rekomendasi*, pesan hasil/error, daftar riwayat |
| `src/lib/validasi.mjs` | `validasiForm()`: cek form sebelum dikirim (mengembalikan pesan error atau `null`), daftar `KOMODITAS` + `TINGKAT_HARA` |
| `src/lib/angka.mjs` | `bacaAngka()`: mengubah teks input menjadi angka (dipakai validasi dan saat mengirim form) |
| `src/lib/*.test.mjs` | Test dengan `node --test` (tanpa browser) |
| `vite.config.js` | Konfigurasi Vite (plugin React) |

Logika yang perlu dites ditaruh di `src/lib/*.mjs`, bukan di `App.jsx`, supaya bisa dites tanpa browser.

## Alur
1. Pengguna mengisi form → `validasiForm()`; bila ada pesan, ditampilkan dan form tidak dikirim.
2. Form dikirim ke `POST {API}/rekomendasi` (luas lahan dibaca dengan `bacaAngka()`). Bila API membalas error, pesan `data.error` dari backend ditampilkan apa adanya (`Gagal: …`).
3. Bila berhasil: tampil jumlah karung, form dikosongkan, riwayat dimuat ulang dari `GET {API}/rekomendasi`.

`{API}` = env `VITE_API_URL`, bawaan `http://localhost:8080`.

## Jalankan dan test
```bash
npm ci                   # pasang dependency (sekali)
npm run dev              # http://localhost:3000 (api-go harus berjalan)
npm test                 # test logika di src/lib
npm run lint && npm run build   # juga dijalankan CI
```
Butuh Node **≥ 22.12** (syarat Vite). Port 3000 terpakai → `npm run dev` berhenti dengan pesan error (tidak pindah port diam-diam).

## Hubungan ke bagian lain
Validasi di sini hanya untuk kenyamanan pengguna; **backend (`api-go/handler.go`) tetap sumber kebenaran**. Pesan error di frontend dan backend memakai teks yang sama.
