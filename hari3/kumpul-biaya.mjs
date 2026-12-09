// Mengumpulkan jejak token dari PR (agent + AI review) dan dari uji triage → satu baris per panggilan model.
// Pakai (dari root repo):
//   gh pr list --state all --limit 40 \
//     --json number,title,state,createdAt,mergedAt,headRefName,body,comments,commits > hari3/pr.json
//   node hari3/kumpul-biaya.mjs hari3/pr.json [hari3/token-triage.txt] [~/catatan_peserta/bot.log …] > hari3/biaya-run.csv
//
// Sumber angka:
//   agent     : baris "Agent: <model> · token masuk N, keluar M (berpikir K), cache baca C, langkah S"
//               di body PR (ditulis agent.yml sejak PR infrastruktur Hari 3). PR agent sebelumnya → token kosong.
//   ai-review : footer komentar 🤖 "Model: <model> · token masuk N, keluar M (berpikir K)" (sejak Hari 2).
//               Satu komentar = satu run (rerun ikut dihitung).
//   triage    : keluaran `npm run uji` (mode kering, token-triage.txt H3S1-2) + log bot (`npm start … | tee -a bot.log`):
//               blok "Klasifikasi: {… usage …}" (pesan Slack) dan baris polling "PPK-N: dilengkapi … · token masuk N, …".
// Arti kolom: token_masuk TANPA cache · token_keluar TERMASUK berpikir · cache_baca = masukan yang dibaca ulang dari cache.

import { readFileSync, existsSync } from "node:fs";

const [fileJson = "hari3/pr.json", ...fileLog] = process.argv.slice(2);
if (!fileLog.length) fileLog.push("hari3/token-triage.txt");
const prs = JSON.parse(readFileSync(fileJson, "utf8"));

const POLA_AGENT = /Agent: (\S+) · token masuk (\d+|\?), keluar (\d+|\?) \(berpikir (\d+|\?)\), cache baca (\d+|\?)/;
const POLA_REVIEW = /Model: (\S+) · token masuk (\d+|\?), keluar (\d+|\?) \(berpikir (\d+|\?)\)/;
const angka = (v) => (v === undefined || v === "?" ? "" : v);
const statusPr = { MERGED: "merged", CLOSED: "ditutup", OPEN: "terbuka" };
const tiketDari = (pr) => ((pr.headRefName || "").match(/^[A-Z]+-\d+/) || (pr.title || "").match(/^[A-Z]+-\d+/) || [""])[0];

const baris = [["pr", "tiket", "status_pr", "komponen", "model", "token_masuk", "token_keluar", "token_berpikir", "cache_baca", "catatan"]];

for (const pr of [...prs].sort((a, b) => a.number - b.number)) {
  const dasar = [pr.number, tiketDari(pr), statusPr[pr.state] || pr.state];
  const a = (pr.body || "").match(POLA_AGENT);
  if (a) baris.push([...dasar, "agent", a[1], angka(a[2]), angka(a[3]), angka(a[4]), angka(a[5]), ""]);
  else if ((pr.headRefName || "").endsWith("-agent")) baris.push([...dasar, "agent", "", "", "", "", "", "token agent tidak tercatat (PR sebelum Hari 3)"]);
  let ke = 0; // review ke-2 dst. = rerun atau commit baru (biaya nyata, tapi ditandai agar terbaca)
  for (const k of pr.comments || []) {
    const r = (k.body || "").match(POLA_REVIEW);
    if (r) { ke++; baris.push([...dasar, "ai-review", r[1], angka(r[2]), angka(r[3]), angka(r[4]), "", ke > 1 ? `review ke-${ke} (rerun/commit baru)` : ""]); }
  }
}

// Triage: tiap blok "Klasifikasi: { … usage: { prompt_tokens … } }" = satu panggilan model (uji / pesan Slack),
// tiap baris polling "PPK-N: dilengkapi … · token masuk N, keluar M (berpikir K)" = satu panggilan (tiket dari Sentry).
const envTriage = existsSync("triage/.env") ? readFileSync("triage/.env", "utf8") : "";
const modelTriage = (envTriage.match(/^MODEL_NAME=(\S+)/m) || [, "model-triage"])[1];
const POLA_POLLING = /([A-Z]+-\d+): dilengkapi \(.*?\) → [^·\n]*· token masuk (\d+|\?), keluar (\d+|\?) \(berpikir (\d+|\?)\)/g;
for (const f of fileLog.filter((f) => existsSync(f))) {
  const isi = readFileSync(f, "utf8");
  for (const blok of isi.split("Klasifikasi:").slice(1)) {
    const ambil = (nama) => (blok.match(new RegExp(`${nama}: (\\d+)`)) || [, ""])[1];
    if (!ambil("prompt_tokens")) continue; // jawaban aturan (tanpa model) → tidak ada biaya model
    const cache = Number(ambil("cached_tokens") || 0); // prompt_tokens gaya OpenAI sudah termasuk cache
    const tiket = (blok.match(/Tiket dibuat: ([A-Z]+-\d+)/) || [, ""])[1];
    const asal = /token-triage/.test(f) || blok.includes("mode kering") ? "mode kering (uji)" : tiket ? "bot: pesan Slack" : "bot: pesan Slack (tanpa tiket)";
    baris.push(["", tiket, "-", "triage", modelTriage, Number(ambil("prompt_tokens")) - cache, ambil("completion_tokens"), ambil("reasoning_tokens"), cache, asal]);
  }
  for (const m of isi.matchAll(POLA_POLLING)) {
    baris.push(["", m[1], "-", "triage", modelTriage, angka(m[2]), angka(m[3]), angka(m[4]), "", "bot: tiket Sentry (polling)"]);
  }
}

console.log(baris.map((b) => b.join(",")).join("\n"));
