import { test } from "node:test";
import assert from "node:assert/strict";
import { intervalPolling, BatasPerJam, buatBatasDispatch, teksUntukModel, teksToken } from "./polling.mjs";
import { dariSentry, pilihTiketBaruSentry, pilihTiketSiapAgent, pisahkanTiketLama, rencanaLengkapi, susunDeskripsi } from "./integrasi.mjs";
import { PENANDA_SENTRY } from "./pesan-slack.mjs";

const ENV = {
  LINEAR_LABEL_BUG: "bug",
  LINEAR_LABEL_FEATURE: "fitur",
  LINEAR_LABEL_SIAP_AGENT: "siap",
  LINEAR_LABEL_DIPROSES: "diproses",
  LINEAR_LABEL_AGENT_BERJALAN: "berjalan",
};
const label = (...id) => ({ nodes: id.map((i) => ({ id: i })) });
const TIKET_SENTRY = {
  identifier: "PPK-11",
  botActor: { type: "integration", subType: "sentry" },
  attachments: { nodes: [{ url: "https://sentry.io/organizations/o/issues/1/", sourceType: "sentry" }] },
  labels: label(),
};
const HASIL = { jenis: "bug", prioritas: 2, kriteria: ["a", "b"], area: "api-go", siap_agent: true, sumber: "llm" };

test("polling mati bila POLLING_LINEAR_DETIK kosong atau 0; minimal 30 detik", () => {
  assert.equal(intervalPolling({}), 0);
  assert.equal(intervalPolling({ POLLING_LINEAR_DETIK: "" }), 0);
  assert.equal(intervalPolling({ POLLING_LINEAR_DETIK: "0" }), 0);
  assert.equal(intervalPolling({ POLLING_LINEAR_DETIK: "90" }), 90_000);
  assert.equal(intervalPolling({ POLLING_LINEAR_DETIK: "5" }), 30_000);
});

test("tiket Sentry dikenali dari botActor atau lampiran", () => {
  assert.ok(dariSentry(TIKET_SENTRY));
  assert.ok(dariSentry({ attachments: TIKET_SENTRY.attachments }));
  assert.ok(!dariSentry({ botActor: null, attachments: { nodes: [{ sourceType: "github" }] } }));
});

test("tiket Sentry yang sudah diproses tidak dipilih lagi", () => {
  const sudah = { ...TIKET_SENTRY, identifier: "PPK-12", labels: label("diproses") };
  const slack = { identifier: "PPK-13", botActor: null, attachments: { nodes: [] }, labels: label() };
  assert.deepEqual(pilihTiketBaruSentry([TIKET_SENTRY, sudah, slack], ENV).map((t) => t.identifier), ["PPK-11"]);
});

test("tiket siap-agent yang agent-nya sudah berjalan tidak dipicu lagi", () => {
  const tiket = [
    { identifier: "A", labels: label("siap") },
    { identifier: "B", labels: label("siap", "berjalan") },
    { identifier: "C", labels: label("bug") },
  ];
  assert.deepEqual(pilihTiketSiapAgent(tiket, ENV).map((t) => t.identifier), ["A"]);
});

test("lengkapi: lolos aturan → diproses + Bug + siap-agent, tanpa komentar", () => {
  const r = rencanaLengkapi(HASIL, ENV);
  assert.deepEqual(r.labelIds, ["diproses", "bug", "siap"]);
  assert.equal(r.siap, true);
  assert.equal(r.komentar, null);
});

test("lengkapi: kriteria kurang → tanpa siap-agent + komentar minta dilengkapi", () => {
  const r = rencanaLengkapi({ ...HASIL, siap_agent: false }, ENV);
  assert.deepEqual(r.labelIds, ["diproses", "bug"]);
  assert.match(r.komentar, /kriteria belum cukup/);
});

test("lengkapi: SENTRY_BUTUH_MANUSIA=true → kriteria hanya usulan", () => {
  const r = rencanaLengkapi(HASIL, { ...ENV, SENTRY_BUTUH_MANUSIA: "true" });
  assert.equal(r.siap, false);
  assert.ok(!r.labelIds.includes("siap"));
  assert.match(r.komentar, /USULAN/);
});

test("lengkapi: stack trace tidak terambil → tidak diserahkan ke agent", () => {
  assert.equal(rencanaLengkapi(HASIL, ENV, { adaLaporan: false }).siap, false);
});

test("lengkapi: bukan_laporan → hanya label diproses, deskripsi tidak diubah", () => {
  const r = rencanaLengkapi({ ...HASIL, jenis: "bukan_laporan", kriteria: [], siap_agent: false }, ENV);
  assert.deepEqual(r.labelIds, ["diproses"]);
  assert.equal(r.ubahDeskripsi, false);
});

test("deskripsi sentry-linear: kriteria di atas, laporan Sentry di bawah, tanpa kutipan", () => {
  const laporan = "- Error: `panic`\n- Stack in-app (dalam → luar):\n  - `api-go/handler.go:137` in `f`";
  const d = susunDeskripsi(HASIL, laporan, { sumber: "sentry-linear" });
  assert.ok(d.indexOf("## Kriteria penerimaan") < d.indexOf("## Laporan Sentry"));
  assert.ok(d.includes("- [ ] a\n- [ ] b"));
  assert.ok(d.endsWith(laporan));
  assert.ok(!d.includes("> "));
});

test("batas dispatch per jam: habis setelah N, pulih setelah 1 jam", () => {
  const b = new BatasPerJam(2);
  b.catat(0);
  b.catat(1000);
  assert.equal(b.sisa(2000), 0);
  assert.equal(b.sisa(3600_001), 1);
  assert.equal(buatBatasDispatch({}).batas, 3);
  assert.equal(buatBatasDispatch({ BATAS_DISPATCH_PER_JAM: "0" }).batas, 0);
});

test("teks model untuk tiket Sentry diawali penanda Sentry", () => {
  assert.ok(teksUntukModel({ title: "panic" }, "- Error").startsWith(PENANDA_SENTRY));
});

test("tiket siap-agent yang tidak tersentuh sejak sebelum bot menyala = lama, tidak dipicu", () => {
  const mulai = new Date("2026-12-01T01:00:00Z");
  const { baru, lama } = pisahkanTiketLama([
    { identifier: "PPK-7", updatedAt: "2026-11-29T10:00:00Z" },
    { identifier: "PPK-12", updatedAt: "2026-12-01T01:36:00Z" },
    { identifier: "TANPA-WAKTU" },
  ], mulai);
  assert.deepEqual(lama.map((t) => t.identifier), ["PPK-7"]);
  assert.deepEqual(baru.map((t) => t.identifier), ["PPK-12", "TANPA-WAKTU"]);
  assert.equal(pisahkanTiketLama([{ identifier: "X", updatedAt: "2020-01-01T00:00:00Z" }], null).baru.length, 1);
});

test("teksToken: angka dari usage model (format sama dengan footer AI review)", () => {
  assert.equal(teksToken({ prompt_tokens: 1250, completion_tokens: 980, completion_tokens_details: { reasoning_tokens: 890 } }),
    " · token masuk 1250, keluar 980 (berpikir 890)");
  assert.equal(teksToken({ prompt_tokens: 10, completion_tokens: 5 }), " · token masuk 10, keluar 5 (berpikir ?)");
  assert.equal(teksToken(undefined), "");
});
