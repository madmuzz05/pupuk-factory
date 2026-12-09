# Draft Blueprint 3 Lensa + Tangga Otonomi + Roadmap Rollout 15 → 80

Status: **draft**. Dasar: `docs/blueprint-software-factory.md` (8 tahap, Hari 2) + angka Hari 3.

**Asumsi skala (perlu dipastikan tim):** 15 developer = **total** gelombang 1 + 2 (squad pilot ±5 developer + 2–3 squad dengan **total** ±10 developer, ±3–5 per squad); 80 developer = seluruh developer sasaran. Bila "15" berarti hal lain (mis. jumlah peserta pelatihan), ubah kolom *Squad* di bagian 5.

## 1. Tangga otonomi (per tahap, bukan per orang)
| Tingkat | Arti |
|---|---|
| 0 | Manusia penuh |
| 1 | Agent menyarankan, manusia mengerjakan |
| 2 | Agent mengerjakan, gerbang manusia wajib |
| 3 | Gerbang hanya untuk risiko tinggi atau sampling |
| 4 | Otomatis dengan guardrail |

**Naik** = ada bukti dari lensa 📊 (mis. N PR berturut-turut tanpa rework, biaya di bawah ambang). **Turun otomatis** bila rework/biaya melewati ambang.

**Dua jenis ambang (sengaja berbeda):** accept ≥ 80% / rework ≤ 20% = ambang **squad naik level maturity** (bagian 3 dan 5: tim baru belajar, manusia tetap mereview setiap PR) · accept ≥ 90% / rework ≤ 10% = ambang **tahap naik tangga otonomi** (bagian 2: gerbang manusia dikurangi, jadi bukti harus lebih ketat). Di gelombang 1: kolom *Ukuran berhasil* (80%) menentukan squad lolos level; kenaikan tahap ③ ⑤ ⑧ tetap memakai kolom *Syarat naik* bagian 2.

