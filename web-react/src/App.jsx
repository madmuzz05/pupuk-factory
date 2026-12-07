import { useEffect, useState } from "react";
import { KOMODITAS, TINGKAT_HARA, validasiForm } from "./lib/validasi.mjs";
import { bacaAngka } from "./lib/angka.mjs";

const API = import.meta.env.VITE_API_URL || "http://localhost:8080";
const FORM_KOSONG = { nama_petani: "", komoditas: "padi", luas_ha: "", hara_tanah: { n: "sedang", p: "sedang", k: "sedang" } };

export default function App() {
  const [form, setForm] = useState(FORM_KOSONG);
  const [pesan, setPesan] = useState("");
  const [daftar, setDaftar] = useState([]);

  async function muat() {
    try {
      const res = await fetch(`${API}/rekomendasi`);
      setDaftar(await res.json());
    } catch {
      setPesan("API tidak bisa dihubungi. Pastikan api-go berjalan.");
    }
  }

  useEffect(() => {
    muat();
  }, []);

  async function kirim(e) {
    e.preventDefault();
    const galat = validasiForm(form);
    if (galat) {
      setPesan(galat);
      return;
    }
    const res = await fetch(`${API}/rekomendasi`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, luas_ha: bacaAngka(form.luas_ha) }),
    });
    const data = await res.json();
    if (!res.ok) {
      setPesan(`Gagal: ${data.error}`);
      return;
    }
    const { urea, sp36, kcl } = data.karung;
    setPesan(`Rekomendasi #${data.id}: Urea ${urea} karung, SP-36 ${sp36} karung, KCl ${kcl} karung`);
    setForm(FORM_KOSONG);
    muat();
  }

  const ubah = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const ubahHara = (k) => (e) => setForm({ ...form, hara_tanah: { ...form.hara_tanah, [k]: e.target.value } });

  return (
    <main>
      <h1>Rekomendasi Dosis Pupuk</h1>
      <p style={{ color: "#a00" }}>Angka dosis FIKTIF untuk latihan, bukan rekomendasi agronomi resmi.</p>
      <form onSubmit={kirim} style={{ display: "grid", gap: 8 }}>
        <input placeholder="Nama petani" value={form.nama_petani} onChange={ubah("nama_petani")} />
        <select value={form.komoditas} onChange={ubah("komoditas")}>
          {KOMODITAS.map((k) => (
            <option key={k}>{k}</option>
          ))}
        </select>
        <input placeholder="Luas lahan (ha)" inputMode="decimal" value={form.luas_ha} onChange={ubah("luas_ha")} />
        {["n", "p", "k"].map((unsur) => (
          <label key={unsur}>
            Hara {unsur.toUpperCase()}{" "}
            <select value={form.hara_tanah[unsur]} onChange={ubahHara(unsur)}>
              {TINGKAT_HARA.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </label>
        ))}
        <button type="submit">Hitung rekomendasi</button>
      </form>
      {pesan && <p>{pesan}</p>}
      <h2>Riwayat</h2>
      <ul>
        {daftar.map((r) => (
          <li key={r.id}>
            #{r.id} {r.nama_petani || "(tanpa nama)"} · {r.komoditas} {r.luas_ha} ha · Urea {r.dosis.urea_kg} kg
          </li>
        ))}
      </ul>
    </main>
  );
}
