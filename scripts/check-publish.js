'use strict';
// Mencegah publish dengan placeholder yang belum diganti.
const pkg = require('../package.json');
const bad = [];
if (JSON.stringify(pkg).includes('GANTI-USERNAME')) bad.push('package.json masih berisi GANTI-USERNAME (repository/bugs). Ganti dengan akun/organisasi GitHub Anda.');
for (const f of [...pkg.n8n.nodes, ...pkg.n8n.credentials]) {
	try { require.resolve('../' + f); } catch (e) { bad.push('File tidak ada: ' + f); }
}
if (bad.length) { console.error('\nPublish dibatalkan:\n- ' + bad.join('\n- ') + '\n'); process.exit(1); }
console.log('Pemeriksaan sebelum publish: OK');
