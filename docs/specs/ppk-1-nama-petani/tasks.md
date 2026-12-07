# Tasks: PPK-1 · Nama petani wajib diisi

- [ ] 1. Test backend dulu
  - [ ] 1.1 Tambah `TestNamaPetaniWajib` (table-driven) di `api-go/handler_test.go`: tanpa field, `""`, `"   "` → 400 + `{"error":"Nama petani wajib diisi"}`; `"Pak Tani"` → 201.
  - [ ] 1.2 Jalankan `cd api-go && go test ./...` → **harus GAGAL** (bukti test menguji perilaku baru).
- [ ] 2. Perbaikan backend
  - [ ] 2.1 Di `buatRekomendasi` (`api-go/handler.go`) tolak nama kosong/spasi dengan `writeError(..., http.StatusBadRequest, "Nama petani wajib diisi")`.
  - [ ] 2.2 `cd api-go && gofmt -l . && go vet ./... && go test ./...` → lulus.
- [ ] 3. Test frontend dulu
  - [ ] 3.1 Tambah test di `web-react/src/lib/validasi.test.mjs`: nama `""` dan `"   "` → `"Nama petani wajib diisi"`.
  - [ ] 3.2 `cd web-react && npm test` → **harus GAGAL**.
- [ ] 4. Perbaikan frontend
  - [ ] 4.1 Di `validasiForm` (`web-react/src/lib/validasi.mjs`) periksa `nama_petani` lebih dulu.
  - [ ] 4.2 `cd web-react && npm test && npm run lint` → lulus.
- [ ] 5. Verifikasi akhir: jalankan semua perintah wajib di `AGENTS.md`; tidak ada file lain yang berubah (`git status`).
