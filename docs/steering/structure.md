# Structure (repo map)

```
api-go/
  main.go            → entry point, port dari env PORT (default 8080), http.Server dengan timeout
  handler.go         → router (semua endpoint), buatRekomendasi, hitungRingkasan, middleware
  dosis.go           → tabel dosis, hitungDosis, hitungKarung, jumlahKarung
  store.go           → tipe Rekomendasi + Store (memori)
  handler_test.go    → test endpoint · dosis_test.go → test fungsi hitung
  sentry_*.go        → integrasi Sentry (build tag "sentry")
web-react/
  src/App.jsx        → form + riwayat (UI tipis)
  src/lib/validasi.mjs (+ .test.mjs) → validasi form
  src/lib/angka.mjs (+ .test.mjs)    → baca angka dari input form
triage/              → triage agent (lihat triage/README.md)
docs/adr/            → keputusan arsitektur
docs/steering/       → product, tech, structure (pengetahuan proyek)
docs/specs/<tiket>/  → requirements, design, tasks per tiket
docs/                → DoD, checklist review
.github/             → CI, template PR (JANGAN diubah agent)
```

Peta jenis tiket → file (pengetahuan; aturannya di AGENTS.md):
- Validasi input form (`POST /rekomendasi`) → `api-go/handler.go` + `api-go/handler_test.go` dan `web-react/src/lib/validasi.mjs` + `web-react/src/lib/validasi.test.mjs` (AGENTS.md aturan 5, ADR 0002).
