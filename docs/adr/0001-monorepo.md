# ADR 0001: Memakai monorepo untuk Go dan React

- **Status:** Diterima
- **Tanggal:** 2026-11-26

## Konteks
Satu tiket (mis. validasi luas lahan) sering mengubah backend dan frontend sekaligus. Agent juga butuh melihat kedua sisi untuk menjaga konsistensi aturan.

## Keputusan
Semua bagian disimpan dalam satu repo dengan folder per bagian (`api-go/`, `web-react/`). Satu `AGENTS.md` di root berisi aturan bersama.

## Konsekuensi
- ✅ Satu tiket = satu PR, walaupun menyentuh beberapa bahasa.
- ✅ Satu set integrasi (Linear, Sentry, CI).
- ⚠️ CI harus memisahkan job per bagian agar cepat.
- ⚠️ Konteks lebih besar untuk agent, jadi butuh repo map (`docs/steering/structure.md`).

## Alternatif yang ditolak
- **Repo terpisah per bagian:** tiket lintas backend–frontend butuh beberapa PR yang harus dikoordinasikan.
