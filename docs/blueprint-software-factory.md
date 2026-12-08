# Draft Blueprint Software Factory

Status: **draft** (diisi di H2S1, dirapikan setelah Hari 2/3).

**Apa ini:** rancangan bagaimana **alur blueprint** di bawah akan dipakai di **tim kerja Anda di kantor**, bukan untuk kelas. Untuk tiap tahap: cara kerja tim **sekarang**, rencana **target** (alur yang dirakit di latihan sebagai contoh), **siapa** yang bertanggung jawab, dan **di mana manusia wajib memutuskan**.

```
① Intake → ② Triage → ③ Spec → ④ Implement → ⑤ Verify → ⑥ Review ✋ → ⑦ Merge & deploy ✋ → ⑧ Monitor → (kembali ke ①)
```

Isi tabel di bawah. Belum tahu caranya? Baca **Cara mengisi** di bagian bawah file ini.

| Tahap | Alat di latihan | Sekarang di tim Anda | Target di tim Anda | Pemilik (peran) | Gate ✋ |
|---|---|---|---|---|---|
| ① Intake: laporan masuk | Slack `#bug-report` | Laporan dikirim lewat chat pribadi (WhatsApp/Teams) langsung ke developer tertentu; sering tanpa langkah reproduksi dan hilang kalau developer sibuk/cuti. | Satu channel laporan bersama di alat chat kantor, dengan format: apa yang dilakukan, apa yang terjadi, apa yang diharapkan. | Tech lead squad | — |
| ② Triage: laporan → tiket | bot `triage/` + model AI → Linear | Tidak ada tiket: developer yang menerima chat memutuskan sendiri prioritas dan kapan dikerjakan; tidak ada riwayat. | Bot triage di server internal (bukan laptop) + AI gateway kantor mengubah laporan menjadi tiket di tracker kantor (mis. Jira) dengan jenis, prioritas, dan kriteria; kriteria ragu dilengkapi manusia. | Tech lead squad | ✋ Tiket tanpa kriteria lengkap tidak boleh diberi label siap-agent |
| ③ Spec: apa yang benar | kriteria di tiket · Kiro spec · AGENTS.md, steering, ADR | Kriteria "benar" tidak tertulis; developer menebak dari isi chat lalu bertanya balik ke pelapor (perlu dikonfirmasi ke tim). | Setiap tiket memuat kriteria dua sisi (kasus gagal + kasus berhasil, kode status/pesan persis); aturan repo di AGENTS.md + steering + ADR. Fitur besar memakai spec bertahap. | Product owner / analis bisnis + tech lead | ✋ Kriteria tiket disetujui sebelum agent jalan |
| ④ Implement: tiket → kode | agent OpenCode di GitHub Actions (`agent.yml`) | Developer menulis kode manual di laptop dan mengetes sendiri secara manual. | Agent headless di CI kantor dipicu dari tiket siap-agent; izin minimum (tidak boleh mengubah file aturan), membuka PR draft dengan token bot. | Tech lead squad (pemilik konfigurasi agent) | — |
| ⑤ Verify: cek otomatis | `ci.yml` (build, test, SAST) + `ai-review.yml` | Belum ada CI; tidak ada test otomatis maupun pemindaian keamanan sebelum kode naik. | CI wajib di setiap PR: format, build, test, SAST dengan pemindai yang disepakati tim keamanan; AI review sebagai komentar saran. | DevOps / platform engineer | CI hijau (otomatis, wajib lewat branch protection) |
| ⑥ Review: keputusan | PR GitHub + `docs/checklist-review.md` | Belum ada review formal; developer menilai hasil kerjanya sendiri. | Setiap PR (agent maupun manusia) direview manusia dengan checklist + uji sabotase; temuan AI review dinilai, bukan diterima mentah; CODEOWNERS untuk file aturan. | Reviewer (tech lead / developer senior) | ✋ Approve review wajib sebelum merge |
| ⑦ Merge & deploy | `gh pr merge` (sesudah merge: jalur rilis tim) | Developer merge dan deploy sendiri ke produksi tanpa persetujuan pihak lain. | Merge hanya bila CI hijau + approve (branch protection); sesudah merge → jalur rilis tim yang sudah ada; agent tidak pernah men-deploy produksi. | Tech lead squad (merge) + pemilik rilis/ops (deploy) | ✋ Merge ke main · ✋ rilis produksi |
| ⑧ Monitor: error produksi | Sentry → Slack → kembali ke ② | Error produksi baru diketahui dari keluhan pengguna. | Error produksi ditangkap alat monitoring (mis. Sentry) → alert ke channel laporan + tiket otomatis → kembali ke ②; tiket Done menandai error Resolved. | DevOps / on-call squad | ✋ Kriteria tiket dari error dicek manusia sebelum agent jalan |

