import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { appareil } from '../src/installation.ts';

test('reconnaît les téléphones et tablettes, iPad compris', () => {
  const mac =
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 Version/26.0 Safari/605.1.15';
  assert.equal(appareil({ userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X)' }), 'ios');
  assert.equal(appareil({ userAgent: mac, maxTouchPoints: 5 }), 'ios');
  assert.equal(appareil({ userAgent: mac, maxTouchPoints: 0 }), null);
  assert.equal(appareil({ userAgent: 'Mozilla/5.0 (Linux; Android 16; Pixel 9)' }), 'android');
  assert.equal(appareil({ userAgent: 'Mozilla/5.0 (Windows NT 10.0)', maxTouchPoints: 10 }), null);
});
test('le manifeste contient ce qu’il faut pour installer, et ses icônes ont la bonne taille', () => {
  const m: { display: string; icons: { src: string; sizes: string; purpose?: string }[] } = JSON.parse(
    readFileSync('public/manifest.webmanifest', 'utf8'),
  );
  assert.equal(m.display, 'standalone');
  for (const t of ['192x192', '512x512'])
    assert.ok(
      m.icons.some((i) => i.sizes === t && !i.purpose),
      t,
    );
  assert.ok(m.icons.some((i) => i.purpose === 'maskable'));
  for (const i of m.icons) {
    const f = 'public' + i.src;
    assert.ok(existsSync(f), f);
    const png = readFileSync(f);
    assert.equal(`${png.readUInt32BE(16)}x${png.readUInt32BE(20)}`, i.sizes, f);
  }
});
