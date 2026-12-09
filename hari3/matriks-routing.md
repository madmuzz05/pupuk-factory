
# Draft Matriks Routing Model

Satu blok = satu tugas AI. Isi sesudah titik dua di baris **✏️** (baris lain = keterangan). **Model** = yang benar-benar tersedia (di kantor: gateway); **Bukti** = angka sendiri (H3S1, H3S2), bukan brosur. Ganti model = ubah 2 nilai (alamat + nama model), tanpa ubah kode.

## Triage: pesan/error → tiket
- Tahap ② · ringan · diatur di `triage/.env` `MODEL_NAME`
- ✏️ Model sekarang: deepseek-v4.1-flash-1017 (gateway PINTER `api.pupuk.ai`)
- ✏️ Batas token/run: tidak dibatasi (kode triage tidak mengirim batas token)
- ✏️ Bukti: H3S1-2: 3 pesan (bug, fitur, bukan laporan), jenis benar 3/3 · rata-rata masuk 1.170 / keluar 404 token, berpikir 923 dari 1.213 = 76% · cache masuk 1.152 token di 2 dari 3 pesan (prompt caching bekerja) · tiket PPK-14 dari Sentry: masuk 1.388 / keluar 965 (berpikir 804 = 83%)
- ✏️ Keputusan: turunkan tingkat (kandidat) · 76–83% token keluar dipakai berpikir untuk tugas ringan → uji model ringan / `reasoning_effort` rendah dulu (uji-model-triage.sh) sebelum diganti

## Agent: tiket → kode → PR
- Tahap ④ · sedang/kuat (+ tool calling) · diatur di `opencode.jsonc` `model` + secret `MODEL_API_KEY`
- ✏️ Model sekarang: deepseek-v4.1-flash-1017 (`opencode.jsonc`, gateway PINTER)
- ✏️ Batas token/run: `timeout-minutes` = 20 menit langkah agent (`agent.yml:100`), 30 menit seluruh job (`agent.yml:42`); tidak ada batas token
- ✏️ Bukti: H3S2: token agent PR #14 (PPK-14, run 48240216897, 3,5 menit): masuk 55.428 + cache baca 76.544, keluar 1.516 (berpikir 250 = 16%), 9 langkah = $0.0095 (67% cost per merged PR) · mutu: diff sesuai kriteria (data kosong → 404 `{"error": "Belum ada rekomendasi"}`, kasus ada data tetap 200) + test kasus kosong, CI ✓, merged tanpa revisi
- ✏️ Keputusan: tetap · hasil benar tanpa revisi dan berpikir kecil (16%); biaya agent didominasi token masuk (konteks), bukan model → hemat lewat context pruning (lihat `model-biaya.md` cara 2), bukan turun model (model agent wajib lolos uji tool calling). n = 1 PR

## AI review: diff → saran
- Tahap ⑤ · sedang · diatur di variabel `AI_REVIEW_MODEL`, `AI_REVIEW_BASE_URL`, `AI_REVIEW_PARAM`
- ✏️ Model sekarang: deepseek-v4.1-flash-1017 (`AI_REVIEW_MODEL`, gateway PINTER)
- ✏️ Batas token/run: `MAX_TOKENS` = 16000 (`ai-review.yml:53`) · timeout 8 menit (`ai-review.yml:37`)
- ✏️ Bukti: footer PR #13 (fitur terbaru): masuk 2.402, keluar 1.238 (berpikir 718 = 58%) · mutu: menemukan bug nyata (panic `semua[len(semua)-1]` saat store kosong → saran 404) + test kasus kosong yang hilang · PR #12 (infra, diff besar folder `hari3/`): jawaban kosong `finish_reason=length` → token habis sebelum review selesai
- ✏️ Keputusan: tetap (model) · menemukan bug nyata di PR #13; kandidat **matikan/kurangi berpikir** setelah uji mutu (88% token keluar = berpikir di 7 run; PR #14: 5.910 dari 6.192, lihat `model-biaya.md` cara 1); jangan matikan berpikir tanpa uji mutu (data trainer: −53% token, putusan berubah). Catatan: diff besar (PR infra) menghabiskan `MAX_TOKENS` → kecilkan diff (`MAX_DIFF_BYTES`) atau kecualikan folder dokumen, bukan menaikkan model

## Spec / desain (agent IDE, Hari 1)
- Tahap ③ · kuat · Kiro / Antigravity · batas = kredit, tidak terukur per token
- ✏️ Model sekarang: Kiro (agent IDE Hari 1)
- ✏️ Keputusan: tetap · tugas eksploratif/desain tetap lebih cocok di IDE; biaya belum terukur per token (kredit)

## Aturan eskalasi
- Mulai dari tingkat terendah yang lolos; naik satu tingkat bila gagal 2× berturut-turut (CI merah / ditolak reviewer).
- Turun tingkat bila N PR berturut-turut lolos tanpa rework dan biaya > ambang.
- Kurangi berpikir (`reasoning_effort`) **hanya** setelah mutu dibandingkan (contoh trainer: keluaran −53%, putusan review berubah).
- Model baru untuk agent wajib lolos uji tool calling (contoh trainer: 4 model gateway gagal).
- ✏️ Aturan tim Anda: model triage sekarang (deepseek-v4.1-flash-1017) diganti ke model yang lebih ringan/murah, atau `reasoning_effort` diturunkan, hanya bila dua syarat terpenuhi: (1) hasil uji 14 pesan berlabel (`uji-model-triage.sh`) sama atau lebih baik (jenis% dan skor%), (2) biaya per 1.000 pesan lebih rendah
