// Panggilan ke Linear (membuat tiket) dan GitHub (memicu workflow agent).

const LINEAR_URL = "https://api.linear.app/graphql";

async function linear(query, variables, env = process.env) {
  const res = await fetch(LINEAR_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: env.LINEAR_API_KEY },
    body: JSON.stringify({ query, variables }),
  });
  const data = await res.json();
  if (data.errors) throw new Error(`Linear: ${JSON.stringify(data.errors)}`);
  return data.data;
}

export async function infoLinear(env = process.env) {
  return linear(
    `{ teams { nodes { id key name } }
       issueLabels(first: 100) { nodes { id name team { key } } }
       users { nodes { id name email active } } }`,
    {},
    env,
  );
}

// Area → ID user Linear dari .env. Model hanya menyarankan area; siapa orangnya = aturan tetap di sini.
const ENV_ASSIGNEE = {
  "api-go": "ASSIGNEE_API_GO",
  "web-react": "ASSIGNEE_WEB_REACT",
};

export function pilihAssignee(area, env = process.env) {
  return env[ENV_ASSIGNEE[area]] || env.ASSIGNEE_DEFAULT || undefined;
}

// Isi deskripsi tiket Linear (terpisah agar bisa dites tanpa memanggil API).
// konteks.sumber "sentry-linear" = tiket yang dibuat Sentry lalu dilengkapi bot: kriteria di atas,
// teksAsli = Markdown "## Laporan Sentry" (sentry.mjs susunLaporanSentry), tanpa kutipan "> ".
export function susunDeskripsi(hasil, teksAsli, konteks = {}) {
  if (konteks.sumber === "sentry-linear") {
    return [
      "## Kriteria penerimaan",
      ...hasil.kriteria.map((k) => `- [ ] ${k}`),
      "",
      `_Area: ${hasil.area}. Dilengkapi oleh triage agent (${hasil.sumber}) dari laporan Sentry. Periksa sebelum dikerjakan._`,
      "",
      "## Laporan Sentry",
      teksAsli,
    ].join("\n");
  }
  const judulLaporan = konteks.sumber === "sentry" ? "## Alert Sentry (diterima lewat Slack)" : "## Laporan asli (Slack)";
  return [
    judulLaporan,
    `> ${teksAsli.replace(/\n/g, "\n> ")}`,
    "",
    ...(konteks.pelapor ? [`Pelapor: ${konteks.pelapor}`, ""] : []),
    "## Kriteria penerimaan",
    ...hasil.kriteria.map((k) => `- [ ] ${k}`),
    "",
    `_Area: ${hasil.area}. Dibuat oleh triage agent (${hasil.sumber}). Periksa sebelum dikerjakan._`,
  ].join("\n");
}

// konteks: { sumber: "slack" | "sentry", pelapor: "…" }
// konteks.akanDipicu = true → label agent-berjalan dipasang sejak tiket dibuat, supaya polling
// tidak memicu agent kedua kali untuk tiket yang langsung dipicu jalur Slack.
export async function buatTiket(hasil, teksAsli, konteks = {}, env = process.env) {
  const labelIds = [];
  const label = hasil.jenis === "bug" ? env.LINEAR_LABEL_BUG : env.LINEAR_LABEL_FEATURE;
  if (label) labelIds.push(label);
  if (hasil.siap_agent && env.LINEAR_LABEL_SIAP_AGENT) labelIds.push(env.LINEAR_LABEL_SIAP_AGENT);
  if (env.LINEAR_LABEL_DIPROSES) labelIds.push(env.LINEAR_LABEL_DIPROSES);
  if (konteks.akanDipicu && env.LINEAR_LABEL_AGENT_BERJALAN) labelIds.push(env.LINEAR_LABEL_AGENT_BERJALAN);

  const description = susunDeskripsi(hasil, teksAsli, konteks);

  const data = await linear(
    `mutation($input: IssueCreateInput!) {
       issueCreate(input: $input) { success issue { id identifier url title assignee { name } } }
     }`,
    {
      input: {
        teamId: env.LINEAR_TEAM_ID,
        title: hasil.judul,
        description,
        priority: hasil.prioritas,
        labelIds,
        assigneeId: pilihAssignee(hasil.area, env),
      },
    },
    env,
  );
  return { ...data.issueCreate.issue, description };
}

