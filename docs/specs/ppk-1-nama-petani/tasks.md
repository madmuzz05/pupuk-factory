# Tasks: PPK-1 · Nama petani wajib diisi

- [x] 1. Test backend dulu
  - [x] 1.1 Tambah `TestNamaPetaniWajib` (table-driven) di `api-go/handler_test.go`: tanpa field, `""`, `"   "` → 400 + `{"error":"Nama petani wajib diisi"}`; `"Pak Tani"` → 201.
  - [x] 1.2 Jalankan `cd api-go && go test ./...` → **harus GAGAL** (bukti test menguji perilaku baru).
- [x] 2. Perbaikan backend
  - [x] 2.1 Di `buatRekomendasi` (`api-go/handler.go`) tolak nama kosong/spasi dengan `writeError(..., http.StatusBadRequest, "Nama petani wajib diisi")`.
  - [x] 2.2 `cd api-go && gofmt -l . && go vet ./... && go test ./...` → lulus.
- [x] 3. Test frontend dulu
  - [x] 3.1 Tambah test di `web-react/src/lib/validasi.test.mjs`: nama `""` dan `"   "` → `"Nama petani wajib diisi"`.
  - [x] 3.2 `cd web-react && npm test` → **harus GAGAL**.
- [x] 4. Perbaikan frontend
  - [x] 4.1 Di `validasiForm` (`web-react/src/lib/validasi.mjs`) periksa `nama_petani` lebih dulu.
  - [x] 4.2 `cd web-react && npm test && npm run lint` → lulus.
- [x] 5. Verifikasi akhir: jalankan semua perintah wajib di `AGENTS.md`; tidak ada file lain yang berubah (`git status`).
