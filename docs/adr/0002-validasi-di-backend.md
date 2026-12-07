# ADR 0002: Backend adalah sumber kebenaran validasi

- **Status:** Diterima
- **Tanggal:** 2026-11-26

## Konteks
Validasi di frontend bisa dilewati (mis. memanggil API langsung dengan curl, atau aplikasi lain yang memakai API yang sama).

## Keputusan
Setiap aturan validasi **wajib** ada di `api-go`. Untuk input form, frontend **juga** mengulang aturan yang sama demi pengalaman pengguna (`AGENTS.md` aturan 5), tapi tidak boleh menjadi satu-satunya tempat validasi.

## Konsekuensi
- Tiket validasi input form mengubah backend + frontend, masing-masing dengan test.
- Pesan error backend dikembalikan sebagai `{"error": "..."}` dan ditampilkan apa adanya di frontend.
