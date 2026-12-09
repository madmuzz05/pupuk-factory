# Draft Blueprint 3 Lensa + Tangga Otonomi + Roadmap Rollout 15 → 80

Status: **draft**. Dasar: `docs/blueprint-software-factory.md` (8 tahap, Hari 2) + angka Hari 3.

## 1. Tangga otonomi (per tahap, bukan per orang)
| Tingkat | Arti |
|---|---|
| 0 | Manusia penuh |
| 1 | Agent menyarankan, manusia mengerjakan |
| 2 | Agent mengerjakan, gerbang manusia wajib |
| 3 | Gerbang hanya untuk risiko tinggi atau sampling |
| 4 | Otomatis dengan guardrail |

**Naik** = ada bukti dari lensa 📊 (mis. N PR berturut-turut tanpa rework, biaya di bawah ambang). **Turun otomatis** bila rework/biaya melewati ambang.

## 2. Blueprint 3 lensa (isi tiap sel dari angka/pengalaman latihan)
| Tahap | 💰 Biaya (model, token) | 🛡️ Risiko + gerbang ✋ | 📊 Bukti untuk naik | Tingkat sekarang (latihan) | Target 3 bulan | Syarat naik |
|---|---|---|---|---|---|---|
| ① Intake | ~0 | data sensitif di laporan | % laporan lengkap | | | |
| ② Triage | | salah klasifikasi, prioritas berubah antar-run | akurasi label vs koreksi manusia | | | |
| ③ Spec | | kriteria tiket menebak (contoh "4xx") | % tiket siap-agent tanpa dilengkapi manusia | | | |
| ④ Implement | | scope creep, salah tiket, hasil tidak deterministik | accept rate, rework, token/PR | | | |
| ⑤ Verify | | positif palsu, jawaban kosong | temuan benar vs positif palsu | | | |
| ⑥ Review ✋ | waktu manusia | gerbang wajib | waktu review, rework | | | |
| ⑦ Merge & deploy ✋ | ~0 | persetujuan produksi | change failure rate | | | |
| ⑧ Monitor | ~0 | auto-fix salah sasaran | lead time error → PR, MTTR | | | |

## 3. Maturity ladder squad
| Level | Nama | Ciri | Bukti naik level |
|---|---|---|---|
| 1 | Co-pilot | AI di IDE, manusia memandu tiap langkah | — |
| 2 | Agent per tiket | AGENTS.md + spec, agent sampai PR, review checklist | ≥ 10 PR agent merged, accept rate ≥ __% |
| 3 | Pipeline | triage + agent di CI + gerbang otomatis | berjalan ≥ 2 minggu, cost per merged PR terukur |
| 4 | Terkelola | routing model, budget per squad, dashboard rutin | laporan bulanan biaya + metrik |

## 4. Komponen rollout
- **Champion:** 1 orang per squad (peserta pelatihan) memegang keputusan naik tangga di squadnya.
- **Golden path:** repo template (AGENTS.md, steering, DoD, checklist, CI, `agent.yml`, `hari3/`) = syarat masuk level 2.
- **Enablement kit:** panduan ini, rekaman demo, contoh tiket, FAQ.
- **Multi project (pekerjaan platform):** workflow reusable · bot triage di server · GitHub App untuk bot · gateway model kantor.

## 5. Gelombang (isi)
| Gelombang | Squad | Mulai | Level target | Tahap yang dinaikkan | Ukuran berhasil | Champion |
|---|---|---|---|---|---|---|
| 1 | squad pilot | | 3 | | | |
| 2 | | | 2 | | | |
| 3 | | | 2 | | | |
