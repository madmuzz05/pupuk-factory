# Draft Action Plan Pasca Pelatihan (30/60/90 hari)

Status: **draft**. Dijalankan tim sendiri. Tiap aksi punya pemilik + ukuran selesai yang bisa dicek.

| # | Hari | Aksi | Tahap / lensa | Pemilik | Target tanggal | Ukuran selesai |
|---|---|---|---|---|---|---|
| 1 | 30 | AGENTS.md + steering + checklist di repo pilot | ③ ⑥ | madmuzz05 (champion) | 8 Jan 2027 | file di-merge ke `main` |
| 2 | 30 | 10 tiket pertama dikerjakan agent + review checklist | ④ ⑥ · 📊 | madmuzz05 + reviewer squad pilot | 8 Jan 2027 | 10 PR, accept/rework tercatat |
| 3 | 30 | Inventaris secret + izin minimum + tanggal kedaluwarsa (lengkapi kolom *cek catatan akun*, ganti `SLACK_APP_TOKEN` `xoxe.` → `xapp-`; **rotasi `GITHUB_DISPATCH_TOKEN` sebelum kedaluwarsa 7 Jan 2027**, bila pipeline masih dipakai) | 🛡️ | madmuzz05 | 6 Jan 2027 | `inventaris-secret.md` tanpa ❌ / kolom kosong |
| 3b | 30 | Branch protection `main` (1 approval) + aturan "temuan AI review berat menahan merge" | ⑤ ⑥ · 🛡️ | madmuzz05 + pemilik repo | 8 Jan 2027 | audit #18 ✅ · baris *Temuan AI review berat* di kebijakan ✅ |
| 4 | 60 | Agent di CI untuk label `siap-agent` (+ validasi tiket, batas run/jam); bot triage pindah dari laptop ke server | ④ ⑧ · 🛡️ | madmuzz05 + tim platform | 7 Feb 2027 | 1 PR otomatis/minggu · bot hidup 24 jam (tidak ada label `dilewati` karena bot mati) |
| 5 | 60 | Model per tugas lewat gateway kantor (PINTER) + key per tugas + budget/rate limit | 💰 | madmuzz05 + admin PINTER | 7 Feb 2027 | matriks v2 (triage diuji dengan `uji-model-triage.sh`) + alert budget aktif |
| 6 | 60 | `metrik.mjs` + `hitung-biaya.mjs` tiap minggu (+ 2 cara hemat dari `model-biaya.md` diuji) | 📊 💰 | madmuzz05 | 7 Feb 2027 | dashboard v2 rutin · token AI review keluar turun tanpa temuan bug hilang |
| 7 | 90 | Tinjau tangga otonomi: tahap mana naik/turun (③ dan ⑧ ke 3 bila ≥ 9/10 kriteria tidak diubah) | semua | champion | 9 Mar 2027 | keputusan tertulis + bukti |
| 8 | 90 | Gelombang 2 squad mulai | rollout | champion + atasan squad | 9 Mar 2027 | squad di level 2 |
