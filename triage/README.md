# Triage agent (Slack → Linear → agent di CI)

```
pesan di #bug-report ─► klasifikasi (LLM atau aturan) ─► tiket Linear ─► (siap_agent + AUTO_DISPATCH) ─► agent.yml di GitHub Actions
alert Sentry di #bug-report ─┘          └─ balasan di thread Slack berisi link tiket
```

## Jalankan
```bash
cp env.example .env             # lalu isi (JANGAN commit .env)
npm ci
npm test                        # test klasifikasi (tanpa akun apa pun)
npm run uji -- "Luas lahan 0 diterima, dosis jadi 0"   # uji tanpa Slack
npm run info-linear             # lihat ID team, label, user
npm start                       # aktifkan bot (Socket Mode)
```

## Slack app
Dibuat dari **manifest** (sekali tempel): api.slack.com/apps → Create New App → **From a manifest** → tempel `slack-manifest.yml` dari kit pelatihan.
Izin minimum: bot scope **hanya** `channels:history`, `chat:write`; event `message.channels`; Socket Mode aktif.
App-Level Token (`xapp-`, scope `connections:write`) dibuat di Basic Information → App-Level Tokens.
Setelah install: di Slack buka `#bug-report` → `/invite @triage-pupuk`.

## Catatan desain
- Pakai **Events** (Socket Mode), bukan membaca riwayat channel. Tidak butuh URL publik, cukup laptop. Bot mati = pesan tidak diproses dan tidak diputar ulang.
- Output model **divalidasi** di kode (`validasiHasil`): prompt meminta, kode memaksa.
- `siap_agent` hanya true kalau ada ≥ 2 kriteria. Mode aturan sederhana tidak pernah memicu agent.
- Pesan bot lain diabaikan, kecuali app Sentry yang ID-nya ada di `SENTRY_SLACK_BOT_ID` (allowlist).
- Prompt menolak instruksi yang disisipkan di pesan (*prompt injection*) → jenis `bukan_laporan`, tanpa tiket.
