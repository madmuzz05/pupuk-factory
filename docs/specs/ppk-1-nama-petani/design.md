# Design: PPK-1 · Nama petani wajib diisi

## Ringkasan
Tambah satu pemeriksaan di awal `buatRekomendasi` (backend) dan di awal `validasiForm` (frontend).
Pesan error **sama persis** di kedua tempat: `Nama petani wajib diisi`.

## File yang diubah
| File | Perubahan |
|---|---|
| `api-go/handler.go` | Di `buatRekomendasi`, setelah decode JSON: bila `strings.TrimSpace(in.NamaPetani) == ""` → `writeError(w, http.StatusBadRequest, "Nama petani wajib diisi")` lalu `return`. |
| `api-go/handler_test.go` | Test baru table-driven `TestNamaPetaniWajib`: tanpa field, `""`, `"   "` → 400 + pesan; `"Pak Tani"` → 201. |
| `web-react/src/lib/validasi.mjs` | Parameter `nama_petani`; pemeriksaan pertama: kosong/spasi → `"Nama petani wajib diisi"`. |
| `web-react/src/lib/validasi.test.mjs` | Test baru: nama kosong dan spasi ditolak. |

## Urutan validasi backend
JSON valid → **nama petani** → komoditas → hara (di `hitungDosis`). Nama dicek dulu karena paling murah dan paling jelas bagi pengguna.

## Keputusan
- Tidak membuat fungsi validasi baru di Go: satu kondisi cukup, sesuai lingkup tiket.
- Nama **tidak** ditulis ke log (data pribadi, steering `product.md`).

## Strategi test
Test ditulis **dulu** dan harus **gagal** sebelum perbaikan (status 201, bukan 400). Setelah perbaikan semua test lama tetap lulus.
