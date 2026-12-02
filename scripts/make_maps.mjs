// The map pictures of the every-chart showcase, each drawn by Plotlay's connector (export_chart, compare_map) from a
// published example project (templates/<slug>), so every one can be made again from the repo and is the engine's own
// output. Writes maps/<id>_16x9.png and maps/<id>_1x1.png.
//   RESVG_WASM=... node scripts/make_maps.mjs <plotlay repo> [only,ids]
import fs from 'node:fs';
import path from 'node:path';
import { setup, BUILD } from './lib.mjs';

const REPO = path.resolve(process.argv[2] || '.');
const ONLY = (process.argv[3] || '').split(',').filter(Boolean);
const OUT = path.join(BUILD, 'maps');
fs.mkdirSync(OUT, { recursive: true });
const S = await setup(REPO);
const DL = await import(path.join(REPO, 'supabase/functions/mcp/datalayers.ts'));
const dl = (pid, name, a) => DL.dataLayerCall(S.ctx, { id: 'me' }, name, { project: pid, ...a });

// each: the example project, what to set on it first (the connector's own tools), the chart (an existing one by id, or
// a spec for make_chart), and the square picture's own view where the wide one's would crop it
const MAPS = [
    { id: 'choropleth', slug: 'nyc-street-trees', prep: async (pid) => { for (const c of ['ch_mw7f29cas2ie7', 'ch_mw7f29cab9rpo']) await S.call(pid, 'edit_chart', { chart: c, map: { ...S.projects.get(pid).charts.find((x) => x.id === c).map, washed: true } }); }, wide: 'ch_mw7f29cas2ie7', square: 'ch_mw7f29cab9rpo' },
    { id: 'bivariate', slug: 'western-sydney-heat',
        prep: (pid) => dl(pid, 'style_data_layer', { layer: 'dl_mwgab94aalj9k', by: 'surface_temp_c', bivariate: { by: 'Residents.share_65_plus_pct', method: 'manual', breaks: [10.2, 15.3], palette: 'bi-redblue', label: 'Residents 65 and over (%)' } }),
        spec: { type: 'map', source: 'layer:dl_mwgab94aalj9k', title: 'Hot streets and older residents, Western Sydney', subtitle: 'Each SA1 by its summer surface temperature and its share of residents 65 and over: dark where both are high', credit: 'Heat: NSW DPHI, Greater Sydney Heat Vulnerability Index 2022. Residents: ABS Census 2021. CC BY 4.0. Made in Plotlay.', map: { legend: true, scale: true, outline: 'none', view: { center: [-33.83, 150.78], zoom: 10.1 } } },
        squareView: { center: [-33.86, 150.8], zoom: 9.8 }, sq: { title: 'Hot streets, older residents', subtitle: 'Western Sydney SA1s: dark where both are high' } },
    { id: 'hexagons', slug: 'australia-as-hexes',
        spec: { type: 'map', source: 'layer:dl_mwzhx2wxl14f9', legendTitle: 'People per km²', title: 'Australia in 3,761 hexagons', subtitle: 'People per km² in each hexagon, from the 2021 Census mesh blocks', credit: 'ABS Census 2021 and ASGS mesh blocks, CC BY 4.0. Made in Plotlay.', map: { legend: true, scale: true, outline: 'none', view: { center: [-27.5, 134], zoom: 4.1 } } },
        squareView: { center: [-27.5, 134], zoom: 3.75 }, sq: { subtitle: 'People per km², 2021 Census' } },
    { id: 'dots', slug: 'nyc-street-trees',
        spec: { type: 'map', source: 'layer:dl_mw7f1d4riw71u', time: '2015', title: 'New York’s street trees, a dot for every 500', subtitle: '645,444 trees in the 2015 Street Tree Census, dotted inside their neighbourhood', credit: 'NYC Parks, 2015 Street Tree Census, NYC Open Data. Made in Plotlay.', map: { legend: false, scale: true, washed: true, dots: { column: 'trees', per: 500, colour: '#7a2414' }, view: { center: [40.705, -73.96], zoom: 10.6 } } },
        squareView: { center: [40.7, -73.94], zoom: 10.2 }, sq: { title: 'A dot for every 500 trees', subtitle: 'New York, 2015 Street Tree Census' } },
    { id: 'symbols', slug: 'nsw-housing-targets',
        spec: { type: 'map', source: 'layer:dl_mwx856nn1jnp5', time: '2026-09', title: 'Where NSW approves its homes', subtitle: 'Homes approved July 2024 to September 2026, a circle for each council area sized by the homes, coloured by the pace of its target', credit: 'NSW Department of Planning, Housing and Infrastructure; ABS Building Approvals by LGA; CC BY 4.0. Made in Plotlay.', map: { legend: true, scale: true, symbols: { column: 'approved', max: 34 }, view: { center: [-33.86, 150.98], zoom: 9.6 } } },
        squareView: { center: [-33.82, 151.0], zoom: 9.3 }, sq: { title: 'Where NSW approves homes', subtitle: 'Circles sized by homes approved', map: { legend: false } } },
    { id: 'heat', slug: 'sa-road-crashes',
        prep: (pid) => dl(pid, 'style_data_layer', { layer: 'dl_mwgf3930ho0yh', heat: { radius: 900, ramp: 'inferno', opacity: 0.85 } }),
        spec: { type: 'map', source: 'layer:dl_mwgf3930ho0yh', title: 'Where people walking and cycling are hurt in Adelaide', subtitle: '2,133 crashes where someone walking or cycling was killed or seriously injured, 2012 to 2025, as a heat map', credit: 'Department for Infrastructure and Transport SA, Road Crash Data, CC BY 4.0. Made in Plotlay.', map: { legend: true, scale: true, view: { center: [-34.9, 138.42], zoom: 10.5 } } },
        squareView: { center: [-35.0, 138.62], zoom: 10.1 }, sq: { title: 'Adelaide’s walking and cycling crashes', subtitle: '2,133 serious crashes, 2012 to 2025', map: { legend: false } } },
    { id: 'catchments', slug: 'adelaide-15-minutes', wideOnly: false,
        spec: { type: 'map', source: 'layer:dl_mwgfjarpdtuku', title: 'Fifteen minutes on foot from Adelaide Railway Station', subtitle: 'How far six walkers get along the street network, from a brisk adult to a slow walker with a cane', credit: 'Streets © OpenStreetMap contributors (ODbL). Made in Plotlay.', map: { legend: true, scale: true } },
        sq: { title: 'Fifteen minutes on foot', subtitle: 'From Adelaide Railway Station, six walkers', map: { legend: false } } },
    { id: 'arcs', slug: 'flights-from-australia',
        spec: { type: 'map', source: 'layer:dl_mx5kjb1b7a35x', time: '2025', title: 'Every international route from Australia, 2025', subtitle: 'Each line a city pair, as wide as its passengers, both ways', credit: 'BITRE, International Airline Activity, city pairs, CC BY 3.0 AU. Made in Plotlay.', map: { legend: true, ends: true, view: { center: [-8, 112], zoom: 2.15 } } },
        squareView: { center: [-12, 135], zoom: 1.9 }, sq: { title: 'Every route from Australia', subtitle: 'Lines as wide as their passengers, 2025', map: { legend: false } } },
    { id: 'equal-earth', slug: 'flights-from-australia',
        spec: { type: 'map', source: 'layer:dl_mx5kjb1b7a35x', time: '2025', title: 'Australia’s flights on an equal-area world', subtitle: 'Equal Earth projection, the Pacific in the middle: every country at its true size', credit: 'BITRE, International Airline Activity, city pairs, CC BY 3.0 AU. Land: Natural Earth. Made in Plotlay.', map: { legend: true, ends: true, projection: { kind: 'equal-earth', lon: 150, lat: 0 } } },
        sq: { title: 'Flights on an equal-area world', subtitle: 'Equal Earth: every country at its true size', map: { legend: false } } },
    { id: 'globe', slug: 'flights-from-australia',
        spec: { type: 'map', source: 'layer:dl_mx5kjb1b7a35x', time: '2025', title: 'Australia’s routes, round the globe', subtitle: 'Each route along its great circle, the shortest way over the earth', credit: 'BITRE, International Airline Activity, city pairs, CC BY 3.0 AU. Land: Natural Earth. Made in Plotlay.', map: { legend: true, ends: true, projection: { kind: 'globe', lon: 135, lat: -5, zoom: 1 } } },
        sq: { title: 'Routes round the globe', subtitle: 'Great circles from Australia, 2025', map: { legend: false } } },
    { id: 'rankings', slug: 'flights-from-australia', wide: 'ch_mx5kjb2578357', sq: { title: 'Australia’s top routes, 2025', subtitle: '', map: { legend: false } } },
    { id: 'insets', slug: 'nsw-housing-targets',
        spec: { type: 'map', source: 'layer:dl_mwx856nn1jnp5', time: '2026-09', title: 'Approved so far against each target’s pace', subtitle: 'Homes approved July 2024 to September 2026, as a share of an even pace to the target, with Sydney’s small council areas closer', credit: 'NSW Department of Planning, Housing and Infrastructure; ABS Building Approvals by LGA; CC BY 4.0. Made in Plotlay.', legendTitle: 'Of the target’s pace (%)', map: { legend: true, scale: true, view: { center: [-33.6, 150.4], zoom: 7.6 }, insets: [{ view: { center: [-33.87, 151.12], zoom: 10.2 }, label: 'Inner Sydney' }] } },
        squareView: { center: [-33.4, 150.6], zoom: 7.3 }, sq: { title: 'NSW homes against target pace', subtitle: 'Inner Sydney in its own panel', map: { legend: false } } },
    { id: 'panels', slug: 'adelaide-hot-and-cold', wide: 'ch_mwopb4qnilil6', square: 'ch_mwopb4qnt348h' },
    { id: 'hand', slug: 'australia-as-hexes',
        spec: { type: 'map', source: 'layer:dl_mwzhx2wxl14f9', title: 'Australia in hexagons, drawn by hand', subtitle: 'The same 3,761 hexagons with the hand drawn look: pen lines, pencil fills, handwriting', credit: 'ABS Census 2021 and ASGS mesh blocks, CC BY 4.0. Made in Plotlay.', legendTitle: 'People per km²', map: { legend: true, scale: false, hand: true, outline: 'none', view: { center: [-28.6, 134], zoom: 4.0 } } },
        squareView: { center: [-28, 134], zoom: 3.75 }, sq: { title: 'Australia, drawn by hand', subtitle: 'People per km², pen and pencil', map: { legend: false } } },
];

