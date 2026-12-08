import { test } from "node:test";
import assert from "node:assert/strict";
import { jenisPengirim, teksDariPesan, rapikanMrkdwn } from "./pesan-slack.mjs";

const ENV = { SENTRY_SLACK_BOT_ID: "BSENTRY01" };

test("pesan manusia biasa diproses", () => {
  assert.equal(jenisPengirim({ user: "U1", text: "luas lahan error" }, ENV), "manusia");
});

test("edit pesan, balasan thread, dan bot lain diabaikan", () => {
  assert.equal(jenisPengirim({ subtype: "message_changed" }, ENV), "abaikan");
  assert.equal(jenisPengirim({ user: "U1", text: "x", thread_ts: "1.0" }, ENV), "abaikan");
  assert.equal(jenisPengirim({ bot_id: "BLAIN", text: "x" }, ENV), "abaikan");
});

test("pesan dari app Sentry yang diizinkan dikenali", () => {
  assert.equal(jenisPengirim({ bot_id: "BSENTRY01", blocks: [] }, ENV), "sentry");
  assert.equal(jenisPengirim({ subtype: "bot_message", bot_id: "BSENTRY01" }, ENV), "sentry");
});

test("tanpa allowlist, semua pesan bot diabaikan (perilaku lama)", () => {
  assert.equal(jenisPengirim({ bot_id: "BSENTRY01" }, {}), "abaikan");
});

test("teks kartu Sentry diambil dari blocks, tombol dilewati", () => {
  const pesan = {
    text: "",
    blocks: [
      { type: "section", text: { type: "mrkdwn", text: "<https://sentry.io/issues/1|*errors.errorString>" } },
      { type: "section", text: { type: "mrkdwn", text: "panic: runtime error: index out of range [98] with length 1" } },
      { type: "context", elements: [{ type: "mrkdwn", text: "main in (*Store).Get" }] },
      { type: "actions", elements: [{ type: "button", text: { type: "plain_text", text: "Resolve" }, value: "resolved" }] },
      { type: "context", elements: [{ type: "mrkdwn", text: "Project: latihan-api-go   Short ID: LATIHAN-API-GO-1" }] },
    ],
  };
  const teks = teksDariPesan(pesan);
  assert.match(teks, /index out of range/);
  assert.match(teks, /\(\*Store\)\.Get/);
  assert.match(teks, /LATIHAN-API-GO-1/);
  assert.doesNotMatch(teks, /Resolve/);
  assert.match(teks, /\*errors\.errorString \(https:\/\/sentry\.io\/issues\/1\)/);
});

test("teks lama dari attachments juga terbaca", () => {
  const teks = teksDariPesan({ attachments: [{ title: "Judul", text: "Isi", fields: [{ title: "environment", value: "training" }] }] });
  assert.equal(teks, "Judul\nIsi\nenvironment\ntraining");
});

test("link Slack dirapikan", () => {
  assert.equal(rapikanMrkdwn("<https://a.b|Tiket>"), "Tiket (https://a.b)");
  assert.equal(rapikanMrkdwn("<https://a.b>"), "https://a.b");
});

test("allowlist boleh berisi beberapa ID dipisah koma (spasi diabaikan)", () => {
  const env = { SENTRY_SLACK_BOT_ID: "BSATU, BSENTRY01" };
  assert.equal(jenisPengirim({ bot_id: "BSENTRY01" }, env), "sentry");
  assert.equal(jenisPengirim({ bot_id: "BLAIN" }, env), "abaikan");
});

test("pesan tanpa teks/blocks/attachments → teks kosong", () => {
  assert.equal(teksDariPesan({}), "");
  assert.equal(teksDariPesan({ text: "   ", blocks: [] }), "");
});

test("teks dipotong sesuai batas", () => {
  const teks = teksDariPesan({ text: "x".repeat(5000) });
  assert.equal(teks.length, 4000);
  assert.equal(teksDariPesan({ text: "abcdef" }, 3), "abc");
});
