// The funnel (records from a chart onto a route) from the LA ship queue example, drawn by Plotlay's connector.
//   RESVG_WASM=... node scripts/make_extra.mjs <plotlay repo>
import fs from 'node:fs';
import path from 'node:path';
import { setup, BUILD } from './lib.mjs';
const REPO = path.resolve(process.argv[2] || '.');
const S = await setup(REPO);
const p = S.loadTemplate('la-ship-queue');
const ch = 'ch_mx1jrn9n0y3cc';
const w = await S.exportPng(p.id, ch, 2);
fs.writeFileSync(path.join(BUILD, 'charts/funnel_16x9.png'), w.bytes);
await S.call(p.id, 'edit_chart', { chart: ch, size: '1:1' });
const q = await S.exportPng(p.id, ch, 1.8);
fs.writeFileSync(path.join(BUILD, 'charts/funnel_1x1.png'), q.bytes);
console.log('funnel ok', S.projects.get(p.id).charts.find((c) => c.id === ch).title);
