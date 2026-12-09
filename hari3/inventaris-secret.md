# Draft Inventaris Secret

Status: **draft**. Diisi dari `~/catatan_peserta/catatan-akun.md` **tanpa nilai** (nama + izin + pemilik saja).
⚠️ Sebelum commit (pola nilai token lengkap; awalan seperti `xoxe.` di tabel = jenis token, bukan nilai): `grep -rnE 'github_pat_[A-Za-z0-9]{10}|ghp_[A-Za-z0-9]{20}|sk[-_][A-Za-z0-9]{20}|lin_api_[A-Za-z0-9]{10}|xox[abp]-[0-9]|xapp-[0-9]|dapi[0-9a-f]{20}' hari3/ || echo "✓ bersih"`

Diverifikasi 9 Des 2026 (H3): semua kredensial di bawah **masih berlaku** (cek baca-saja ke tiap layanan / bukti run terakhir). Kolom bertanda *cek catatan akun* = belum diisi, lengkapi dari catatan akun.

| # | Nama | Disimpan di | Dipakai oleh | Izin (cakupan) | Pemilik | Kedaluwarsa | Cara cabut |
|---|---|---|---|---|---|---|---|
| 1 | `AGENT_BOT_TOKEN` | GitHub secret (diset 8 Des) | `agent.yml` (push + PR) | repo ini saja: Contents RW, Pull requests RW · commit tercatat atas nama akun `agent-bot` | madmuzz05 (akun bot `agent-bot`) | *cek catatan akun* | GitHub → Settings → Developer settings → Fine-grained tokens |
| 2 | `MODEL_API_KEY` | GitHub secret (diset 8 Des) | agent (+ AI review, karena `AI_REVIEW_API_KEY` tidak dipasang) | key gateway PINTER `api.pupuk.ai` (agent + AI review berhasil 9 Des) | madmuzz05 (pribadi) | *cek catatan akun* / kebijakan PINTER | dashboard PINTER (admin gateway) |
| 2b | `AI_REVIEW_API_KEY` (opsional, Hari 3) | **tidak dipasang** | (AI review memakai `MODEL_API_KEY`) | – | – | – | – |
| 3 | `LINEAR_AGENT_CI_KEY` | GitHub secret (diset 8 Des) | `agent.yml` (kabar gagal, validasi tiket) | Linear API key: baca tiket + tulis komentar (bukti: "Kabar gagal ditulis ke PPK-5", 8 Des) | madmuzz05 (pribadi) | *cek catatan akun* | Linear → Settings → Security & access |
| 4 | `GITHUB_DISPATCH_TOKEN` | `triage/.env` (laptop) | bot → picu agent (`repository_dispatch`) | fine-grained, repo ini (workflow terbaca, dispatch berhasil 9 Des) | madmuzz05 (pribadi) | **7 Jan 2027** (header GitHub) | GitHub → Settings → Developer settings → Fine-grained tokens |
| 5 | `LINEAR_API_KEY` | `triage/.env` | bot → buat/lengkapi tiket, komentar, label | team PPK: baca + tulis tiket + komentar (bot melengkapi PPK-14 tanpa error izin) | madmuzz05 (pribadi) | *cek catatan akun* | Linear → Settings → Security & access |
| 6 | `MODEL_API_KEY` (triage) | `triage/.env` | bot → klasifikasi | key gateway PINTER `api.pupuk.ai`, model `deepseek-v4.1-flash-1017` | madmuzz05 (pribadi) | *cek catatan akun* | dashboard PINTER |
| 7 | `SLACK_BOT_TOKEN`, `SLACK_APP_TOKEN` | `triage/.env` | bot Slack (Socket Mode) | bot `triagepupuk` di workspace `training-ai` · app token berawalan `xoxe.` (token rotasi) | madmuzz05 (pribadi) | bot token: tidak ada · **app token `xoxe.`: ±12 jam (rotasi)** | api.slack.com → Your Apps → app → OAuth / Basic Information |
| 8 | `SENTRY_TOKEN` | `triage/.env` | bot → baca stack trace | `event:read` saja (endpoint issue 200, `/organizations/` 403 = cakupan sempit ✅) | madmuzz05 (pribadi) | *cek catatan akun* | Sentry → Settings → Auth Tokens |
| 9 | DSN Sentry | shell (tidak disimpan di repo) · 9 Des: diketik lewat kartu rahasia (file sementara di laptop, **sudah dihapus** setelah API dimatikan) | api-go | kirim error saja | madmuzz05 | tidak ada (DSN) | Sentry → Project → Client Keys (DSN) → revoke/rotate |
| 10 | Integrasi pihak ketiga (Linear Code, Sentry ↔ Linear/Slack, Slack app) | akun SaaS | Sentry alert "Create a Linear issue", Slack app triage | izin diminta vs dibutuhkan: *cek di halaman integrasi* | madmuzz05 | – | halaman integrasi tiap SaaS |

## Temuan (isi)
- **Token yang izinnya lebih luas dari kebutuhan:** `MODEL_API_KEY` dipakai bersama oleh agent dan AI review (tidak ada `AI_REVIEW_API_KEY`) → pemakaian/budget per tugas tidak bisa dipisah dan satu key bocor = dua komponen terdampak. `AGENT_BOT_TOKEN` berizin tulis + **branch protection `main` belum aktif** (audit #18 ❌) → secara teknis token bisa push langsung ke `main`.
- **Token tanpa tanggal kedaluwarsa:** belum dipastikan untuk key Linear (#3, #5), key PINTER (#2, #6), `SENTRY_TOKEN`; hanya `GITHUB_DISPATCH_TOKEN` yang terverifikasi punya kedaluwarsa (7 Jan 2027).
- **Secret yang hanya ada di laptop satu orang:** semua kredensial bot (#4–#8) hanya di `triage/.env` laptop madmuzz05; bot juga hanya hidup selama terminal laptop menyala (9 Des: bot mati di tengah gerbang ✋ → label `siap-agent` dilewati). Semua token atas nama akun pribadi satu orang.
- **Token rotasi:** `SLACK_APP_TOKEN` berawalan `xoxe.` kedaluwarsa ±12 jam → bot gagal tersambung di hari berikutnya. Ganti ke App-Level Token `xapp-` (scope `connections:write`).
- Contoh nyata latihan: token/key lama **terikat repo/team lama** → 403/"tidak ditemukan" saat repo/team berganti → rotasi = bagian rencana, bukan kejutan.
