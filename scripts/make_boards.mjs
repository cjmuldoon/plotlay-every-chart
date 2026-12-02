// The board and the dashboard of the every-chart showcase, laid out and exported by Plotlay's connector (take_snapshot,
// make_board, edit_board, make_cockpit, export_board) from two published example projects.
//   RESVG_WASM=... node scripts/make_boards.mjs <plotlay repo>
import fs from 'node:fs';
import path from 'node:path';
import { setup, BUILD } from './lib.mjs';

const REPO = path.resolve(process.argv[2] || '.');
const S = await setup(REPO);
const OUT = path.join(BUILD, 'boards');
fs.mkdirSync(OUT, { recursive: true });
const png = async (pid, board, f) => {
    await S.call(pid, 'export_board', { board, format: 'png' });
    const out = S.published.pop();
    fs.writeFileSync(path.join(OUT, f), out.bytes);
};

// a board: New York's street trees on one landscape A4 page, three snapshots, three numbers, the sources
{
    const p = S.loadTemplate('nyc-street-trees'), pid = p.id;
    const snaps = [];
    for (const [c, t] of [['ch_mw7f29cas2ie7', 'Street trees per km², 2015'], ['ch_mw7f29ca1gdyg', 'Street trees per km², 1995'], ['ch_mw7f29carn2qe', 'Trees by borough']]) snaps.push((await S.call(pid, 'take_snapshot', { chart: c, title: t, live: true })).snapshot);
    const b = await S.call(pid, 'make_board', { name: 'New York’s street trees', template: 'empty', preset: 'a4l' });
    await S.call(pid, 'edit_board', { board: b.id, add_blocks: [
        { type: 'text', style: 'title', text: 'New York’s street trees, 1995 to 2015', col: 1, span: 12, top: 40, height: 56 },
        { type: 'text', style: 'body', text: 'Three censuses by NYC Parks counted every street tree by its position. Twenty years on, every borough has more of them.', col: 1, span: 12, top: 96, height: 32 },
        { type: 'snapshot', snapshot: 'Street trees per km², 2015', col: 1, span: 7, top: 136, height: 340, fit: 'contain' },
        { type: 'text', style: 'number', text: '645,444\nstreet trees in neighbourhoods in 2015', col: 8, span: 5, top: 136, height: 104 },
        { type: 'text', style: 'number', text: '+180,328\nsince the 1995 census', col: 8, span: 5, top: 248, height: 104 },
        { type: 'text', style: 'number', text: '+61,317\nin Brooklyn, the most of any borough', col: 8, span: 5, top: 360, height: 104 },
        { type: 'snapshot', snapshot: 'Street trees per km², 1995', col: 1, span: 6, top: 488, height: 248, fit: 'contain' },
        { type: 'snapshot', snapshot: 'Trees by borough', col: 7, span: 6, top: 488, height: 248, fit: 'contain' },
        { type: 'sources', col: 1, span: 12, top: 744, height: 32 },
    ] });
    await png(pid, b.id, 'board.png');
    console.log('board ok', snaps.length);
}

// a dashboard: the City of Melbourne's road repairs, scored, as a cockpit
{
    const p = S.loadTemplate('melbourne-road-repairs'), pid = p.id;
    const b = await S.call(pid, 'make_cockpit', { layer: 'dl_mwua8utvfq7pq', name: 'Melbourne road repairs', top: 8 });
    const id = b.board?.id || b.id;
    await png(pid, id, 'dashboard.png');
    console.log('dashboard ok');
}
