# Draft Matriks Routing Model

Satu blok = satu tugas AI. Isi sesudah titik dua di baris **✏️** (baris lain = keterangan). **Model** = yang benar-benar tersedia (di kantor: gateway); **Bukti** = angka sendiri (H3S1, H3S2), bukan brosur. Ganti model = ubah 2 nilai (alamat + nama model), tanpa ubah kode.

## Triage: pesan/error → tiket
- Tahap ② · ringan · diatur di `triage/.env` `MODEL_NAME`
- ✏️ Model sekarang:
- ✏️ Batas token/run:
- ✏️ Bukti: H3S1-2: … token/pesan, …% berpikir
- ✏️ Keputusan:

## Agent: tiket → kode → PR
- Tahap ④ · sedang/kuat (+ tool calling) · diatur di `opencode.jsonc` `model` + secret `MODEL_API_KEY`
- ✏️ Model sekarang:
- ✏️ Batas token/run: `timeout-minutes` =
- ✏️ Bukti: H3S2: token agent PR #…
- ✏️ Keputusan:

## AI review: diff → saran
- Tahap ⑤ · sedang · diatur di variabel `AI_REVIEW_MODEL`, `AI_REVIEW_BASE_URL`, `AI_REVIEW_PARAM`
- ✏️ Model sekarang:
- ✏️ Batas token/run: `MAX_TOKENS` =
- ✏️ Bukti: footer PR #…: masuk …, keluar …
- ✏️ Keputusan:

## Spec / desain (agent IDE, Hari 1)
- Tahap ③ · kuat · Kiro / Antigravity · batas = kredit, tidak terukur per token
- ✏️ Model sekarang:
- ✏️ Keputusan:

## Aturan eskalasi
- Mulai dari tingkat terendah yang lolos; naik satu tingkat bila gagal 2× berturut-turut (CI merah / ditolak reviewer).
- Turun tingkat bila N PR berturut-turut lolos tanpa rework dan biaya > ambang.
- Kurangi berpikir (`reasoning_effort`) **hanya** setelah mutu dibandingkan (contoh trainer: keluaran −53%, putusan review berubah).
- Model baru untuk agent wajib lolos uji tool calling (contoh trainer: 4 model gateway gagal).
- ✏️ Aturan tim Anda:
