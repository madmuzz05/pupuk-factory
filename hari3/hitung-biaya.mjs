// Biaya AI per komponen, per PR, COST PER MERGED PR, dan proyeksi bulanan (draft).
// Pakai (dari root repo):
//   node hari3/hitung-biaya.mjs [hari3/biaya-run.csv] [hari3/harga.csv] [--pr-per-dev 8] [--kurs 16500]
//
// biaya-run.csv dibuat kumpul-biaya.mjs. harga.csv = harga per 1 juta token (USD) dari halaman harga penyedia.
// Rumus per panggilan: masuk × harga input + cache baca × harga cache + keluar (termasuk berpikir) × harga output.
// Biaya PR yang ditutup / run gagal TETAP dihitung → dibagi hanya ke PR yang di-merge (itulah harga rework).

import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

function bacaCsv(path) {
  const [header, ...rows] = readFileSync(path, "utf8").trim().split("\n");
  const kolom = header.split(",");
  return rows.filter((r) => r.trim()).map((r) => {
    const nilai = r.split(",");
    return Object.fromEntries(kolom.map((k, i) => [k, i === kolom.length - 1 ? nilai.slice(i).join(",") : nilai[i] ?? ""]));
  });
}

export function muatBiaya(fileBiaya = "hari3/biaya-run.csv", fileHarga = "hari3/harga.csv") {
  const harga = Object.fromEntries(bacaCsv(fileHarga).map((h) => [h.model, h]));
  const tanpaHarga = new Set();
  const tanpaToken = [];
  const runs = bacaCsv(fileBiaya).map((d) => {
    const h = harga[d.model];
    if (d.model && !h) tanpaHarga.add(d.model);
    if (!d.token_masuk) tanpaToken.push(d);
    const usd = h
      ? (Number(d.token_masuk || 0) * Number(h.input_per_1m_usd) +
          Number(d.cache_baca || 0) * Number(h.cache_baca_per_1m_usd || h.input_per_1m_usd) +
          Number(d.token_keluar || 0) * Number(h.output_per_1m_usd)) / 1e6
      : 0;
    return { ...d, usd };
  });

  const perKomponen = {};
  for (const r of runs.filter((r) => r.token_masuk)) {
    const k = (perKomponen[r.komponen] ||= { run: 0, masuk: 0, keluar: 0, berpikir: 0, cache: 0, usd: 0 });
    k.run++; k.masuk += +r.token_masuk || 0; k.keluar += +r.token_keluar || 0;
    k.berpikir += +r.token_berpikir || 0; k.cache += +r.cache_baca || 0; k.usd += r.usd;
  }

  const perPr = {};
  for (const r of runs.filter((r) => r.pr)) {
    const p = (perPr[r.pr] ||= { pr: r.pr, tiket: r.tiket, status: r.status_pr, usd: 0, komponen: new Set() });
    p.usd += r.usd; p.komponen.add(r.komponen);
  }
  // Hanya PR yang memakai agent CI dan tokennya tercatat → pasangan "biaya ↔ hasil" yang lengkap.
  const prLengkap = Object.values(perPr).filter((p) => runs.some((r) => r.pr === p.pr && r.komponen === "agent" && r.token_masuk));
  // Run agent gagal tanpa PR (baris manual, kolom pr kosong) = biaya rework → ikut dibagi ke PR merged.
  const gagalTanpaPr = runs.filter((r) => !r.pr && r.komponen === "agent").reduce((s, r) => s + r.usd, 0);
  const totalLengkap = prLengkap.reduce((s, p) => s + p.usd, 0) + gagalTanpaPr;
  const mergedLengkap = prLengkap.filter((p) => p.status === "merged").length;
  const triage = perKomponen.triage;
  const triagePerPesan = triage ? triage.usd / triage.run : 0;

  return { runs, perKomponen, perPr, prLengkap, gagalTanpaPr, totalLengkap, mergedLengkap, triagePerPesan, tanpaHarga, tanpaToken,
    costPerMergedPr: mergedLengkap ? totalLengkap / mergedLengkap + triagePerPesan : null };
}

function utama() {
  const arg = process.argv.slice(2);
  const opsi = (nama, bawaan) => { const i = arg.indexOf(nama); return i >= 0 ? Number(arg.splice(i, 2)[1]) : bawaan; };
  const prPerDev = opsi("--pr-per-dev", 8);
  const kurs = opsi("--kurs", 16500);
  const [fileBiaya, fileHarga] = arg;
  const b = muatBiaya(fileBiaya, fileHarga);
  const usd = (x) => `$${x.toFixed(4)}`;
  const rp = (x) => `Rp${Math.round(x * kurs).toLocaleString("id-ID")}`;

  console.log("=== Biaya per komponen (run yang tokennya tercatat) ===");
  console.log("komponen".padEnd(10), "run".padStart(4), "masuk".padStart(9), "cache".padStart(9), "keluar".padStart(8), "berpikir".padStart(9), "biaya".padStart(10));
  for (const [k, v] of Object.entries(b.perKomponen)) {
    console.log(k.padEnd(10), String(v.run).padStart(4), String(v.masuk).padStart(9), String(v.cache).padStart(9),
      String(v.keluar).padStart(8), `${v.berpikir} (${v.keluar ? Math.round((v.berpikir / v.keluar) * 100) : 0}%)`.padStart(9), usd(v.usd).padStart(10));
  }

  console.log("\n=== Biaya per PR (agent + AI review) ===");
  for (const p of Object.values(b.perPr)) {
    const agentTanpaToken = b.runs.some((r) => r.pr === p.pr && r.komponen === "agent" && !r.token_masuk);
    const lengkap = agentTanpaToken ? "  (token agent tidak tercatat)" : p.komponen.has("agent") ? "" : "  (PR tanpa agent)";
    console.log(`#${String(p.pr).padEnd(4)} ${p.tiket.padEnd(8)} ${p.status.padEnd(8)} ${usd(p.usd)}  [${[...p.komponen].join("+")}]${lengkap}`);
  }

  console.log("\n=== COST PER MERGED PR (hanya PR dengan token agent tercatat) ===");
  if (b.costPerMergedPr === null) {
    console.log("Belum bisa dihitung: belum ada PR agent ber-token yang di-merge (lihat H3-0.3 / H3S2-1).");
  } else {
    console.log(`PR lengkap: ${b.prLengkap.length} (merged ${b.mergedLengkap}) · run gagal tanpa PR ${usd(b.gagalTanpaPr)} · total ${usd(b.totalLengkap)} · + triage ${usd(b.triagePerPesan)}/pesan`);
    console.log(`COST PER MERGED PR ≈ ${usd(b.costPerMergedPr)} ≈ ${rp(b.costPerMergedPr)} (kurs asumsi ${kurs})`);
    console.log("\n=== Proyeksi bulanan (DRAFT, asumsi bisa diubah dengan --pr-per-dev) ===");
    for (const dev of [15, 80]) {
      const bulan = b.costPerMergedPr * prPerDev * dev;
      console.log(`${String(dev).padStart(2)} developer × ${prPerDev} PR agent/bulan → ${usd(bulan)} ≈ ${rp(bulan)} per bulan`);
    }
  }

  if (b.costPerMergedPr !== null) {
    // Tabel siap tempel: kolom sama dengan "Angka dari latihan" di hari3/model-biaya.md (rata-rata per run + porsi).
    const n = (x) => Math.round(x).toLocaleString("id-ID");
    const persen = (x) => `${Math.round(x * 100)}%`;
    const prSet = new Set(b.prLengkap.map((p) => p.pr));
    const perMerged = (komp) => b.runs.filter((r) => prSet.has(r.pr) && r.komponen === komp).reduce((s, r) => s + r.usd, 0) / b.mergedLengkap;
    const baris = [["triage", "triage", b.triagePerPesan, "/pesan"], ["agent", "agent", perMerged("agent") + b.gagalTanpaPr / b.mergedLengkap, ""], ["AI review", "ai-review", perMerged("ai-review"), ""]];
    console.log("\n=== Tabel siap tempel → hari3/model-biaya.md, bagian \"Angka dari latihan\" ===");
    console.log("| Komponen | Run | Token rata-rata | % berpikir | Biaya/run (USD) | Porsi dari biaya PR |");
    console.log("|---|---|---|---|---|---|");
    for (const [label, k, perPr, satuan] of baris) {
      const v = b.perKomponen[k];
      if (!v) { console.log(`| ${label} | 0 | – | – | – | – |`); continue; }
      const token = `masuk ${n(v.masuk / v.run)}${v.cache ? ` + cache ${n(v.cache / v.run)}` : ""}, keluar ${n(v.keluar / v.run)}`;
      console.log(`| ${label} | ${v.run} | ${token} | ${v.keluar ? persen(v.berpikir / v.keluar) : "–"} | ${usd(v.usd / v.run)}${satuan} | ${persen(perPr / b.costPerMergedPr)} |`);
    }
    console.log(`| **Cost per merged PR** | | | | **${usd(b.costPerMergedPr)} ≈ ${rp(b.costPerMergedPr)}** | 100% |`);
    console.log("(Token rata-rata dan Biaya/run = total ÷ run · Porsi = biaya komponen per PR merged ÷ cost per merged PR; AI review hanya yang di PR agent.)");
  }

  if (b.tanpaHarga.size) console.log(`\n⚠️ Harga belum diisi di harga.csv untuk: ${[...b.tanpaHarga].join(", ")} → biayanya dihitung 0.`);
  if (b.tanpaToken.length) console.log(`ℹ ${b.tanpaToken.length} run tanpa angka token (PR agent sebelum Hari 3) → tidak masuk cost per merged PR.`);
  console.log("Catatan: n kecil = contoh CARA menghitung, bukan perkiraan biaya Pupuk. Belum termasuk kredit agent IDE (Hari 1).");
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) utama();
