# Triage agent (Slack → Linear → agent di CI)

```
pesan di #bug-report ─► klasifikasi (LLM atau aturan) ─► tiket Linear ─► (siap_agent + AUTO_DISPATCH) ─► agent.yml di GitHub Actions
alert Sentry di #bug-report ─┘          └─ balasan di thread Slack berisi link tiket

polling Linear (A+, bila POLLING_LINEAR_DETIK diisi):
Sentry ─(aksi alert "Create a Linear issue")─► tiket tertaut ─► bot: API Sentry (stack) + kode GitHub (endpoint)
       ─► klasifikasi ─► deskripsi + label ─► siap-agent ─► agent-berjalan ─► agent.yml
       ... merge ─► Linear Done ─► Sentry Resolved otomatis
```

## Jalankan
```bash
cp env.example .env             # lalu isi (JANGAN commit .env)
npm ci
npm test                        # test klasifikasi (tanpa akun apa pun)
npm run uji -- "Luas lahan 0 diterima, dosis jadi 0"   # uji tanpa Slack
npm run info-linear             # lihat ID team, label, user
npm run polling-sekali          # satu putaran polling Linear lalu keluar (A+)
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

## Polling Linear (skema A+)
Tiket error produksi dibuat **Sentry** (aksi alert *Create a Linear issue*), bukan bot, karena hanya tiket buatan Sentry yang membuat Sentry **Resolved otomatis** saat tiket Done. Deskripsi tiket itu kosong, jadi bot melengkapinya tiap `POLLING_LINEAR_DETIK`:
1. Tiket dari Sentry (`botActor.subType = sentry` / lampiran Sentry) tanpa label `diproses-bot` → stack trace dari API Sentry (`SENTRY_TOKEN`, scope `event:read`) + endpoint dari kode di GitHub pada commit = release → klasifikasi → deskripsi (`## Kriteria penerimaan` di atas, `## Laporan Sentry` di bawah) + prioritas (maks 2) + label `diproses-bot`, `Bug`, dan `siap-agent` bila lolos aturan. Tidak lolos / `SENTRY_BUTUH_MANUSIA=true` / stack tidak terambil → komentar, tanpa `siap-agent`.
2. Tiket mana pun berlabel `siap-agent` tanpa `agent-berjalan` → pasang `agent-berjalan` **dulu**, lalu picu agent (hanya bila `AUTO_DISPATCH=true`, maks `BATAS_DISPATCH_PER_JAM`). Manusia bisa memicu agent cukup dengan memasang `siap-agent`.

Status disimpan sebagai label di Linear, jadi bot boleh mati/restart. Tiket berlabel `siap-agent` yang tidak tersentuh sejak sebelum bot menyala (label lama, mis. tiket uji yang terlupa) **tidak** dipicu, hanya dilaporkan sekali di log; lepas lalu pasang ulang label bila memang ingin dikerjakan. Saat polling aktif, kartu Sentry di Slack hanya info untuk manusia (bot tidak membuat tiket kedua). Batas per jam disimpan di memori bot (restart = hitungan baru).
