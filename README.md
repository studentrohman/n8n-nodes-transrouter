# n8n-nodes-transrouter

n8n community nodes for **[trans.router](https://model.transdisiplin.org)** — an OpenAI-compatible LLM router with prepaid Rupiah (IDR) billing.
Community node n8n untuk **trans.router**, router LLM kompatibel OpenAI dengan saldo prabayar Rupiah.

## Nodes

| Node | Fungsi / What it does |
| --- | --- |
| **trans.router** → *Chat* | Chat completion (non-streaming). Output: `text`, `finish_reason`, `model`, `usage` (incl. `cost_idr`). |
| **trans.router** → *Analisis Gambar / Analyze Image* | Like OpenAI *Analyze Image*: image URL(s) or binary (base64, ≤ ~3 MB) + question. Choose a vision-capable model. |
| **trans.router** → *Daftar Model / List Models* | Models your API key may use. |
| **trans.router Chat Model** | Sub-node for the **AI Agent** and chains (`ai_languageModel`). Supports tool calling. |

Also usable as an AI-Agent tool (`usableAsTool`).

## Credentials

Create an API key in your trans.router dashboard (`sk-td-…`).
Base URL: `https://model.transdisiplin.org/v1` (change it if you run your own instance). The credential *Test* button calls `GET /models`.

## Install (self-hosted n8n)

*Settings → Community Nodes → Install →* `n8n-nodes-transrouter`

Not available on n8n Cloud (the package is not a verified community node).

## Notes / Catatan

- **Reasoning models** spend tokens on thinking. Set *Max Tokens* high enough (e.g. 800+), otherwise the answer may be empty.
- **Tools with some models:** if a provider rejects tool calls unless reasoning is off (e.g. `reasoning_effort`), configure *"Reasoning saat tools"* for that model in the trans.router admin panel.
- **Chat Model sub-node** reuses `@langchain/openai` that ships with n8n (it is not bundled). If n8n is installed in a non-standard location, set the env var `N8N_LANGCHAIN_ROOT` to the folder that contains `n8n` (e.g. `/usr/local/lib/node_modules`).
- **AI Agent v1.x** only accepts a fixed list of chat models; use Agent **v3.1** (or newer) with this node.
- Streaming, embeddings and `/v1/responses` are not supported yet.

## Development

```bash
node scripts/check-publish.js   # sanity check before publishing
```

Publishing: `npm publish --provenance --access public` (or create a GitHub Release; see `.github/workflows/publish.yml`).

## License

MIT