## Cara mengisi (baca sebelum mengisi tabel)

**Langkah singkat (±15 menit):**
1. Baca skema alur blueprint di atas (penjelasan lengkap: panduan H2S1 langkah 1).
2. Isi tabel **baris demi baris**, dari ① sampai ⑧.
3. Untuk setiap baris, isi 4 kolom kosong dengan **1–2 kalimat pendek**.
4. Tidak tahu? Tulis **"belum tahu, perlu tanya"**. Itu jawaban yang sah.
5. Simpan file. Jangan commit dulu (ikut commit di H2S2-1).

**Arti tiap kolom:**

| Kolom | Pertanyaan yang dijawab | Contoh untuk ① Intake |
|---|---|---|
| **Alat di latihan** | *(sudah terisi, jangan diubah)* Alat apa yang dipakai di kelas | Slack `#bug-report` |
| **Sekarang di tim Anda** | Di kantor, **hari ini**, tahap ini dikerjakan bagaimana? Pakai alat apa? Masalahnya apa? | Laporan lewat WhatsApp ke developer tertentu, sering tanpa langkah reproduksi |
| **Target di tim Anda** | Kalau alur blueprint dipakai di kantor, tahap ini nanti seperti apa? | Satu channel laporan + format: apa dilakukan, apa terjadi, apa diharapkan |
| **Pemilik (peran)** | **Jabatan/peran** siapa yang bertanggung jawab? (bukan nama orang) | Tech lead squad |
| **Gate ✋** | Apakah manusia **wajib memutuskan** di tahap ini? Kalau tidak ada, tulis `—` | — |

**Pertanyaan pemancing bila buntu:**
- ① ② "Kalau ada bug hari ini, siapa yang tahu pertama, lewat apa, dan dicatat di mana?"
- ③ "Bagaimana developer tahu hasil yang benar itu seperti apa?"
- ④ ⑤ "Siapa menulis kode? Apakah test dijalankan otomatis?"
- ⑥ ⑦ "Siapa memeriksa kode sebelum naik? Siapa yang boleh menaikkan ke produksi?"
- ⑧ "Bagaimana kami tahu ada error di produksi?"

**Tips kolom Target:** salin isi *Alat di latihan*, lalu ganti alatnya dengan alat di kantor (mis. Slack → Teams, Linear → Jira, model latihan → AI gateway kantor). Bagian yang di latihan masih di **laptop** (bot triage ②) → targetnya di server yang selalu menyala.

**Tanda selesai:**
- [ ] 8 baris terisi, minimal kolom *Sekarang* dan *Target*
- [ ] Kolom *Pemilik* berisi peran, bukan nama orang
- [ ] Ada gate ✋ minimal di ⑥ Review dan ⑦ Merge & deploy

Contoh lengkap yang sudah terisi: `less ~/dokumen_peserta/kunci/H2S1/docs/blueprint-software-factory.md`

## Lapisan lintas-tahap (diisi di Hari 3)
- **Model & biaya:** → `hari3/`
- **Governance:** → `hari3/kebijakan-guardrail.md`
- **Metrik:** → `hari3/metrik.mjs`
