# Requirements: PPK-1 · Nama petani wajib diisi

## Pendahuluan
Saat ini `POST /rekomendasi` menerima permintaan tanpa nama petani, sehingga riwayat berisi "(tanpa nama)"
dan rekomendasi tidak bisa ditelusuri ke petaninya. Tiket ini mewajibkan nama petani di backend (sumber kebenaran,
ADR 0002) dan di form frontend.

## Requirement 1: Backend menolak nama petani kosong
**User story:** Sebagai penyuluh, saya ingin setiap rekomendasi punya nama petani, supaya riwayat bisa ditelusuri.

### Kriteria penerimaan
1. KETIKA `POST /rekomendasi` dikirim **tanpa** field `nama_petani` MAKA sistem HARUS membalas **400** dengan body `{"error": "Nama petani wajib diisi"}`.
2. KETIKA `nama_petani` berisi string kosong `""` MAKA sistem HARUS membalas **400** dengan pesan yang sama.
3. KETIKA `nama_petani` hanya berisi spasi (`"   "`) MAKA sistem HARUS membalas **400** dengan pesan yang sama.
4. KETIKA `nama_petani` berisi nama (mis. `"Pak Tani"`) dan field lain valid MAKA sistem HARUS tetap membalas **201** seperti sebelumnya.

## Requirement 2: Form frontend menolak nama petani kosong
**User story:** Sebagai penyuluh, saya ingin langsung tahu bila nama lupa diisi, tanpa menunggu balasan server.

### Kriteria penerimaan
1. KETIKA `validasiForm` menerima `nama_petani` kosong atau hanya spasi MAKA HARUS mengembalikan `"Nama petani wajib diisi"`.
2. KETIKA `nama_petani` terisi dan field lain valid MAKA `validasiForm` HARUS mengembalikan `null`.

## Di luar lingkup
1. Aturan tambahan nama petani: batas panjang, karakter yang diizinkan (mis. hanya huruf), huruf besar/kecil, nama unik.
2. Validasi lain (luas lahan, komoditas, hara) **tidak diubah**.
3. Endpoint lain (`GET /rekomendasi`, `GET /rekomendasi/{id}`, `GET /ringkasan`, `GET /health`) tidak berubah.
4. Data lama yang tersimpan dengan nama kosong ("(tanpa nama)") tidak diubah atau dihapus.
5. Tampilan form selain pesan error: tata letak, posisi pesan, dan validasi real-time saat mengetik tidak termasuk; pesan cukup muncul saat tombol kirim ditekan.
