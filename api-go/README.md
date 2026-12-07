# api-go

API rekomendasi dosis pupuk (Go, hanya standard library). Menerima data lahan, menghitung dosis Urea, SP-36, KCl dan jumlah karung 50 kg, lalu menyimpannya **di memori** (hilang saat restart). Angka dosis **fiktif**.

## File
| File | Isi |
|---|---|
| `main.go` | Entry point: port dari env `PORT` (bawaan 8080), `http.Server` dengan timeout |
| `handler.go` | `NewRouter` (semua endpoint), `buatRekomendasi`, `Ringkasan` + `hitungRingkasan`, helper `writeJSON`/`writeError`, middleware `withRecover` + `withCORS` |
| `dosis.go` | Tipe `HaraTanah`, `Dosis`, `Karung`; tabel `dosisDasarPerHa` + `faktorHara`; `hitungDosis`, `hitungKarung`, `jumlahKarung` |
| `store.go` | Tipe `Rekomendasi` + `Store` (penyimpanan di memori: `Add`, `Get`, `All`) |
| `handler_test.go` | Test table-driven per endpoint; helper `kirim()` untuk request HTTP palsu |
| `dosis_test.go` | Test fungsi hitung (`hitungDosis`, `jumlahKarung`) |
| `sentry_enabled.go` / `sentry_disabled.go` | Laporan error ke Sentry, hanya aktif bila dibangun dengan `-tags sentry` |

## Endpoint
| Method + path | Fungsi |
|---|---|
| `GET /health` | Cek hidup → `{"status":"ok"}` |
| `POST /rekomendasi` | Buat rekomendasi baru → 201 + data lengkap (id, dosis, karung) |
| `GET /rekomendasi` | Semua rekomendasi |
| `GET /rekomendasi/{id}` | Satu rekomendasi berdasarkan id |
| `GET /ringkasan` | Jumlah rekomendasi, total luas, total + rata-rata Urea |

Contoh body `POST /rekomendasi`:
```json
{"nama_petani":"Pak Tani","komoditas":"padi","luas_ha":1.5,"hara_tanah":{"n":"rendah","p":"sedang","k":"tinggi"}}
```
Error dikembalikan sebagai `{"error": "pesan"}` (bahasa Indonesia) lewat `writeError`.

## Cara hitung
`dosis (kg) = dosis dasar per ha (komoditas) × faktor hara (rendah 1,25 · sedang 1,0 · tinggi 0,75) × luas_ha`, dibulatkan ke kg terdekat. `karung = dosis / 50`, dibulatkan **ke atas**.

## Jalankan dan test
```bash
go run .                 # http://localhost:8080
go test ./...            # test
gofmt -l . && go vet ./...   # format + pemeriksaan (juga dijalankan CI)
```
Dengan Sentry: `go get github.com/getsentry/sentry-go && SENTRY_DSN=... go run -tags sentry .`
Build tag: tanpa `-tags sentry` yang dikompilasi `sentry_disabled.go` (`captureError` kosong); dengan tag, `sentry_enabled.go`. Karena itu "Go to definition" di editor membuka `sentry_disabled.go`.

## Hubungan ke bagian lain
Dipanggil oleh `web-react` (form). Aturan validasi di sini adalah **sumber kebenaran**; frontend mengulangnya di `web-react/src/lib/validasi.mjs`.