const report = {};
for (const m of MAPS) {
    if (ONLY.length && !ONLY.includes(m.id)) continue;
    try {
        const p = S.loadTemplate(m.slug), pid = p.id;
        if (m.prep) await m.prep(pid);
        let wide = m.wide, square = m.square;
        if (!wide) {
            const r = await S.call(pid, 'make_chart', { ...m.spec, size: '16:9' });
            wide = r.chart?.id || r.id;
        }
        const pw = await S.exportPng(pid, wide, 2);
        fs.writeFileSync(path.join(OUT, `${m.id}_16x9.png`), pw.bytes);
        if (!square) {
            const map = { ...(S.projects.get(pid).charts.find((c) => c.id === wide).map || {}) };
            if (m.squareView) map.view = m.squareView;
            Object.assign(map, m.sq?.map || {});
            await S.call(pid, 'edit_chart', { chart: wide, size: '1:1', map, ...(m.sq?.title ? { title: m.sq.title } : {}), ...(m.sq?.subtitle != null ? { subtitle: m.sq.subtitle } : {}) });
            square = wide;
        }
        const ps = await S.exportPng(pid, square, 1.8);
        fs.writeFileSync(path.join(OUT, `${m.id}_1x1.png`), ps.bytes);
        report[m.id] = { slug: m.slug, chart: wide };
        console.log(m.id, 'ok');
    } catch (e) { console.log(m.id, 'FAILED', e.message); report[m.id] = { error: e.message }; }
}

// the map split in two: New York's street trees in 1995 and 2015
if (!ONLY.length || ONLY.includes('compare-map')) {
    try {
        const p = S.loadTemplate('nyc-street-trees'), pid = p.id;
        // (one picture: a compare is drawn at the map's own shape, so the square page shows the same one)
        const r = await S.call(pid, 'compare_map', { mode: 'side', view: { center: [40.7, -73.95], zoom: 10.1 }, sync: 'place', left: { layer: 'Neighbourhoods', date: '1995' }, right: { layer: 'Neighbourhoods', date: '2015' }, title: 'New York’s street trees per km², 1995 and 2015' });
        fs.writeFileSync(path.join(OUT, 'compare-map_16x9.png'), Buffer.from(r._image.data, 'base64'));
        console.log('compare-map ok');
    } catch (e) { console.log('compare-map FAILED', e.message); }
}
fs.writeFileSync(path.join(BUILD, 'data/maps-answer.json'), JSON.stringify(report, null, 1));
