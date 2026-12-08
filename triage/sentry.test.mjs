import { test } from "node:test";
import assert from "node:assert/strict";
import { uraiUrlSentry, pathRepo, ringkasEventSentry, cariEndpoint, susunLaporanSentry, ambilLaporanSentry, bacaEndpointDariKode } from "./sentry.mjs";

// Bentuk JSON dari uji A+ 1-4d (PUPUK-API-GO-6), dipangkas.
const ISSUE = {
  shortId: "PUPUK-API-GO-6",
  permalink: "https://contoh.sentry.io/issues/100000001/",
  level: "error",
  count: "1",
  userCount: 0,
  firstSeen: "2026-12-01T00:16:35.654723Z",
  title: "*errors.errorString: panic: runtime error: index out of range [-1]",
};
const frame = (file, line, fn, inApp) => ({ filename: file, lineNo: line, function: fn, inApp });
const EVENT = {
  title: ISSUE.title,
  tags: [
    { key: "environment", value: "training" },
    { key: "release", value: "1a46e0d" },
    { key: "runtime", value: "go go1.27.4" },
    { key: "server_name", value: "laptop-rahasia" },
  ],
  entries: [{
    type: "exception",
    data: { values: [{
      type: "*errors.errorString",
      value: "panic: runtime error: index out of range [-1]",
      stacktrace: { frames: [
        frame("/usr/local/go/src/net/http/server.go", 2362, "HandlerFunc.ServeHTTP", false),
        frame("/home/budi/pupuk-factory/api-go/handler.go", 292, "withCORS.func1", true),
        frame("/home/budi/pupuk-factory/api-go/handler.go", 282, "withRecover.func1", true),
        frame("/home/budi/pupuk-factory/api-go/handler.go", 137, "NewRouter.func4", true),
      ] },
    }] },
  }],
};

test("URL lampiran Sentry diurai jadi org, issue, event", () => {
  assert.deepEqual(
    uraiUrlSentry("https://sentry.io/organizations/contoh-org/issues/100000001/events/0123456789abcdef0123456789abcdef/"),
    { org: "contoh-org", issueId: "100000001", eventId: "0123456789abcdef0123456789abcdef" },
  );
  assert.equal(uraiUrlSentry("https://sentry.io/organizations/x/issues/5/").eventId, "latest");
  assert.equal(uraiUrlSentry("https://github.com/x/y/pull/1"), null);
});

test("path absolut di server dipotong jadi path repo", () => {
  assert.equal(pathRepo("/home/budi/pupuk-factory/api-go/handler.go"), "api-go/handler.go");
  assert.equal(pathRepo("/app/src/lain/x.go"), "lain/x.go");
});

test("ringkasan event: frame in-app saja, dalam lebih dulu, tanpa server_name", () => {
  const r = ringkasEventSentry(ISSUE, EVENT);
  assert.equal(r.shortId, "PUPUK-API-GO-6");
  assert.equal(r.count, 1);
  assert.equal(r.release, "1a46e0d");
  assert.equal(r.environment, "training");
  assert.deepEqual(r.frames.map((f) => `${f.file}:${f.line}`), [
    "api-go/handler.go:137", "api-go/handler.go:282", "api-go/handler.go:292",
  ]);
  assert.ok(!JSON.stringify(r).includes("laptop-rahasia"));
  assert.ok(!JSON.stringify(r).includes("/home/budi"));
});

test("endpoint dicari ke atas dari baris error", () => {
  const kode = [
    '\tmux.HandleFunc("GET /rekomendasi", func(w http.ResponseWriter, r *http.Request) {',
    "\t})",
    '\tmux.HandleFunc("GET /rekomendasi/terbaru", func(w http.ResponseWriter, r *http.Request) {',
    "\t\tsemua := store.All()",
    "\t\twriteJSON(w, http.StatusOK, semua[len(semua)-1])",
  ].join("\n");
  assert.equal(cariEndpoint(kode, 5), "GET /rekomendasi/terbaru");
  assert.equal(cariEndpoint(kode, 2), "GET /rekomendasi");
  assert.equal(cariEndpoint("tanpa handler", 1), null);
});

test("laporan Sentry lengkap memuat issue, error, endpoint, stack", () => {
  const r = { ...ringkasEventSentry(ISSUE, EVENT), endpoint: { nilai: "GET /rekomendasi/terbaru", sumber: "release 1a46e0d" } };
  const md = susunLaporanSentry(r);
  assert.match(md, /\[PUPUK-API-GO-6\]\(https:\/\/contoh\.sentry\.io/);
  assert.match(md, /1 event · 0 user · pertama 2026-12-01 00:16 UTC/);
  assert.match(md, /Endpoint \(dibaca dari kode release 1a46e0d\): `GET \/rekomendasi\/terbaru`/);
  assert.match(md, /`api-go\/handler\.go:137` in `NewRouter\.func4`/);
});

test("tanpa laporan: judul + tautan saja, dengan catatan", () => {
  const md = susunLaporanSentry(null, { judul: "panic x", url: "https://sentry.io/organizations/o/issues/1/" });
  assert.match(md, /panic x/);
  assert.match(md, /Stack trace tidak diambil/);
});

test("tanpa SENTRY_TOKEN tidak memanggil API", async () => {
  assert.equal(await ambilLaporanSentry("https://sentry.io/organizations/o/issues/1/", {}), null);
});

test("endpoint dicari di frame berikutnya bila frame terdalam bukan handler (mis. store.go)", async () => {
  const kode = {
    "api-go/store.go": "func (s *Store) Get(id int) Rekomendasi {\n\treturn s.data[id-1]\n}\n",
    "api-go/handler.go": 'mux.HandleFunc("GET /rekomendasi/{id}", func(w http.ResponseWriter, r *http.Request) {\n\tid, _ := strconv.Atoi(r.PathValue("id"))\n\twriteJSON(w, http.StatusOK, store.Get(id))\n})\n',
  };
  const laporan = {
    release: "abc123",
    frames: [
      { file: "api-go/store.go", line: 2, fn: "(*Store).Get" },
      { file: "api-go/handler.go", line: 3, fn: "NewRouter.func4" },
    ],
  };
  const env = { GITHUB_REPO: "o/r", GITHUB_DISPATCH_TOKEN: "x" };
  const hasil = await bacaEndpointDariKode(laporan, env, async (file) => kode[file] ?? null);
  assert.deepEqual(hasil, { nilai: "GET /rekomendasi/{id}", sumber: "release abc123" });
});
