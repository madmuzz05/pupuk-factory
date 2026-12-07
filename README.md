# pupuk-factory

Repo latihan pelatihan **"From Copilot to Software Factory"**: aplikasi rekomendasi dosis pupuk
(angka **fiktif**, bukan rekomendasi agronomi resmi).

| Folder | Isi |
|---|---|
| `api-go/` | API Go (stdlib) — `go test ./...` |
| `web-react/` | Frontend React (Vite) — `npm test`, `npm run dev` |
| `.github/` | CI (`ci.yml`), template PR |

Penjelasan per aplikasi (file, endpoint/fungsi, alur, cara jalankan): `api-go/README.md`, `web-react/README.md`.

## Jalankan lokal
```bash
cd api-go && go run .                                   # http://localhost:8080
cd web-react && npm ci && npm run dev                   # http://localhost:3000
curl -X POST localhost:8080/rekomendasi -d '{"nama_petani":"Pak Tani","komoditas":"padi","luas_ha":1.5,"hara_tanah":{"n":"rendah","p":"sedang","k":"tinggi"}}'
```
