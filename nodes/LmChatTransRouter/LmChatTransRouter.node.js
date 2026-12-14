'use strict';
// Sub-node "Chat Model" untuk AI Agent / Basic LLM Chain / dll. Memakai @langchain/openai milik n8n (tidak dibundel di sini).
const path = require('path');
const { createRequire } = require('module');

function lcRequire(name) {
	try { return require(name); } catch (_) { /* lanjut: cari lewat instalasi n8n */ }
	const roots = [process.env.N8N_LANGCHAIN_ROOT, ...String(process.env.NODE_PATH || '').split(path.delimiter), '/usr/local/lib/node_modules', '/usr/lib/node_modules']
		.filter(Boolean).flatMap((r) => [r, path.join(r, 'n8n')]);
	for (const r of roots) {
		try {
			const pkg = require.resolve('@n8n/n8n-nodes-langchain/package.json', { paths: [r] });
			return createRequire(pkg)(name);
		} catch (_) { /* coba berikutnya */ }
	}
	throw new Error(`Modul ${name} tidak ditemukan. Set env N8N_LANGCHAIN_ROOT ke folder instalasi n8n.`);
}

const base = (c) => String(c.baseUrl || 'https://model.transdisiplin.org/v1').replace(/\/+$/, '');

class LmChatTransRouter {
	constructor() {
		this.description = {
			displayName: 'trans.router Chat Model',
			name: 'lmChatTransRouter',
			icon: 'file:transrouter.png',
			group: ['transform'],
			version: 1,
			description: 'Chat model dari trans.router untuk AI Agent dan chain',
			defaults: { name: 'trans.router Chat Model' },
			codex: {
				categories: ['AI'],
				subcategories: { AI: ['Language Models', 'Root Nodes'], 'Language Models': ['Chat Models (Recommended)'] },
				resources: { primaryDocumentation: [{ url: 'https://model.transdisiplin.org/docs' }] },
			},
			inputs: [],
			outputs: ['ai_languageModel'],
			outputNames: ['Model'],
			credentials: [{ name: 'transRouterApi', required: true }],
			properties: [
				{
					displayName: 'Model',
					name: 'model',
					type: 'options',
					typeOptions: { loadOptionsMethod: 'getModels' },
					default: '',
					required: true,
					description: 'Pilih dari daftar, atau isi ID lewat expression. Untuk Agent dengan tools, pilih model cloud yang mendukung tool calling.',
				},
				{
					displayName: 'Opsi',
					name: 'options',
					type: 'collection',
					placeholder: 'Tambah opsi',
					default: {},
					options: [
						{ displayName: 'Thinking Effort', name: 'reasoningEffort', type: 'options', default: '', description: 'Seberapa dalam model berpikir (reasoning_effort). Kosong = bawaan model. Pilih None/Minimal agar cepat dan hemat; High untuk soal sulit. Tidak semua model mendukung; model yang menolak akan mengembalikan galat.', options: [{ name: 'Bawaan Model', value: '' }, { name: 'None (Tanpa Berpikir)', value: 'none' }, { name: 'Minimal', value: 'minimal' }, { name: 'Low', value: 'low' }, { name: 'Med (Medium)', value: 'medium' }, { name: 'High', value: 'high' }, { name: 'X-High', value: 'xhigh' }, { name: 'Max', value: 'max' }] },
						{ displayName: 'Max Tokens', name: 'maxTokens', type: 'number', default: 1024, description: 'Model reasoning butuh nilai besar (800+)' },
						{ displayName: 'Max Retries', name: 'maxRetries', type: 'number', default: 2 },
						{ displayName: 'Temperature', name: 'temperature', type: 'number', typeOptions: { minValue: 0, maxValue: 2, numberPrecision: 2 }, default: 0.7 },
						{ displayName: 'Timeout (Ms)', name: 'timeout', type: 'number', default: 180000 },
						{ displayName: 'Top P', name: 'topP', type: 'number', typeOptions: { minValue: 0, maxValue: 1, numberPrecision: 2 }, default: 1 },
					],
				},
			],
		};
		this.methods = {
			loadOptions: {
				async getModels() {
					const creds = await this.getCredentials('transRouterApi');
					const r = await this.helpers.httpRequestWithAuthentication.call(this, 'transRouterApi', { method: 'GET', url: `${base(creds)}/models`, json: true });
					return ((r && r.data) || []).map((m) => ({ name: m.id, value: m.id })).sort((a, b) => a.name.localeCompare(b.name));
				},
			},
		};
	}

	async supplyData(itemIndex) {
		const creds = await this.getCredentials('transRouterApi');
		const model = this.getNodeParameter('model', itemIndex);
		if (!model) throw new Error('Model belum dipilih');
		const o = this.getNodeParameter('options', itemIndex, {});
		const { ChatOpenAI } = lcRequire('@langchain/openai');
		const callbacks = [];
		try {
			const { N8nLlmTracing } = lcRequire('@n8n/ai-utilities');
			callbacks.push(new N8nLlmTracing(this)); // log eksekusi + token di UI n8n
		} catch (_) { /* tanpa tracing tetap berfungsi */ }
		const fields = {
			apiKey: creds.apiKey,
			model,
			timeout: o.timeout || 180000,
			maxRetries: o.maxRetries === undefined ? 2 : o.maxRetries,
			configuration: { baseURL: base(creds) },
			callbacks,
			supportsStrictToolCalling: false,
		};
		if (o.maxTokens) fields.maxTokens = o.maxTokens;
		if (o.temperature !== undefined) fields.temperature = o.temperature;
		if (o.topP !== undefined && o.topP !== 1) fields.topP = o.topP;
		if (o.reasoningEffort) fields.modelKwargs = { reasoning_effort: o.reasoningEffort };   // dikirim apa adanya ke /chat/completions
		return { response: new ChatOpenAI(fields) };
	}
}
module.exports = { LmChatTransRouter };
