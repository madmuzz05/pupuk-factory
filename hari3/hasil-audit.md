# Hasil audit guardrail (2026-12-09)

| # | Aturan | Status | Bukti |
|---|---|---|---|
| | **Repo & agent** | | |
| 1 | File aturan + workflow wajib direview pemilik (CODEOWNERS `.github/`) | ✅ | `.github/CODEOWNERS:3` |
| 2 | Agent tidak boleh mengubah file aturan (langkah tolak) | ✅ | `.github/workflows/agent.yml:153` |
| 3 | Izin agent: bash ditolak kecuali daftar putih | ✅ | `opencode.jsonc:37` |
| 4 | Izin agent: tanpa akses web | ✅ | `opencode.jsonc:58` |
| 5 | Batas waktu run agent | ✅ | `.github/workflows/agent.yml:42` |
| 6 | Satu tiket = satu run aktif (concurrency) | ✅ | `.github/workflows/agent.yml:35` |
| 7 | Agent hanya untuk tiket yang ada + masih terbuka (validasi Linear) | ✅ | `.github/workflows/agent.yml:63` |
| 8 | Jejak token agent di PR + Job summary | ✅ | `.github/workflows/agent.yml:139` |
| 9 | Kabar gagal ke tiket (run gagal tidak diam) | ✅ | `.github/workflows/agent.yml:191` |
| 10 | Teks tiket masuk lewat `env:` (tidak ditempel ke skrip) | ✅ | semua `github.event.*` di `.github/workflows/agent.yml` ada di baris env/group |
| | **AI review (biaya)** | | |
| 11 | Batas token jawaban AI review (MAX_TOKENS) | ✅ | `.github/workflows/ai-review.yml:53` |
| 12 | Batas ukuran diff yang dikirim ke model (MAX_DIFF_BYTES) | ✅ | `.github/workflows/ai-review.yml:49` |
| | **Secret** | | |
| 13 | File `.env` / `.env.*` tidak di-commit | ✅ | `git ls-files` tanpa .env, .env.ai, … |
| 14 | Tidak ada pola token/key di file repo | ✅ | `git grep` pola github_pat_/sk-/sk_/lin_api_/xox/dapi/DSN: 0 |
| | **Pemantau Linear (laptop bot, `triage/.env`)** | | |
| 15 | Rem biaya: batas run agent per jam | ✅ | BATAS_DISPATCH_PER_JAM=1 |
| 16 | Tiket dari error produksi menunggu manusia (gerbang ✋) | ✅ | SENTRY_BUTUH_MANUSIA=true |
| 17 | Dispatch otomatis (info) | ℹ | AUTO_DISPATCH=true |
| | **Pengaturan GitHub (lewat `gh`)** | | |
| 18 | Branch protection `main` | ❌ | belum diatur (gh api: gh: Branch not protected (HTTP 404)) |
| 19 | Daftar secret repo (nama saja) | ℹ | AGENT_BOT_TOKEN, LINEAR_AGENT_CI_KEY, MODEL_API_KEY |
| 20 | Daftar variabel repo | ℹ | AGENT_MODE=openai, AI_REVIEW_BASE_URL=https://api.pupuk.ai/api/agents/openai/v1, AI_REVIEW_MODEL=deepseek-v4.1-flash-1017 |

_Belum dicek otomatis (isi manual di kebijakan): budget/rate limit di penyedia model atau gateway · izin tiap token (lihat inventaris-secret.md) · approval deploy (G3) · kebijakan data._
