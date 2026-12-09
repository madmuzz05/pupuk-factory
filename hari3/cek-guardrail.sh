#!/usr/bin/env bash
# Audit guardrail repo + pipeline → tabel Markdown: aturan · status · bukti.
# Pakai (dari root repo):  bash hari3/cek-guardrail.sh | tee hari3/hasil-audit.md
# Status: ✅ diterapkan · ❌ belum · ⏸ tidak tersedia / cek manual. Nilai rahasia TIDAK pernah dicetak.
set -uo pipefail
cd "$(git rev-parse --show-toplevel)" || exit 1

A=.github/workflows/agent.yml
R=.github/workflows/ai-review.yml
E=triage/.env
n=0
baris() { n=$((n + 1)); echo "| $n | $1 | $2 | $3 |"; }
# cek <aturan> <pola> <file> : ✅ bila pola ada (bukti = file:baris pertama), ❌ bila tidak
cek() {
  local hasil
  hasil=$(grep -nE "$2" "$3" 2>/dev/null | head -1 | cut -d: -f1)
  if [ -n "$hasil" ]; then baris "$1" "✅" "\`$3:$hasil\`"; else baris "$1" "❌" "tidak ditemukan di \`$3\`"; fi
}
nilaiEnv() { grep -E "^$1=" "$E" 2>/dev/null | tail -1 | cut -d= -f2- | sed 's/[[:space:]]*#.*//; s/[[:space:]]*$//'; }

echo "# Hasil audit guardrail ($(date +%F))"
echo
echo "| # | Aturan | Status | Bukti |"
echo "|---|---|---|---|"

echo "| | **Repo & agent** | | |"
cek "File aturan + workflow wajib direview pemilik (CODEOWNERS \`.github/\`)" '^/\.github/' .github/CODEOWNERS
cek "Agent tidak boleh mengubah file aturan (langkah tolak)" 'Tolak perubahan pada file aturan' "$A"
cek "Izin agent: bash ditolak kecuali daftar putih" '"\*": "deny"' opencode.jsonc
cek "Izin agent: tanpa akses web" '"webfetch": "deny"' opencode.jsonc
cek "Batas waktu run agent" 'timeout-minutes' "$A"
cek "Satu tiket = satu run aktif (concurrency)" '^concurrency:' "$A"
cek "Agent hanya untuk tiket yang ada + masih terbuka (validasi Linear)" 'Validasi tiket di Linear' "$A"
cek "Jejak token agent di PR + Job summary" 'Catat token agent' "$A"
cek "Kabar gagal ke tiket (run gagal tidak diam)" 'Kabar gagal ke tiket Linear' "$A"
LUAR=$(grep -nE '\$\{\{ *github\.event\.(inputs|client_payload)' "$A" | grep -vE '^[0-9]+: *[A-Z_]+: \$\{\{|^[0-9]+: *group:' | head -1 | cut -d: -f1)
if [ -z "$LUAR" ]; then baris "Teks tiket masuk lewat \`env:\` (tidak ditempel ke skrip)" "✅" "semua \`github.event.*\` di \`$A\` ada di baris env/group"; else baris "Teks tiket masuk lewat \`env:\`" "❌" "\`$A:$LUAR\`"; fi

echo "| | **AI review (biaya)** | | |"
cek "Batas token jawaban AI review (MAX_TOKENS)" 'MAX_TOKENS' "$R"
cek "Batas ukuran diff yang dikirim ke model (MAX_DIFF_BYTES)" 'MAX_DIFF_BYTES' "$R"

echo "| | **Secret** | | |"
ENVF=$(git ls-files | grep -E '(^|/)\.env(\.[^/]*)?$' | grep -v '\.env\.example$' | head -1)
if [ -n "$ENVF" ]; then baris "File \`.env\` / \`.env.*\` tidak di-commit" "❌" "\`$ENVF\`"; else baris "File \`.env\` / \`.env.*\` tidak di-commit" "✅" "\`git ls-files\` tanpa .env, .env.ai, …"; fi
POLA='github_pat_[A-Za-z0-9]{10}|ghp_[A-Za-z0-9]{20}|sk[-_][A-Za-z0-9]{20}|lin_api_[A-Za-z0-9]{10}|xox[abp]-[0-9]|xapp-[0-9]|dapi[0-9a-f]{20}|https://[0-9a-f]{20,}@'
TEMU=$(git grep -nE "$POLA" -- . 2>/dev/null | head -1 | cut -d: -f1,2)
if [ -z "$TEMU" ]; then baris "Tidak ada pola token/key di file repo" "✅" "\`git grep\` pola github_pat_/sk-/sk_/lin_api_/xox/dapi/DSN: 0"; else baris "Tidak ada pola token/key di file repo" "❌" "\`$TEMU\` (nilai tidak ditampilkan)"; fi

echo "| | **Pemantau Linear (laptop bot, \`$E\`)** | | |"
if [ -f "$E" ]; then
  B=$(nilaiEnv BATAS_DISPATCH_PER_JAM); M=$(nilaiEnv SENTRY_BUTUH_MANUSIA); D=$(nilaiEnv AUTO_DISPATCH)
  baris "Rem biaya: batas run agent per jam" "$([ -n "$B" ] && [ "$B" -le 3 ] 2>/dev/null && echo ✅ || echo ❌)" "BATAS_DISPATCH_PER_JAM=${B:-(kosong → 3)}"
  baris "Tiket dari error produksi menunggu manusia (gerbang ✋)" "$([ "$M" = true ] && echo ✅ || echo ❌)" "SENTRY_BUTUH_MANUSIA=${M:-(kosong → false)}"
  baris "Dispatch otomatis (info)" "ℹ" "AUTO_DISPATCH=${D:-(kosong → false)}"
else
  baris "Pengaturan bot triage" "⏸" "\`$E\` tidak ada di laptop ini (cek di laptop bot)"
fi

echo "| | **Pengaturan GitHub (lewat \`gh\`)** | | |"
REPO=""
gh auth status >/dev/null 2>&1 && REPO=$(gh repo view --json nameWithOwner --jq .nameWithOwner 2>/dev/null)
if [ -n "$REPO" ]; then
  KODE=$(gh api "repos/$REPO/branches/main/protection" --silent 2>&1 && echo 200 || true)
  case "$KODE" in
    *200*) baris "Branch protection \`main\` (approval manusia wajib)" "✅" "gh api …/branches/main/protection";;
    *403*|*"Upgrade to GitHub Pro"*) baris "Branch protection \`main\`" "⏸" "tidak tersedia di paket (Free + repo privat) → pengganti: CODEOWNERS + review"; ;;
    *) baris "Branch protection \`main\`" "❌" "belum diatur (gh api: ${KODE:0:60})";;
  esac
  baris "Daftar secret repo (nama saja)" "ℹ" "$(gh secret list --json name --jq '[.[].name] | join(", ")' 2>/dev/null)"
  baris "Daftar variabel repo" "ℹ" "$(gh variable list --json name,value --jq '[.[] | "\(.name)=\(.value)"] | join(", ")' 2>/dev/null)"
else
  baris "Branch protection, secret, variabel" "⏸" "\`gh\` belum login atau repo belum terhubung ke GitHub → cek manual di Settings repo"
fi

echo
echo "_Belum dicek otomatis (isi manual di kebijakan): budget/rate limit di penyedia model atau gateway · izin tiap token (lihat inventaris-secret.md) · approval deploy (G3) · kebijakan data._"