// Memicu .github/workflows/agent.yml lewat repository_dispatch.
export async function picuAgent(tiket, env = process.env) {
  const res = await fetch(`https://api.github.com/repos/${env.GITHUB_REPO}/dispatches`, {
    method: "POST",
    headers: {
      Accept: "application/vnd.github+json",
      Authorization: `Bearer ${env.GITHUB_DISPATCH_TOKEN}`,
    },
    body: JSON.stringify({
      event_type: "siap-agent",
      client_payload: { ticket: tiket.identifier, title: tiket.title, description: tiket.description },
    }),
  });
  if (res.status !== 204) throw new Error(`GitHub dispatch ${res.status}: ${await res.text()}`);
}

// --- Polling Linear (skema A+): tiket dibuat Sentry → bot melengkapi → agent ---
// Status disimpan sebagai label di Linear (bukan di laptop), jadi bot boleh mati/restart:
//   diproses-bot  = sudah diklasifikasi bot · siap-agent = boleh dikerjakan agent (bot atau manusia)
//   agent-berjalan = agent sudah dipicu, jangan dipicu lagi

const FIELD_TIKET = `id identifier title description url updatedAt
  labels { nodes { id name } }
  botActor { type subType name }
  attachments { nodes { url sourceType } }`;

export function punyaLabel(tiket, idLabel) {
  return Boolean(idLabel) && (tiket.labels?.nodes ?? []).some((l) => l.id === idLabel);
}

// Tiket yang lahir dari aksi alert Sentry: pembuatnya integrasi Sentry, atau ada lampiran Sentry.
export function lampiranSentry(tiket) {
  return (tiket.attachments?.nodes ?? []).find((a) => a.sourceType === "sentry") ?? null;
}

export function dariSentry(tiket) {
  return tiket.botActor?.subType === "sentry" || Boolean(lampiranSentry(tiket));
}

export function pilihTiketBaruSentry(tiket, env = process.env) {
  return tiket.filter((t) => dariSentry(t) && !punyaLabel(t, env.LINEAR_LABEL_DIPROSES));
}

export function pilihTiketSiapAgent(tiket, env = process.env) {
  return tiket.filter((t) => punyaLabel(t, env.LINEAR_LABEL_SIAP_AGENT) && !punyaLabel(t, env.LINEAR_LABEL_AGENT_BERJALAN));
}

// Tiket siap-agent yang tidak tersentuh sejak sebelum bot menyala = label lama (mis. tiket uji
// yang terlupa) → jangan langsung dikerjakan agent. Memasang ulang label membuat tiket "baru" lagi.
export function pisahkanTiketLama(tiket, sejak) {
  const baru = [];
  const lama = [];
  for (const t of tiket) (sejak && t.updatedAt && new Date(t.updatedAt) < sejak ? lama : baru).push(t);
  return { baru, lama };
}

