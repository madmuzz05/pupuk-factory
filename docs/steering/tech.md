# Tech

- **Backend:** Go 1.23+, hanya standard library (`net/http` dengan pola rute `GET /path/{id}`, `encoding/json`). Tidak ada framework web.
- **Frontend:** React + Vite (JavaScript, Node ≥ 22.12). Logika murni di `src/lib/*.mjs`, dites dengan `node --test` (tanpa framework test tambahan).
- **Triage:** Node.js (ESM), `@slack/bolt` (Socket Mode), Linear GraphQL API, model AI lewat endpoint kompatibel OpenAI.
- **CI:** GitHub Actions (`.github/workflows/`).

## Pola error handling
- Go: input tidak valid → `writeError(w, http.StatusBadRequest, "pesan")`; data tidak ada → `http.StatusNotFound`. Jangan `panic` untuk input pengguna.
- Semua panic ditangkap middleware `withRecover` (500) dan dilaporkan ke Sentry kalau aktif.

## Test
- Go: table-driven test di `*_test.go`, nama kasus dalam bahasa Indonesia.
- Setiap bug yang diperbaiki wajib punya test yang **gagal sebelum perbaikan** dan **lulus sesudahnya**, termasuk kasus berhasil (input benar tetap diterima).
