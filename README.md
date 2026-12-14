# n8n-nodes-trans.router

[![npm](https://img.shields.io/npm/v/n8n-nodes-transrouter)](https://www.npmjs.com/package/n8n-nodes-transrouter)
[![license](https://img.shields.io/npm/l/n8n-nodes-transrouter)](LICENSE)

n8n community nodes for **[trans.router](https://model.transdisiplin.org)** — an OpenAI-compatible LLM router with prepaid Rupiah (IDR) billing.
Community node n8n untuk **trans.router**, router LLM kompatibel OpenAI dengan saldo prabayar Rupiah.

<!-- Tangkapan layar: simpan di docs/images/ lalu hapus tanda komentar baris di bawah (lihat docs/images/README.md)
![Node trans.router di n8n](docs/images/node-chat.png)
-->

## Isi paket / What's included

| Node | Fungsi / What it does |
| --- | --- |
| **trans.router** → *Chat* | Chat completion (non-streaming). Output: `text`, `finish_reason`, `model`, `usage` (incl. `cost_idr`). |
| **trans.router** → *Analisis Gambar / Analyze Image* | Like OpenAI *Analyze Image*: image URL(s) or binary (base64, ≤ ~3 MB) + a question. Use a vision-capable model. |
| **trans.router** → *Daftar Model / List Models* | Models your API key may use. |
| **trans.router Chat Model** | Sub-node for the **AI Agent** and chains (`ai_languageModel`), supports tool calling. |

The main node is also usable as an AI Agent tool.

## Instalasi / Install (self-hosted n8n)

1. **Settings → Community Nodes → Install**
2. Enter `n8n-nodes-transrouter`, tick the risk checkbox, **Install**.

<!-- ![Install community node](docs/images/install-community-node.png) -->

Not available on n8n Cloud (this is not a verified community node). On Docker/queue mode, make sure community packages are enabled and workers have the package too.

## Credential

1. Create an API key in your trans.router dashboard (`sk-td-…`).
2. In n8n: **Credentials → New → trans.router API**, paste the key.
3. **Base URL** defaults to `https://model.transdisiplin.org/v1` (change it only for your own instance). *Test* calls `GET /models`.

<!-- ![Credential](docs/images/credential.png) -->

## Contoh pemakaian / Usage

### Chat
Node **trans.router** → Operation *Chat* → choose a **Model** (list loads from your key) → fill *Prompt* (and optional *System*).
Reasoning models spend tokens on thinking: raise *Max Tokens* (e.g. 800+) or the answer can be empty.

### Analisis Gambar / Analyze Image
- **Input Type = URL**: one or more public image URLs, comma-separated. The provider must be able to fetch the URL.
- **Input Type = Binary (Base64)**: name of the binary property (default `data`), e.g. after *HTTP Request* → *Response Format: File*. Total size ≤ ~3 MB, `image/*` only.
- Options: *Detail* (auto/low/high), *Max Tokens* (default 300), *Timeout*, *Return raw response*.

Example flow: `HTTP Request (download photo, Response = File)` → `trans.router (Analyze Image)` → `AI Agent`.

<!-- ![Analyze Image](docs/images/node-analyze-image.png) -->

### AI Agent
1. Add an **AI Agent** node (**version 3.1 or newer**; v1.x only accepts a fixed list of chat models).
2. Connect **trans.router Chat Model** to its *Chat Model* input and pick a model.
3. Add tools/memory as usual.

<!-- ![AI Agent](docs/images/agent-chat-model.png) -->

## Catatan / Notes

- **Thinking Effort** (option in Chat, Analyze Image and Chat Model): sends `reasoning_effort` (`none`, `minimal`, `low`, `medium` / `med`, `high`, `xhigh` / `x-high`, `max`). Empty = model default. `none` is fastest/cheapest. Supported levels per model are listed by `GET /v1/models` (`reasoning_effort.supported`); unsupported values return a clear HTTP 400. Chat also returns `reasoning` when the model exposes its thinking.
- **Tools with some models:** if a provider rejects tool calls unless reasoning is off (e.g. `reasoning_effort`), set *"Reasoning saat tools"* for that model in the trans.router admin panel.
- The Chat Model sub-node reuses `@langchain/openai` shipped with n8n (not bundled). If n8n is installed in a non-standard location, set env `N8N_LANGCHAIN_ROOT` to the folder that contains `n8n` (e.g. `/usr/local/lib/node_modules`). Tested on n8n 2.47.x.
- Not supported yet: streaming, embeddings, `/v1/responses`.
- Each request is billed to your prepaid balance; use a dedicated key for tests.

## Troubleshooting

| Gejala / Symptom | Penyebab / Fix |
| --- | --- |
| `401` | API key salah atau dicabut / wrong or revoked key |
| `402` | Saldo habis / balance exhausted |
| `429` | Rate limit; coba lagi / retry later |
| Empty answer | Naikkan *Max Tokens* untuk model reasoning |
| Model not in Agent list (v1.x) | Upgrade the Agent node to v3.1+ |
| Chat Model: cannot load `@langchain/openai` | Set `N8N_LANGCHAIN_ROOT` |

## Development

```bash
node scripts/check-publish.js   # sanity check before publishing
npm pack --dry-run              # inspect package contents
```
Publishing: `npm publish --access public`, or create a GitHub Release (`.github/workflows/publish.yml`, needs secret `NPM_TOKEN`).

## License

MIT
