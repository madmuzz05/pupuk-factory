# Draft Inventaris Secret

Status: **draft**. Diisi dari `~/catatan_peserta/catatan-akun.md` **tanpa nilai** (nama + izin + pemilik saja).
⚠️ Sebelum commit: `grep -rnE 'github_pat_[A-Za-z0-9]{10}|ghp_[A-Za-z0-9]{20}|sk[-_][A-Za-z0-9]{20}|lin_api_[A-Za-z0-9]{10}|xox[abp]-[0-9]|xapp-[0-9]|dapi[0-9a-f]{20}' hari3/ || echo "✓ bersih"`

| # | Nama | Disimpan di | Dipakai oleh | Izin (cakupan) | Pemilik | Kedaluwarsa | Cara cabut |
|---|---|---|---|---|---|---|---|
| 1 | `AGENT_BOT_TOKEN` | GitHub secret | `agent.yml` (push + PR) | repo ini saja: Contents RW, Pull requests RW | | | GitHub → Settings → Developer settings → Fine-grained tokens |
| 2 | `MODEL_API_KEY` | GitHub secret | agent (+ AI review bila `AI_REVIEW_API_KEY` kosong) | | | | dashboard penyedia model |
| 2b | `AI_REVIEW_API_KEY` (opsional, Hari 3) | GitHub secret | AI review (key terpisah per tugas) | | | | dashboard penyedia model |
| 3 | `LINEAR_AGENT_CI_KEY` | GitHub secret | `agent.yml` (kabar gagal, validasi tiket) | | | | Linear → Settings → Security & access |
| 4 | `GITHUB_DISPATCH_TOKEN` | `triage/.env` (laptop) | bot → picu agent | | | | |
| 5 | `LINEAR_API_KEY` | `triage/.env` | bot → buat/lengkapi tiket | | | | |
| 6 | `MODEL_API_KEY` (triage) | `triage/.env` | bot → klasifikasi | | | | |
| 7 | `SLACK_BOT_TOKEN`, `SLACK_APP_TOKEN` | `triage/.env` | bot Slack | | | | |
| 8 | `SENTRY_TOKEN` | `triage/.env` | bot → baca stack trace | `event:read` saja | | | |
| 9 | DSN Sentry | shell (tidak disimpan) | api-go | kirim error saja | | | |
| 10 | Integrasi pihak ketiga (Linear Code, Sentry ↔ Linear/Slack, Slack app) | akun SaaS | | izin diminta vs dibutuhkan: | | | |

## Temuan (isi)
- Token yang izinnya lebih luas dari kebutuhan: …
- Token tanpa tanggal kedaluwarsa: …
- Secret yang hanya ada di laptop satu orang (risiko bila orang itu cuti/keluar): …
- Contoh nyata latihan: token/key lama **terikat repo/team lama** → 403/"tidak ditemukan" saat repo/team berganti → rotasi = bagian rencana, bukan kejutan.
