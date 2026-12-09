# Draft Kebijakan Guardrail Agent

Status: **draft**. Kolom **Diisi kapan**: kode langkah pelatihan (⭐ = **minimal di kelas**, 5 baris) atau **kantor** (setelah pelatihan). Kolom **Status** diisi dari `hasil-audit.md` (`bash hari3/cek-guardrail.sh`) dan pengamatan H3-0.3, **bukan dari ingatan**: ✅ diterapkan · ❌ belum · ⏸ tidak tersedia di paket/cek manual.

| Area | Aturan | Diterapkan lewat | Diisi kapan | Status + bukti |
|---|---|---|---|---|
| Akses | Agent tidak push ke `main`; identitas bot, izin minimum | PAT fine-grained 1 repo / GitHub App | kantor | ⚠️ agent selalu di branch `PPK-14-agent` → PR draft (#14) → merge manusia; commit atas nama `agent-bot` · celah: PR dibuat atas nama akun pribadi madmuzz05, dan **branch protection `main` belum aktif** (audit #18 ❌; repo public → tersedia di paket Free) → token tulis secara teknis bisa push ke `main` |
| Akses | Agent tidak mengubah file aturan | `opencode.jsonc` + langkah tolak + CODEOWNERS | H3S3-5 (opsional, dari `hasil-audit.md`) | ✅ audit #1 `CODEOWNERS:3` · #2 langkah tolak `agent.yml:153` · #3 `opencode.jsonc:37` · #4 `opencode.jsonc:58` |
| Akses | Agent hanya mengerjakan tiket yang ada + terbuka | langkah "Validasi tiket di Linear" (H3S3-4) | **H3S3-5** ⭐ (bukti H3S3-4) | ✅ PR #15 merged · sabotase 9 Des: PPK-12 (Canceled) run 48241866071 ✗ 15 dtk + PPK-14 (Done) run 48241871311 ✗ 16 dtk, 0 token, komentar ⚠️ dengan **Alasan** di kedua tiket · audit #7 ✅ `agent.yml:63` · key kosong: latihan lanjut + peringatan (gagal-terbuka, juga ditandai AI review PR #15); **produksi: key kosong → tolak** (`::error::` + `exit 1`) supaya guardrail tidak mati diam-diam |
| Approval | PR agent wajib 1 approval manusia (G2) | branch protection / review checklist | kantor | ⚠️ latihan: kesepakatan + PR draft (#14 di-merge manusia); tidak dipaksa teknis: branch protection belum aktif (audit #18 ❌) |
| Approval | Tiket dari error produksi diperiksa manusia sebelum agent (gerbang ✋) | `SENTRY_BUTUH_MANUSIA=true` (H3-0.3) | **H3S3-1** ⭐ | ✅ `SENTRY_BUTUH_MANUSIA=true`: PPK-14 (issue PUPUK-API-GO-3) dibuat ±02:28 UTC, log bot `→ menunggu manusia`, tanpa `siap-agent` · kriteria bot **tidak diubah** (keputusan manusia; catatan: kriteria hanya "4xx", agent bebas pilih 400/404) · label `siap-agent` efektif 05:59 UTC (gerbang ±3,5 jam, sebagian besar karena bot mati di latar belakang; label yang dipasang saat bot mati → `dilewati`, harus dipasang ulang) |
| Approval | Deploy produksi wajib persetujuan (G3) | environment protection | sudah terisi · kantor | ⏸ (tidak ada deploy di latihan) |
| Approval | Temuan AI review berat (panic, keamanan) tidak boleh dilewati: merge ditahan sampai manusia memutuskan | review checklist / status check wajib | sudah terisi (bukti) · aturan: kantor | ❌ bukti 9 Des: AI review PR #13 menemukan panic `semua[len(semua)-1]` saat store kosong → PR tetap di-merge otomatis setelah CI hijau → error 500 di produksi (PUPUK-API-GO-3) → PPK-14. Aturan (status check wajib / reviewer wajib membaca komentar AI) belum ada |
| Biaya | Batas run agent per jam (rate limit pipeline) | `BATAS_DISPATCH_PER_JAM` | **H3S3-1** ⭐ | ⚠️ `BATAS_DISPATCH_PER_JAM=1` aktif: log bot `Polling Linear aktif tiap 60 dtk (dispatch aktif, maks 1/jam)` + `PPK-14: agent dipicu (sisa 0 run jam ini)` · uji rem (tiket kedua ditahan, H3-0.3 langkah 8) **belum dijalankan** → bukti penolakan belum ada · celah: hitungan rem di memori bot, hilang saat bot restart |
| Biaya | Tiket berlabel `siap-agent` lama tidak ikut dipicu saat bot menyala | pemantau Linear (bot) | **H3S3-1** | ✅ terbukti 9 Des: label dipasang saat bot mati → begitu bot menyala, log `PPK-14: siap-agent sejak sebelum bot menyala → dilewati`; agent baru dipicu setelah label dilepas + dipasang ulang (`PPK-14: agent dipicu`) |
| Biaya | Batas waktu + satu run per tiket | `timeout-minutes`, `concurrency` | H3S3-5 (opsional) | ✅ #5 timeout `agent.yml:42` (job 30 m; langkah agent 20 m `agent.yml:100`) · #6 concurrency `agent.yml:35` · run PPK-14 selesai 3,5 menit |
| Biaya | Batas token per panggilan | `MAX_TOKENS`, `MAX_DIFF_BYTES` | H3S3-5 (opsional) | ✅ AI review #11 `MAX_TOKENS` 16000 · #12 `MAX_DIFF_BYTES` · ⚠️ agent tanpa batas token (hanya 20 m) · triage tanpa batas · bukti batas bekerja: PR #12 jawaban kosong (`finish_reason=length`, 8.192 token keluar terbuang) |
| Biaya | Budget per squad + rate limit per pengguna | penyedia model / gateway klien | kantor | ⏸ latihan: tidak ada budget di gateway yang bisa dicek peserta; rem hanya di pipeline (`BATAS_DISPATCH_PER_JAM`, `MAX_TOKENS`, `timeout`). Di Pupuk: kuota/budget per key di PINTER (akun $0 ditolak 429 sampai budget disetujui) + budget per squad di gateway |
| Biaya | Biaya tiap run tercatat | jejak token di PR + komentar gagal | H3S3-5 (opsional, bukti H3S2) | ✅ #8 jejak token `agent.yml:139` · #9 kabar gagal `agent.yml:191` · cost per merged PR $0.0142 ≈ Rp258 · celah: 2 run gagal Hari 2 tanpa angka token; token triage hanya di `bot.log` laptop |
| Secret | Secret hanya di Secrets / `.env` (tidak di repo, chat, log) | GitHub Secrets, `.gitignore`, `read -rsp` | **H3S3-5** ⭐ (audit + cek bersih H3S3-2) | ✅ audit #13 (`.env` tidak di-commit) + #14 (0 pola token di repo) · `hari3/` ✓ bersih · celah: semua secret bot di `triage/.env` hanya di 1 laptop; DSN diketik lewat kartu rahasia, tidak masuk repo/log |
| Secret | Tiap secret punya pemilik, cakupan, tanggal kedaluwarsa | `inventaris-secret.md` | H3S3-2 (inventaris) · lengkap di kantor | ⚠️ `inventaris-secret.md`: 10 baris; pemilik semua akun pribadi 1 orang · kedaluwarsa terverifikasi hanya `GITHUB_DISPATCH_TOKEN` (7 Jan 2027) · `SLACK_APP_TOKEN` `xoxe.` ±12 jam · lainnya belum dipastikan |
| Keamanan | Teks dari luar (tiket, Slack) tidak dieksekusi | `env:` di workflow, validasi kode di triage | H3S3-5 (opsional, dari audit) | ✅ #10 semua `github.event.*` di `agent.yml` lewat `env:`/group |
| Keamanan | Instruksi sisipan di laporan ditolak | `triage/prompt.md` + kode | kantor (bukti uji Hari 2) |  |
| Data | Model yang boleh menerima kode/data internal: ______ | kebijakan data klien | kantor (kebijakan data) | ⏸ keputusan kantor. Usulan: kode/data internal hanya lewat gateway resmi PINTER (`api.pupuk.ai`) dengan key tim, bukan akun pribadi; penyedia publik hanya untuk repo latihan berdata fiktif. Latihan 9 Des: ketiga komponen sudah lewat PINTER |
| Data | Data pribadi tidak masuk log/tiket | steering + review | kantor |  |
| Audit | Setiap perubahan agent bisa ditelusuri: tiket → run → commit bot → PR → review → merge | Linear + Actions + PR | **H3S3-1** ⭐ | ✅ Sentry PUPUK-API-GO-3 first seen 02:27:51 UTC → PPK-14 dibuat Sentry 02:28:08 → bot melengkapi (label `diproses-bot`, `Bug`, deskripsi) 02:28:55 → manusia memeriksa kriteria (tidak diubah) + `siap-agent` 05:53–05:59 → run 48240216897 05:59:42–06:03:10 (success, PR dibuat) → commit `agent-bot` → PR #14 06:03:05 + AI review (tidak ada bug baru) → merge 06:04:52 → Done 06:04:54 → Sentry resolved. **Celah:** di Linear, aksi bot tercatat atas nama akun pribadi (key bot = key pribadi) sehingga bot dan manusia tidak bisa dibedakan · PR agent dibuat atas nama akun pribadi (hanya commit yang `agent-bot`) · judul run = `siap-agent` (nomor tiket hanya di log) · log bot hanya di laptop · isi percakapan agent tidak tersimpan |

## Area wajib manusia / dilarang untuk agent (isi)
| Area / jenis perubahan | Wajib manusia (G1) | Dilarang untuk agent | Alasan |
|---|---|---|---|
| `.github/`, AGENTS.md, `opencode.jsonc` | | ✅ | aturan penilai tidak boleh diubah yang dinilai |
| Dependency baru (`go.mod`, `package.json`) | ✅ | | AGENTS.md melarang dependency baru tanpa disebut di tiket; risiko lisensi + rantai pasok (9 Des: `go get` Sentry hampir ikut ter-commit) |
| Migrasi data / skema | ✅ | | sulit dibalik; butuh rencana rollback + backup |
| Secret, token, integrasi (`.env`, GitHub Secrets) | | ✅ | di luar review PR; agent dilarang membaca `.env` |
| Rumus dosis pupuk (`api-go/dosis.go`) | ✅ | | angka berdampak langsung ke rekomendasi petani; wajib dicek pakar agronomi |
| Data pribadi petani (nama) di log/tiket | ✅ | | data pribadi; steering `product.md` |

## Gerbang yang boleh dilonggarkan nanti (syarat, lihat tangga otonomi di `roadmap-rollout.md`)
- Gerbang ✋ tiket dari error produksi (tahap ⑧, `SENTRY_BUTUH_MANUSIA=true` → `false`) boleh dilepas bila **≥ 9 dari 10** tiket Sentry terakhir kriterianya **tidak perlu diubah** manusia **dan** PR agent-nya merged tanpa revisi; dipasang lagi bila ada 1 PR salah arah. Data 9 Des: 1 dari 1 tiket (PPK-14) tidak diubah dan merged tanpa revisi → n masih terlalu kecil.

---

## Penjelasan tiap baris (bacaan, tidak diisi)

Kolom **Status + bukti**: ✅ diterapkan (+ bukti yang bisa dicek: log, run, PR, file) · ❌ belum (+ temuan) · ⏸ tidak ada di latihan. **Minimal di kelas: 5 baris** (gerbang ✋, rem, validasi tiket, secret, audit); sisanya dilengkapi di kantor.

**Akses**
- *Agent tidak push ke `main`; identitas bot, izin minimum.* Agent selalu bekerja di branch `<TIKET>-agent` lalu membuka **PR draft** (`agent.yml`: `git switch -c "${TICKET}-agent"` → `gh pr create --base main --draft`); masuk `main` hanya lewat merge manusia. Commit/PR atas nama token bot (`AGENT_BOT_TOKEN`), bukan akun pribadi. Token = PAT fine-grained **1 repo** (bocor → kerusakan terbatas); di kantor lebih baik **GitHub App** (tidak terikat orang). Batas jujur: token berizin tulis secara teknis bisa push ke `main`; yang mengunci = **branch protection** (repo privat: paket berbayar). Bukti: PR agent dari branch `PPK-M-agent`, dibuat bot, di-merge manusia.
- *Agent tidak mengubah file aturan.* Tiga lapis: izin `edit` di `opencode.jsonc` menolak `.github/**`, `AGENTS.md`, `opencode.jsonc`, `.kiro/**`, checklist · langkah "Tolak perubahan pada file aturan" di `agent.yml` · CODEOWNERS (file aturan wajib direview pemilik). Bukti: `hasil-audit.md` + langkah ✓ di run agent.
- *Agent hanya mengerjakan tiket yang ada + terbuka.* Sebelum H3S3-4, `agent.yml` hanya memeriksa **format** ID (`HURUF-angka`). H3S3-4 menambah **Validasi tiket di Linear**: tiket harus ada dan belum Done/Canceled, kalau tidak run berhenti sebelum memakai token. Asal: uji 2 Des, agent mengerjakan tiket yang sudah dibatalkan. Bukti: uji sabotase H3S3-4 (tiket Done → run ditolak).

**Approval**
- *PR agent wajib 1 approval manusia (G2).* Review + merge oleh manusia dengan `docs/checklist-review.md`. Dipaksa teknis lewat branch protection *Require approvals* (repo privat: paket berbayar); di latihan = kesepakatan + PR draft.
- *Tiket dari error produksi diperiksa manusia (gerbang ✋).* `SENTRY_BUTUH_MANUSIA` di `triage/.env`: `false` (Hari 2) = bot melengkapi tiket Sentry **dan langsung** memasang `siap-agent` (tangga otonomi 4) · `true` (H3-0.3) = bot melengkapi tiket, **tidak** memasang label, menulis komentar "kriteria ini USULAN" → manusia memeriksa kriteria lalu memasang label (tangga 2). Alasan: kriteria dari error produksi masih tebakan. Bukti: tiket Sentry H3-0.3 berlabel `diproses-bot` tanpa `siap-agent`, lalu kriteria diubah manusia.
- *Deploy produksi wajib persetujuan (G3).* Latihan berhenti di merge (⏸). Resep: GitHub Environments `production` dengan *Required reviewers* → `PERCOBAAN_LANJUTAN.md` #6.
- *Temuan AI review berat tidak boleh dilewati.* AI review = saran, tidak memblokir. Bukti H3-0.3: AI review menemukan panic, PR fitur tetap di-merge karena merge otomatis setelah CI hijau → status ❌ sampai ada aturan (reviewer wajib membaca komentar AI sebelum merge, atau status check wajib).

**Biaya**
- *Batas run agent per jam.* `BATAS_DISPATCH_PER_JAM` di `triage/.env` (rem di pipeline). Bukti: log bot H3-0.3 `batas 1 run/jam tercapai`.
- *Tiket berlabel `siap-agent` lama tidak ikut dipicu saat bot menyala.* Saat bot baru dinyalakan, tiket yang **sudah** berlabel `siap-agent` sejak sebelumnya (mis. tiket uji yang terlupa) **tidak** langsung dikerjakan agent; bot menulis log `PPK-N: siap-agent sejak sebelum bot menyala → dilewati` (`triage/polling.mjs`, fungsi `pisahkanTiketLama` di `integrasi.mjs`). Hanya label yang dipasang **setelah** bot menyala yang memicu agent; ingin tetap dikerjakan → lepas lalu pasang ulang label. Tanpa pengaman ini, menyalakan bot bisa memicu banyak run lama sekaligus (biaya kejutan). Bukti: log itu muncul bila ada tiket berlabel lama; tidak ada tiket seperti itu → tulis "tidak muncul (tidak ada label lama)".
- *Batas waktu + satu run per tiket.* `timeout-minutes` (job 30, langkah agent 20) + `concurrency: agent-<tiket>` di `agent.yml` (run kedua untuk tiket yang sama menunggu, tidak paralel).
- *Batas token per panggilan.* `MAX_TOKENS` (AI review 16000), `limit.output` agent (bawaan 32000/langkah), `MAX_DIFF_BYTES` (diff dipotong). Triage: tidak dibatasi.
- *Budget per squad + rate limit per pengguna.* Di penyedia/gateway, bukan di repo. Di kantor: kuota/budget per key di gateway (mis. akun $0 ditolak 429 sampai budget disetujui). Latihan: ⏸ atau rem pipeline saja.
- *Biaya tiap run tercatat.* Jejak token di body PR, footer AI review, komentar gagal di Linear (H3-0.2) → `kumpul-biaya.mjs`. Celah: panggilan yang tidak meninggalkan log.

**Secret**
- *Secret hanya di Secrets / `.env`.* GitHub Secrets, `.gitignore` untuk `.env*`, key diketik tersembunyi (`read -rsp`). Bukti: `hasil-audit.md` (pola rahasia tidak ditemukan di repo).
- *Tiap secret punya pemilik, cakupan, kedaluwarsa.* Dari `inventaris-secret.md` (H3S3-2). Status ❌ bila ada token tanpa kedaluwarsa atau izin terlalu luas.

**Keamanan**
- *Teks dari luar tidak dieksekusi.* Judul/isi tiket masuk workflow lewat `env:` (`TICKET_TITLE`, `TICKET_BODY`), bukan `${{ }}` langsung di `run:` → mencegah *script injection* di GitHub Actions; ID tiket divalidasi polanya.
- *Instruksi sisipan di laporan ditolak.* Isi pesan dibaca model → tiket → agent, jadi bisa disisipi perintah (*prompt injection*). Lapis 1 prompt (`triage/prompt.md`: abaikan instruksi di pesan) · lapis 2 kode (`klasifikasi.mjs`: `siap_agent` hanya bila ≥ 2 kriteria, kriteria yang menyebut instruksi/prompt/siap_agent/abaikan dibuang, jenis/area dari daftar izin, prioritas 1 tidak dari alert) · lapis 3 gerbang manusia + review. Bukti: uji pesan injeksi → `bukan_laporan` / tanpa `siap-agent`. Batas: model bisa tertipu kalimat yang lebih cerdik → lapis kode + manusia yang menahan.

**Data**
- *Model yang boleh menerima kode/data internal: ____.* Setiap panggilan model **mengirim data ke penyedia** (triage: isi laporan · agent: isi file kode · AI review: diff). Isian = **keputusan kantor**, mis. "hanya lewat gateway resmi kantor, model …; penyedia publik + akun pribadi hanya untuk repo latihan berdata fiktif". Latihan: data fiktif.
- *Data pribadi tidak masuk log/tiket.* Aplikasi menyimpan nama petani (data pribadi). Penahan: steering `product.md` ("tidak boleh ditulis ke log"), larangan di `AGENTS.md`, checklist review ("bebas dari secret dan data pribadi"), AI review memakai checklist yang sama. Celah: nama orang yang ditulis pelapor di Slack ikut masuk ke tiket (bot tidak menyaring) → status "sebagian".

**Audit**
- *Setiap perubahan agent bisa ditelusuri.* Rantai: issue Sentry (*First seen*) → tiket Linear (*Activity*) → manusia ubah kriteria/label → run Actions → commit bot → PR + AI review → review/merge manusia → Done → Resolved. Bukti: H3S3-1. Celah: isi percakapan agent dan log bot di laptop tidak tersimpan permanen.

**Area wajib manusia / dilarang untuk agent:** jenis perubahan yang terlalu berisiko untuk agent (file aturan = dilarang; dependency baru, migrasi data/skema = wajib manusia). **Gerbang yang boleh dilonggarkan nanti:** gerbang mana yang boleh dilepas bila bukti cukup (mis. gerbang ✋ tiket Sentry bila ≥ 9 dari 10 kriteria bot tidak perlu diedit) → hubungkan ke tangga otonomi di `roadmap-rollout.md`.
