/* Uso: node tests/player-celular.test.cjs */
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
const le = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
assert.match(le('app.js'), /setVideoMin\(mobile\(\) \|\| vmin\)/);
assert.match(le('index.html'), /id="vfull">Tela cheia</);
assert.match(le('styles.css'), /\.vfloat:not\(\.min\):not\(\.hidden\)\{[^}]*bottom:var\(--tbh\)/);
assert.match(le('styles.css'), /\.vfloat:not\(\.min\) \.vhead span\{flex:1 0 100%/);
console.log('player-celular ok');
