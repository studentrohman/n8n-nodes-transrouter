'use strict';
class TransRouterApi {
	constructor() {
		this.name = 'transRouterApi';
		this.displayName = 'trans.router API';
		this.documentationUrl = 'https://model.transdisiplin.org/docs';
		this.properties = [
			{
				displayName: 'API Key',
				name: 'apiKey',
				type: 'string',
				typeOptions: { password: true },
				default: '',
				required: true,
				description: 'Buat di dasbor trans.router (diawali sk-td-)',
			},
			{
				displayName: 'Base URL',
				name: 'baseUrl',
				type: 'string',
				default: 'https://model.transdisiplin.org/v1',
				description: 'Alamat API, diakhiri /v1',
			},
		];
		this.authenticate = {
			type: 'generic',
			properties: { headers: { Authorization: '=Bearer {{$credentials.apiKey}}' } },
		};
		this.test = {
			request: { baseURL: '={{$credentials.baseUrl}}', url: '/models' },
		};
	}
}
module.exports = { TransRouterApi };
