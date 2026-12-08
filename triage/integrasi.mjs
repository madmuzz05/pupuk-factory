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
export function susunDeskripsi(hasil, teksAsli, konteks = {}) {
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
export async function buatTiket(hasil, teksAsli, konteks = {}, env = process.env) {
  const labelIds = [];
  const label = hasil.jenis === "bug" ? env.LINEAR_LABEL_BUG : env.LINEAR_LABEL_FEATURE;
  if (label) labelIds.push(label);
  if (hasil.siap_agent && env.LINEAR_LABEL_SIAP_AGENT) labelIds.push(env.LINEAR_LABEL_SIAP_AGENT);

  const description = susunDeskripsi(hasil, teksAsli, konteks);

  const data = await linear(
    `mutation($input: IssueCreateInput!) {
       issueCreate(input: $input) { success issue { identifier url title assignee { name } } }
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