// Label + komentar saat melengkapi tiket Sentry (fungsi murni, dites).
// adaLaporan false = stack trace tidak terambil → jangan serahkan ke agent.
export function rencanaLengkapi(hasil, env = process.env, { adaLaporan = true } = {}) {
  const labelIds = [env.LINEAR_LABEL_DIPROSES];
  if (hasil.jenis === "bukan_laporan") {
    return {
      labelIds: labelIds.filter(Boolean),
      siap: false,
      ubahDeskripsi: false,
      komentar: "Triage agent: alert ini dinilai bukan error aplikasi. Tiket tidak dilengkapi; tutup bila memang bukan bug.",
    };
  }
  labelIds.push(hasil.jenis === "bug" ? env.LINEAR_LABEL_BUG : env.LINEAR_LABEL_FEATURE);
  const butuhManusia = env.SENTRY_BUTUH_MANUSIA === "true";
  const siap = hasil.siap_agent && adaLaporan && !butuhManusia;
  if (siap) labelIds.push(env.LINEAR_LABEL_SIAP_AGENT);
  let komentar = null;
  if (!siap) {
    komentar = butuhManusia && hasil.siap_agent && adaLaporan
      ? "Triage agent: kriteria di deskripsi adalah USULAN. Periksa (perilaku yang benar?), perbaiki bila perlu, lalu pasang label siap-agent."
      : "Triage agent: kriteria belum cukup untuk agent. Lengkapi kriteria penerimaan lalu pasang label siap-agent.";
  }
  return { labelIds: labelIds.filter(Boolean), siap, ubahDeskripsi: true, komentar };
}

export async function cariTiketBaruSentry(env = process.env, jam = 24) {
  const sejak = new Date(Date.now() - jam * 3600_000).toISOString();
  const data = await linear(
    `query($team: ID) {
       issues(first: 50, filter: {
         team: { id: { eq: $team } },
         createdAt: { gt: "${sejak}" },
         state: { type: { nin: ["completed", "canceled"] } } }) {
         nodes { ${FIELD_TIKET} } } }`,
    { team: env.LINEAR_TEAM_ID },
    env,
  );
  return pilihTiketBaruSentry(data.issues.nodes, env).slice(0, 10);
}

export async function cariTiketSiapAgent(env = process.env) {
  const data = await linear(
    `query($team: ID, $label: ID) {
       issues(first: 20, filter: {
         team: { id: { eq: $team } },
         labels: { some: { id: { eq: $label } } },
         state: { type: { nin: ["completed", "canceled"] } } }) {
         nodes { ${FIELD_TIKET} } } }`,
    { team: env.LINEAR_TEAM_ID, label: env.LINEAR_LABEL_SIAP_AGENT },
    env,
  );
  return pilihTiketSiapAgent(data.issues.nodes, env).slice(0, 5);
}

// addedLabelIds/removedLabelIds, bukan labelIds: labelIds mengganti SEMUA label tiket.
export async function ubahTiket(idTiket, input, env = process.env) {
  const data = await linear(
    `mutation($id: String!, $input: IssueUpdateInput!) { issueUpdate(id: $id, input: $input) { success } }`,
    { id: idTiket, input },
    env,
  );
  return data.issueUpdate.success;
}

export async function beriKomentar(idTiket, body, env = process.env) {
  await linear(
    `mutation($input: CommentCreateInput!) { commentCreate(input: $input) { success } }`,
    { input: { issueId: idTiket, body } },
    env,
  );
}

export async function lengkapiTiket(tiket, hasil, laporanMd, env = process.env, opsi = {}) {
  const rencana = rencanaLengkapi(hasil, env, opsi);
  const input = { addedLabelIds: rencana.labelIds };
  if (rencana.ubahDeskripsi) {
    input.description = susunDeskripsi(hasil, laporanMd, { sumber: "sentry-linear" });
    input.priority = hasil.prioritas;
  }
  await ubahTiket(tiket.id, input, env);
  // Komentar = petunjuk untuk manusia. Gagal (mis. key tanpa izin "Create comments") tidak membatalkan
  // tiket yang sudah dilengkapi: label + deskripsi tetap ada, peringatan dicetak di log.
  let komentarGagal = null;
  if (rencana.komentar) {
    try { await beriKomentar(tiket.id, rencana.komentar, env); } catch (e) { komentarGagal = String(e.message || e).slice(0, 120); }
  }
  return { ...rencana, description: input.description, komentarGagal };
}

export async function tandaiAgentBerjalan(tiket, env = process.env, pasang = true) {
  const kunci = pasang ? "addedLabelIds" : "removedLabelIds";
  return ubahTiket(tiket.id, { [kunci]: [env.LINEAR_LABEL_AGENT_BERJALAN] }, env);
}