## 2. Blueprint 3 lensa (isi tiap sel dari angka/pengalaman latihan)
| Tahap | 💰 Biaya (model, token) | 🛡️ Risiko + gerbang ✋ | 📊 Bukti untuk naik | Tingkat sekarang (latihan) | Target 3 bulan | Syarat naik |
|---|---|---|---|---|---|---|
| ① Intake | ~0 (kode bot, bukan model) | data sensitif di laporan: nama orang dari Slack ikut masuk tiket (bot tidak menyaring) | % laporan lengkap | 0 (laporan mentah dari Slack/Sentry langsung diteruskan) | 1 (kode bot menyamarkan data pribadi sebelum ke model; bot meminta kelengkapan, pelapor melengkapi) | ≥ 80% laporan lengkap + 0 data pribadi di 20 tiket sampel |
| ② Triage | $0.0006/pesan (deepseek-v4.1-flash-1017, masuk ±1.170, keluar ±400–960, 76–83% berpikir) · 5% cost per PR | salah klasifikasi, prioritas berubah antar-run · guardrail kode: jenis/area dari daftar izin, prioritas 1 tidak dari alert | akurasi label vs koreksi manusia (9 Des: 3/3 jenis benar, mode kering · **n kecil**: 3 pesan uji + 4 tiket bot PPK-11–14; uji 14 pesan berlabel `uji-model-triage.sh` belum dijalankan → tingkat 4 belum terbukti, dipertahankan dari pengalaman Hari 2) | 4 (bot mengklasifikasi + membuat tiket otomatis) | 4 + model lebih ringan bila lolos uji | tetap 4 selama akurasi ≥ 95% di 14 pesan berlabel (`uji-model-triage.sh`; **belum dijalankan**: jalankan dulu, bila < 95% turunkan ke 2); **turun** ke 2 bila koreksi manusia > 10% tiket sebulan |
| ③ Spec | bagian dari panggilan triage (tiket Sentry PPK-14: keluar 965, 83% berpikir) | kriteria tiket menebak (PPK-14: "4xx … permintaan tidak valid", penyebab sebenarnya belum ada data) | % tiket siap-agent tanpa dilengkapi manusia (9 Des: 1/1 tidak diubah, tetapi kriteria ambigu) | 2 (bot mengusulkan kriteria, manusia wajib memeriksa) | 3 (gerbang hanya tiket risiko tinggi / sampel) | ≥ 9 dari 10 tiket terakhir kriterianya tidak perlu diubah **dan** PR agent merged tanpa revisi; dipasang lagi bila 1 PR salah arah |
| ④ Implement | $0.0095/run (masuk 55.428 + cache 76.544, keluar 1.516) · 67% cost per PR · didominasi token masuk (konteks) | scope creep, salah tiket (ditutup: validasi tiket PR #15), hasil tidak deterministik (2 run tiket sama → hasil berbeda, data trainer) | accept rate, rework, token/PR (9 Des: 4/4 merged, rework 0%, n kecil) | 2 (agent sampai PR draft, review + merge manusia) | 2 (tetap) | naik ke 3 (review sampel) hanya bila ≥ 20 PR agent berturut-turut: accept ≥ 90%, rework ≤ 10%, 0 PR salah tiket, cost per PR ≤ 2× rata-rata |
| ⑤ Verify | AI review $0.0036/run (8 run, 89% token keluar = berpikir; **n kecil**) · 29% cost per PR (porsi dihitung dari AI review di PR agent #14 = $0.0041 ÷ $0.0142, bukan dari rata-rata per run, jadi tidak berubah) · CI ~0 | positif palsu, jawaban kosong (PR #12: token habis, $0.0083 terbuang) · temuan berat terlewat (PR #13: panic ditemukan, tetap di-merge) | temuan benar vs positif palsu (9 Des: 1 bug nyata #13, 1 jawaban kosong #12) | CI **4** (test, lint, build otomatis + memblokir) · AI review **1** (hanya saran, tidak memblokir: PR #13 tetap di-merge walau panic ditemukan) | CI 4 · AI review **2** (temuan berat panic/keamanan menahan merge sampai manusia memutuskan) | AI review 1 → 2: status check wajib untuk temuan berat aktif + ≥ 90% temuan AI review dinilai benar oleh reviewer di 20 PR |
| ⑥ Review ✋ | waktu manusia (belum terukur; latihan: merge ±2 mnt setelah check hijau, tanpa jeda review sungguhan) | gerbang wajib · branch protection `main` belum aktif (audit #18 ❌) → approval belum dipaksa teknis | waktu review, rework | 1 (AI review menyarankan, manusia memutuskan) | 1 + branch protection (1 approval wajib) | tidak dinaikkan 3 bulan; naik ke 3 (sampel) hanya bila rework < 5% di 50 PR dan change failure rate terukur |
| ⑦ Merge & deploy ✋ | ~0 | persetujuan produksi (G3) · latihan berhenti di merge, tidak ada catatan deploy | change failure rate (belum bisa dihitung) | 0 | 0 + catatan deploy otomatis (jam + versi, `SENTRY_RELEASE` = versi) | naik ke 1 hanya setelah change failure rate terukur ≥ 3 bulan |
| ⑧ Monitor | ~0 (alert Sentry + polling bot; triage tiket Sentry $0.0006) | auto-fix salah sasaran: kriteria bot menebak penyebab · bot hanya hidup di laptop (9 Des: bot mati → label `dilewati`) | lead time error → PR, MTTR (9 Des: MTTR 3 jam 37 mnt, 205 mnt di gerbang ✋; Hari 2 tanpa gerbang 6 mnt) | 2 (turun dari 4: tiket menunggu manusia) | 3 | ≥ 9 dari 10 tiket Sentry kriterianya tidak diubah + PR merged tanpa revisi; bot di server + notifikasi ke manusia (target gerbang < 30 mnt) |

## 3. Maturity ladder squad
| Level | Nama | Ciri | Bukti naik level |
|---|---|---|---|
| 1 | Co-pilot | AI di IDE, manusia memandu tiap langkah | — |
| 2 | Agent per tiket | AGENTS.md + spec, agent sampai PR, review checklist | ≥ 10 PR agent merged, accept rate ≥ 80% |
| 3 | Pipeline | triage + agent di CI + gerbang otomatis | berjalan ≥ 2 minggu, cost per merged PR terukur |
| 4 | Terkelola | routing model, budget per squad, dashboard rutin | laporan bulanan biaya + metrik |

## 4. Komponen rollout
- **Champion:** 1 orang per squad (peserta pelatihan) memegang keputusan naik tangga di squadnya.
- **Golden path:** repo template (AGENTS.md, steering, DoD, checklist, CI, `agent.yml`, `hari3/`) = syarat masuk level 2.
- **Enablement kit:** panduan ini, rekaman demo, contoh tiket, FAQ.
- **Multi project (pekerjaan platform):** workflow reusable · bot triage di server · GitHub App untuk bot · gateway model kantor.
- **3 pekerjaan platform pertama (dari temuan 9 Des):** (1) bot triage pindah ke server + token `xapp-` (bot di laptop mati di tengah gerbang ✋) · (2) GitHub App / akun bot untuk PR + key Linear bot terpisah (sekarang aksi bot tercatat atas nama akun pribadi) · (3) gateway PINTER dengan key per tugas + budget per squad (sekarang 1 key untuk agent + AI review).

## 5. Gelombang (isi)
| Gelombang | Squad | Mulai | Level target | Tahap yang dinaikkan | Ukuran berhasil | Champion |
|---|---|---|---|---|---|---|
| 1 | squad pilot (tim peserta pelatihan, 1 squad ±5 developer) | Jan 2027 | 3 (repo latihan sekarang: level 3, sebagian 4: routing + dashboard ada, budget per squad belum) | **naik bila syarat bagian 2 terpenuhi:** ③ Spec 2 → 3 · ⑧ Monitor 2 → 3 · ⑤ AI review 1 → 2 · **tetap:** ④ Implement 2 (validasi tiket + rem aktif) | ≥ 10 PR agent merged, accept ≥ 80%, rework ≤ 20%, cost per merged PR terukur tiap minggu, 0 secret di repo | madmuzz05 (peserta pelatihan) |
| 2 | 2–3 squad berikutnya (±15 developer total bersama gelombang 1) | Mar 2027 (setelah gelombang 1 lolos ukuran berhasil) | 2 | ③ Spec + ④ agent per tiket (AGENTS.md + steering dari golden path) | tiap squad ≥ 10 PR agent merged, accept ≥ 80% | 1 champion per squad (dilatih champion gelombang 1) |
| 3 | sisa squad (sampai ±80 developer) | Mei 2027 (setelah bot di server + gateway + budget per squad siap) | 2 | ④ agent per tiket; ② triage bersama di server | ≥ 70% squad di level 2, cost per merged PR per squad di dashboard | 1 champion per squad |
