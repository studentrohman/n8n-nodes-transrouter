'use strict';

const base = (creds) => String(creds.baseUrl || 'https://model.transdisiplin.org/v1').replace(/\/+$/, '');

class TransRouter {
	constructor() {
		this.description = {
			displayName: 'trans.router',
			name: 'transRouter',
			icon: 'file:transrouter.png',
			group: ['transform'],
			version: 1,
			subtitle: '={{$parameter["operation"]}}',
			description: 'Panggil model AI lewat trans.router (kompatibel OpenAI)',
			defaults: { name: 'trans.router' },
			usableAsTool: true,
			inputs: ['main'],
			outputs: ['main'],
			credentials: [{ name: 'transRouterApi', required: true }],
			properties: [
				{
					displayName: 'Operasi',
					name: 'operation',
					type: 'options',
					noDataExpression: true,
					default: 'chat',
					options: [
						{ name: 'Chat', value: 'chat', action: 'Kirim pesan ke model', description: 'Chat completion (tanpa streaming)' },
						{ name: 'Analisis Gambar', value: 'analyzeImage', action: 'Analisis gambar', description: 'Ambil gambar (URL atau file biner) dan tanyakan sesuatu tentangnya, seperti OpenAI Analyze Image' },
						{ name: 'Daftar Model', value: 'models', action: 'Daftar model yang tersedia', description: 'Model yang boleh dipakai API key ini' },
					],
				},
				{
					displayName: 'Model',
					name: 'model',
					type: 'options',
					typeOptions: { loadOptionsMethod: 'getModels' },
					default: '',
					required: true,
					displayOptions: { show: { operation: ['chat', 'analyzeImage'] } },
					description: 'Pilih dari daftar, atau isi ID lewat expression. Untuk gambar pilih model yang mendukung vision (model lokal teks-saja akan menolak).',
				},
				{
					displayName: 'System Prompt',
					name: 'system',
					type: 'string',
					typeOptions: { rows: 3 },
					default: '',
					displayOptions: { show: { operation: ['chat'] } },
				},
				{
					displayName: 'Pesan',
					name: 'prompt',
					type: 'string',
					typeOptions: { rows: 4 },
					default: '',
					required: true,
					displayOptions: { show: { operation: ['chat'] } },
				},
				{
					displayName: 'Teks Input',
					name: 'imageText',
					type: 'string',
					typeOptions: { rows: 3 },
					default: "What's in this image?",
					displayOptions: { show: { operation: ['analyzeImage'] } },
					description: 'Pertanyaan atau instruksi tentang gambar',
				},
				{
					displayName: 'Tipe Input',
					name: 'inputType',
					type: 'options',
					default: 'url',
					displayOptions: { show: { operation: ['analyzeImage'] } },
					options: [
						{ name: 'URL Gambar', value: 'url' },
						{ name: 'File Biner (Base64)', value: 'base64' },
					],
				},
				{
					displayName: 'URL Gambar',
					name: 'imageUrls',
					type: 'string',
					default: '',
					placeholder: 'https://contoh.com/foto.jpg',
					displayOptions: { show: { operation: ['analyzeImage'], inputType: ['url'] } },
					description: 'Satu atau beberapa URL dipisah koma. URL harus bisa dibuka publik oleh penyedia model.',
				},
				{
					displayName: 'Nama Properti Biner',
					name: 'binaryPropertyName',
					type: 'string',
					default: 'data',
					displayOptions: { show: { operation: ['analyzeImage'], inputType: ['base64'] } },
					description: 'Properti biner berisi gambar. Beberapa nama dipisah koma. Total maksimal sekitar 3 MB.',
				},
				{
					displayName: 'Opsi',
					name: 'imageOptions',
					type: 'collection',
					placeholder: 'Tambah opsi',
					default: {},
					displayOptions: { show: { operation: ['analyzeImage'] } },
					options: [
						{ displayName: 'Thinking Effort', name: 'reasoningEffort', type: 'options', default: '', description: 'Seberapa dalam model berpikir (reasoning_effort). Kosong = bawaan model. Pilih None/Minimal agar cepat dan hemat; High untuk soal sulit. Tidak semua model mendukung; model yang menolak akan mengembalikan galat.', options: [{ name: 'Bawaan Model', value: '' }, { name: 'None (Tanpa Berpikir)', value: 'none' }, { name: 'Minimal', value: 'minimal' }, { name: 'Low', value: 'low' }, { name: 'Med (Medium)', value: 'medium' }, { name: 'High', value: 'high' }, { name: 'X-High', value: 'xhigh' }, { name: 'Max', value: 'max' }] },
						{ displayName: 'Detail', name: 'detail', type: 'options', default: 'auto', options: [{ name: 'Auto', value: 'auto' }, { name: 'Rendah (hemat)', value: 'low' }, { name: 'Tinggi', value: 'high' }] },
						{ displayName: 'Max Tokens', name: 'maxTokens', type: 'number', default: 300, description: 'Model reasoning butuh nilai besar (800+)' },
						{ displayName: 'Timeout (Detik)', name: 'timeout', type: 'number', default: 180 },
						{ displayName: 'Hasil Lengkap', name: 'raw', type: 'boolean', default: false, description: 'Whether to kembalikan respons mentah, bukan ringkasan text/usage' },
					],
				},
				{
					displayName: 'Opsi',
					name: 'options',
					type: 'collection',
					placeholder: 'Tambah opsi',
					default: {},
					displayOptions: { show: { operation: ['chat'] } },
					options: [
						{ displayName: 'Max Tokens', name: 'maxTokens', type: 'number', default: 1024, description: 'Model berpikir (reasoning) butuh nilai besar, mis. 800+' },
						{ displayName: 'Thinking Effort', name: 'reasoningEffort', type: 'options', default: '', description: 'Seberapa dalam model berpikir (reasoning_effort). Kosong = bawaan model. Pilih None/Minimal agar cepat dan hemat; High untuk soal sulit. Tidak semua model mendukung; model yang menolak akan mengembalikan galat.', options: [{ name: 'Bawaan Model', value: '' }, { name: 'None (Tanpa Berpikir)', value: 'none' }, { name: 'Minimal', value: 'minimal' }, { name: 'Low', value: 'low' }, { name: 'Med (Medium)', value: 'medium' }, { name: 'High', value: 'high' }, { name: 'X-High', value: 'xhigh' }, { name: 'Max', value: 'max' }] },
						{ displayName: 'Temperature', name: 'temperature', type: 'number', typeOptions: { minValue: 0, maxValue: 2, numberPrecision: 2 }, default: 0.7 },
						{ displayName: 'Timeout (Detik)', name: 'timeout', type: 'number', default: 180 },
						{ displayName: 'Hasil Lengkap', name: 'raw', type: 'boolean', default: false, description: 'Whether to kembalikan respons mentah, bukan ringkasan text/usage' },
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

	async execute() {
		const items = this.getInputData();
		const creds = await this.getCredentials('transRouterApi');
		const out = [];
		for (let i = 0; i < items.length; i++) {
			try {
				const op = this.getNodeParameter('operation', i);
				if (op === 'models') {
					const r = await this.helpers.httpRequestWithAuthentication.call(this, 'transRouterApi', { method: 'GET', url: `${base(creds)}/models`, json: true });
					for (const m of r.data || []) out.push({ json: m, pairedItem: { item: i } });
					continue;
				}
				if (op === 'analyzeImage') {
					const model = this.getNodeParameter('model', i);
					if (!model) throw new Error('Model belum dipilih');
					const text = this.getNodeParameter('imageText', i);
					const inputType = this.getNodeParameter('inputType', i);
					const io = this.getNodeParameter('imageOptions', i, {});
					const detail = io.detail || 'auto';
					const urls = [];
					if (inputType === 'url') {
						const raw = String(this.getNodeParameter('imageUrls', i, ''));
						for (const u of raw.split(',').map((s) => s.trim()).filter(Boolean)) {
							if (!/^https?:\/\//i.test(u)) throw new Error(`URL tidak valid: ${u.slice(0, 80)}`);
							urls.push(u);
						}
					} else {
						let total = 0;
						for (const name of String(this.getNodeParameter('binaryPropertyName', i, 'data')).split(',').map((s) => s.trim()).filter(Boolean)) {
							const meta = this.helpers.assertBinaryData(i, name);
							const mime = String(meta.mimeType || '');
							if (!mime.startsWith('image/')) throw new Error(`Properti biner "${name}" bukan gambar (${mime || 'tipe tidak diketahui'})`);
							const buf = await this.helpers.getBinaryDataBuffer(i, name);
							total += buf.length;
							if (total > 3 * 1024 * 1024) throw new Error('Total gambar melebihi 3 MB (batas permintaan router 4 MB). Perkecil atau kurangi jumlah gambar.');
							urls.push(`data:${mime};base64,${buf.toString('base64')}`);
						}
					}
					if (!urls.length) throw new Error('Tidak ada gambar untuk dianalisis');
					const content = [{ type: 'text', text }, ...urls.map((url) => ({ type: 'image_url', image_url: { url, detail } }))];
					const body = { model, messages: [{ role: 'user', content }], stream: false, max_tokens: io.maxTokens || 300 };
					if (io.reasoningEffort) body.reasoning_effort = io.reasoningEffort;
					const r = await this.helpers.httpRequestWithAuthentication.call(this, 'transRouterApi', {
						method: 'POST', url: `${base(creds)}/chat/completions`, body, json: true, timeout: (io.timeout || 180) * 1000,
					});
					if (io.raw) { out.push({ json: r, pairedItem: { item: i } }); continue; }
					const ch = (r.choices && r.choices[0]) || {};
					out.push({ json: { text: (ch.message && ch.message.content) || '', finish_reason: ch.finish_reason || null, model: r.model || model, images: urls.length, usage: r.usage || null }, pairedItem: { item: i } });
					continue;
				}
				const model = this.getNodeParameter('model', i);
				const prompt = this.getNodeParameter('prompt', i);
				const system = this.getNodeParameter('system', i, '');
				const o = this.getNodeParameter('options', i, {});
				if (!model) throw new Error('Model belum dipilih');
				const messages = [];
				if (system) messages.push({ role: 'system', content: system });
				messages.push({ role: 'user', content: prompt });
				const body = { model, messages, stream: false };
				if (o.maxTokens) body.max_tokens = o.maxTokens;
				if (o.temperature !== undefined) body.temperature = o.temperature;
				if (o.reasoningEffort) body.reasoning_effort = o.reasoningEffort;
				const r = await this.helpers.httpRequestWithAuthentication.call(this, 'transRouterApi', {
					method: 'POST', url: `${base(creds)}/chat/completions`, body, json: true, timeout: (o.timeout || 180) * 1000,
				});
				if (o.raw) { out.push({ json: r, pairedItem: { item: i } }); continue; }
				const ch = (r.choices && r.choices[0]) || {};
				out.push({
					json: {
						text: (ch.message && ch.message.content) || '',
						...(ch.message && ch.message.reasoning_content ? { reasoning: ch.message.reasoning_content } : {}),
						finish_reason: ch.finish_reason || null,
						model: r.model || model,
						usage: r.usage || null,
					},
					pairedItem: { item: i },
				});
			} catch (e) {
				if (this.continueOnFail()) { out.push({ json: { error: e.message }, pairedItem: { item: i } }); continue; }
				throw e;
			}
		}
		return [out];
	}
}
module.exports = { TransRouter };
