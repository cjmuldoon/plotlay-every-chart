// Every chart type in the every-chart showcase, made through Plotlay's connector (add_table, make_chart, export_chart,
// take_snapshot, make_board, make_cockpit, export_board) against an in-memory project, so each picture is exactly what
// an agent or the app's Analysis page makes from the same table.
//   RESVG_WASM=<index_bg.wasm> node scripts/make_charts.mjs <plotlay repo> [<template out dir>] [only,these]
// Writes charts/<id>_16x9.png and _1x1.png, charts/<id>.alt.txt and, with an out dir, the example project there in the
// templates/ format (project.json and its blobs).
import fs from 'node:fs';
import path from 'node:path';
import { setup, BUILD } from './lib.mjs';

const REPO = path.resolve(process.argv[2]), OUT = process.argv[3] && process.argv[3] !== '-' ? path.resolve(process.argv[3]) : null;
const ONLY = process.argv[4] ? new Set(process.argv[4].split(',')) : null;
const S = await setup(REPO);
const { newProject } = await import(path.join(REPO, 'src/core/agent.js'));
const N = JSON.parse(fs.readFileSync(path.join(BUILD, 'data/numbers.json'), 'utf8'));
const CHARTS = path.join(BUILD, 'charts'); fs.mkdirSync(CHARTS, { recursive: true });
const csv = (name) => fs.readFileSync(path.join(BUILD, 'data', `${name}.csv`), 'utf8');
const n0 = (v) => Math.round(v).toLocaleString('en-AU');
const mil = (v) => `${(v / 1e6).toFixed(1)} million`;

// the tables, each with its credit (the source as the chart says it under the picture)
const TABLES = {
    nyc_noise_types: ['New York noise reports by type, 2025', 'NYC Open Data, 311 Service Requests (no restrictions on use)'],
    nyc_noise_week: ['New York noise reports by hour of the week, 2025', 'NYC Open Data, 311 Service Requests (no restrictions on use)'],
    nyc_noise_districts: ['New York noise reports by community district, 2025', 'NYC Open Data, 311 Service Requests and Community Districts (no restrictions on use)'],
    flights_years: ['International passengers by year', 'BITRE, International Airline Activity, city pairs, CC BY 3.0 AU'],
    flights_ranks: ['Top overseas cities by year', 'BITRE, International Airline Activity, city pairs, CC BY 3.0 AU'],
    flights_sankey: ['Passengers by Australian city and region, 12 months to August 2026', 'BITRE, International Airline Activity, city pairs, CC BY 3.0 AU'],
    adelaide_range: ['Adelaide places, coldest night and hottest day', 'SILO, Queensland Government, from Bureau of Meteorology records, CC BY 4.0'],
    nsw_targets: ['NSW councils with the largest housing targets', 'NSW Department of Planning, Housing and Infrastructure; ABS Building Approvals; CC BY 4.0'],
    nsw_pace: ['NSW homes approved against the target pace', 'NSW Department of Planning, Housing and Infrastructure; ABS Building Approvals; CC BY 4.0'],
    sa_crashes_years: ['SA serious and fatal crashes by year', 'Department for Infrastructure and Transport SA, Road Crash Data, CC BY 4.0'],
    sa_crashes_matrix: ['SA serious and fatal crashes by day and time', 'Department for Infrastructure and Transport SA, Road Crash Data, CC BY 4.0'],
    vic_evs_quarters: ['Victorian EVs by quarter', 'Department of Transport and Planning Victoria, Whole Fleet Vehicle Registration Snapshot, CC BY 4.0'],
    vic_evs_top: ['Victorian postcodes with the most EVs', 'Department of Transport and Planning Victoria, Whole Fleet Vehicle Registration Snapshot, CC BY 4.0'],
    last_bus: ['Residents with a bus still to come, weekdays', 'GTFS from DIT SA, Transport Victoria, Transport for NSW and Translink; ABS Census 2021; CC BY 4.0'],
    nt_crocs: ['Saltwater crocodiles caught in the NT', 'Parks and Wildlife Commission of the NT, Crocodile Capture Zones and Daily Count, CC BY 4.0'],
    wsyd_heat: ['Western Sydney SA1s, heat and canopy', 'NSW DPHI, Greater Sydney Heat Vulnerability Index 2022; ABS Census 2021; CC BY 4.0'],
    fountains: ['Streets near a drinking fountain, by district', 'City of Melbourne, City of Sydney, Barcelona (CC BY 4.0); NYC Parks; DataSF (PDDL); Eau de Paris (ODbL); OpenStreetMap (ODbL)'],
    la_ships: ['Ships waiting off Los Angeles and Long Beach, September 2021', 'AIS: USCG, BOEM, NOAA (MarineCadastre.gov), US public domain'],
    street_bearings: ['Streets by bearing within 5 km of eight city centres', '© OpenStreetMap contributors (ODbL)'],
    adelaide_rents: ['Adelaide median weekly rent', 'SA Housing Trust, Private Rent Report, Data.SA, CC BY 4.0'],
    melbourne_cbd: ['Melbourne CBD floor space by use', 'City of Melbourne, Census of Land Use and Employment (CLUE), CC BY 4.0'],
    nyc_tree_species: ['New York street tree species shares', 'NYC Parks, Street Tree Census 1995, 2005, 2015, NYC Open Data'],
    nyc_trees_2015: ['New York street trees by neighbourhood, 2015', 'NYC Parks, 2015 Street Tree Census, NYC Open Data'],
    nyc_trees_change: ['New York street trees, 1995 to 2015', 'NYC Parks, Street Tree Census 1995 and 2015, NYC Open Data'],
    adelaide_heights: ['Adelaide building heights by source', '© OpenStreetMap contributors (ODbL); City of Adelaide 3D Model, Data.SA (CC BY)'],
    plotlay_imports: ['Plotlay imports, 2 Dec 2026', 'The Plotlay app repository, 2 December 2026 (module names and imports only)'],
    paris_magenta: ['Bikes past boulevard de Magenta each day', 'Ville de Paris, comptage vélo, ODbL'],
};
const credit = (t) => `Source: ${TABLES[t][1]}. Made in Plotlay.`;
const [noiseDay, noiseHour] = N.noise_peak;
const hourText = (h) => (h === 0 ? 'midnight' : h === 12 ? 'noon' : h < 12 ? `${h} am` : `${h - 12} pm`);
const ships = N.ships, crocs = N.crocs, rents = N.rents, cbd = N.cbd, trees = N.trees, paris = N.paris, ev = N.vic_evs, pace = N.nsw_pace;

// [id, table, spec, square-only changes]
const SPECS = [
    ['bar', 'nyc_noise_types', { type: 'bar', x: 'Type', y: ['Reports a week'], highlight: ['Residential'], values: true, title: `New Yorkers report a neighbour’s noise ${n0(N.noise_residential_week)} times a week`, subtitle: `311 noise reports a week by type, 2025: ${n0(N.noise_week)} in all` }],
    ['column', 'flights_years', { type: 'column', x: 'Year', y: ['Passengers'], highlight: ['2021'], format: { compact: true }, title: `${mil(N.flights_2019)} passengers in 2019, ${mil(N.flights_2021)} in 2021`, subtitle: 'Passengers on scheduled international flights to and from Australia each calendar year, both ways' }],
    ['range', 'adelaide_range', { type: 'range', x: 'Place', y: ['Coldest night', 'Hottest day'], sortBy: 'Swing', sort: 'desc', spread: true, format: { decimals: 1, suffix: '°C' }, title: `${N.adelaide_swing[0]} swings ${N.adelaide_swing[1]}°C in a typical year`, subtitle: 'Coldest night to hottest day, 1996 to 2025 average: the 8 widest and 8 narrowest of 23 places' }],
    ['bullet', 'nsw_targets', { type: 'bullet', x: 'Council', y: ['Approved in the last 12 months'], target: 'Target a year', colour: { by: 'target' }, title: N.nsw_on_pace_12 === 0 ? 'None of the 12 biggest NSW housing targets is on pace' : `${N.nsw_on_pace_12} of the 12 biggest NSW housing targets are on pace`, subtitle: 'Homes approved in the 12 months to September 2026 (bars) against a fifth of each council’s five-year target (marks)' }],
    ['gauge', 'nsw_pace', { type: 'gauge', y: ['Homes approved'], target: 'At the target pace', targetLabel: 'The pace by now', yMin: 0, yMax: 322000, title: 'NSW has approved two thirds of the homes its targets need by now', subtitle: `${n0(pace[1])} homes approved from July 2024 to September 2026. The pace of the five-year target of 322,000 needs ${n0(pace[2])} by now` }],
    ['pack', 'nyc_noise_districts', { type: 'pack', x: 'District', y: ['Reports in 2025'], series: 'Borough', title: 'Where New York’s noise reports come from', subtitle: `311 noise reports in 2025, a bubble for each of ${N.noise_districts} community districts, sized by reports` }],
    ['combo', 'sa_crashes_years', { type: 'combo', x: 'Year', y: ['Serious or fatal crashes', 'People killed'], lines: ['People killed'], axis2: ['People killed'], yLabel: 'Crashes', yLabel2: 'People killed', title: `South Australia’s roads killed ${n0(N.sa_years[2])} people from ${N.sa_years[0]} to ${N.sa_years[1]}`, subtitle: 'Crashes where someone was killed or seriously injured (columns) and the people killed (line, right axis), each year' }],
    ['small-multiples', 'last_bus', { type: 'line', x: 'Time', y: ['Share of residents'], facet: 'City', format: { decimals: 0, suffix: '%' }, yMin: 0, yMax: 100, title: 'When the last bus leaves, city by city', subtitle: 'Share of residents with a bus still to come within 400 m of home, weekdays, 5 pm to 2 am' }],
    ['histogram', 'nt_crocs', { type: 'histogram', x: 'Length m', bins: 26, refs: [{ kind: 'median', label: 'Median' }], title: `Most crocodiles caught in the NT are about 2 m long. ${crocs[5]} were 4 m or more`, subtitle: `${n0(crocs[0])} saltwater crocodiles caught by the Parks and Wildlife Commission with a length, ${crocs[1].slice(0, 4)} to ${crocs[2].slice(0, 4)}`, xLabel: 'Length (m)' }],
    ['box', 'wsyd_heat', { type: 'box', x: 'Council', y: ['Surface temperature C'], sort: 'desc', format: { decimals: 1, suffix: '°C' }, title: 'Penrith and Fairfield run 8°C hotter than the Blue Mountains', subtitle: `Summer surface temperature of each of ${n0(N.wsyd_sa1)} SA1s in Greater Western Sydney, by council` }],
    ['beeswarm', 'fountains', { type: 'beeswarm', x: 'City', y: ['Streets within 5 minutes %'], label: 'District', format: { decimals: 0, suffix: '%' }, title: 'San Francisco’s districts are the furthest from a drinking fountain', subtitle: `Share of each district’s streets within a 5-minute walk of a fountain, ${N.fountain_districts} districts in seven cities` }],
    ['rings', 'la_ships', { type: 'rings', x: 'Days waiting', label: 'Ship', sortBy: 'First slowed', rings: { step: 2 }, colour: { by: 'value', palette: 'viridis' }, title: `${ships[0]} ships off Los Angeles, a dot each`, subtitle: `Days each ship waited before it entered the harbour, 1 to 15 September 2021, rings every 2 days. The longest: ${Math.round(ships[1])} days` }],
    ['rose', 'street_bearings', { type: 'rose', x: 'Bearing', y: ['Length m'], facet: 'City', title: 'Adelaide’s grid against Sydney’s tangle', subtitle: 'Length of street on each compass bearing within 5 km of eight city centres' }],
    ['line', 'adelaide_rents', { type: 'line', x: 'Quarter', y: ['Houses', 'Units'], format: { prefix: '$', decimals: 0 }, dateFormat: 'year', title: `Adelaide’s median house rent: $${Math.round(rents[1])} to $${Math.round(rents[3])} a week`, subtitle: 'New bonds lodged each quarter, metropolitan Adelaide, March 2013 to June 2026' }],
    ['area', 'melbourne_cbd', { type: 'area', x: 'Year', y: ['Floor space km2'], series: 'Use', stack: 'stacked', format: { decimals: 1 }, yLabel: 'Floor space (km²)', title: `Apartments in Melbourne’s CBD: ${cbd[2].toFixed(1)} to ${cbd[3].toFixed(1)} km² of floor space`, subtitle: `Floor space by use in the City of Melbourne’s CLUE census, ${cbd[0]} to ${cbd[1]}` }],
    ['slope', 'nyc_tree_species', { type: 'slope', x: 'Species', y: ['1995', '2005', '2015'], highlight: ['Norway maple'], format: { decimals: 1, suffix: '%' }, title: 'Norway maples fall from 22% to 5% of New York’s street trees', subtitle: 'Share of street trees by species in the 1995, 2005 and 2015 Street Tree Census' }],
    ['bump', 'flights_ranks', { type: 'bump', x: 'Year', series: 'City', y: ['Passengers'], highlight: ['Denpasar'], title: 'Bali overtakes Auckland as Australia’s second city overseas', subtitle: 'Rank by passengers each year of the eight busiest overseas cities of 2025, 2010 to 2025' }],
    ['timeline', 'la_ships', { type: 'timeline', x: 'First slowed', end: 'Entered the harbour', label: 'Ship', series: 'Port', filter: '[Days waiting] >= 14', title: 'The longest waits off Los Angeles and Long Beach', subtitle: 'Each ship that waited 14 days or more, from slowing off the coast to entering the harbour, September 2021' }],
    ['calendar', 'paris_magenta', { type: 'heatmap', x: 'Date', y: ['Bikes'], heat: { calendar: true, breaks: [5000, 8000, 11000, 14000] }, title: 'Paris’s cycle boom, a day at a time', subtitle: `Bikes past boulevard de Magenta each day, both ways: ${n0(paris[4])} a day on average in 2020, ${n0(paris[5])} in 2025` }],
    ['pie', 'adelaide_heights', { type: 'pie', x: 'Height from', y: ['Buildings'], donut: true, centreLabel: 'buildings', title: 'Where each Adelaide building’s height came from', subtitle: 'The 7,341 buildings of the City of Adelaide in its 3D picture: 9.4% are estimated' }],
    ['treemap', 'nyc_trees_2015', { type: 'treemap', x: 'Neighbourhood', y: ['Trees in 2015'], series: 'Borough', title: `New York’s ${n0(trees[1])} street trees, neighbourhood by neighbourhood`, subtitle: 'Street trees counted in each neighbourhood in the 2015 Street Tree Census, grouped by borough' }],
    ['waterfall', 'nyc_trees_change', { type: 'waterfall', x: 'Step', y: ['Trees'], totals: ['2015'], catColours: { 1995: '#1d4f91' }, title: `New York gained ${n0(trees[1] - trees[0])} street trees in 20 years`, subtitle: 'Street trees in neighbourhoods, 1995 Street Tree Census to 2015, by the borough they were added in' }],
    ['scatter', 'wsyd_heat', { type: 'scatter', x: 'Tree canopy %', y: ['Surface temperature C'], trend: true, yMin: 20, title: 'Less tree canopy, hotter streets', subtitle: `Summer surface temperature against tree canopy, ${n0(N.wsyd_sa1)} SA1s in Greater Western Sydney`, xLabel: 'Tree canopy (%)', yLabel: 'Surface temperature (°C)' }],
    ['heatmap', 'nyc_noise_week', { type: 'heatmap', x: 'Hour', series: 'Day', y: ['Reports a week'], title: `${noiseDay} ${hourText(noiseHour)} is New York’s loudest hour`, subtitle: '311 noise reports in an average week of 2025, by day and hour' }],
    ['sankey', 'flights_sankey', { type: 'sankey', stages: ['Australian city', 'Region'], y: ['Passengers'], title: `${mil(N.flights_12m)} passengers, from Australian cities to the world`, subtitle: 'Passengers on scheduled international flights, 12 months to August 2026, by Australian city and the region of the city at the other end' }],
    ['bundle', 'plotlay_imports', { type: 'bundle', from: 'from', to: 'to', series: 'group', style: 'neon', bundle: { layout: 'radial', path: false }, title: 'Plotlay, module by module', subtitle: 'Every module of Plotlay’s code round the circle, each line one import, bundled through its group' }, { bundle: { layout: 'radial', path: false, stats: false, crumb: false } }],
    ['stat', 'vic_evs_quarters', { type: 'stat', stats: [{ column: 'EVs', time: 'Quarter ending', label: 'Electric vehicles registered in Victoria' }, { column: 'EVs per 1,000 vehicles', time: 'Quarter ending', label: 'EVs in every 1,000 vehicles', format: { decimals: 1 } }], title: 'Victoria’s electric vehicles, 30 September 2026', subtitle: `Up from ${n0(ev[1])} at 30 June 2023. Change on the quarter before, and every quarter since mid 2023` }],
    ['table', 'vic_evs_top', { type: 'table', columns: ['Postcode', 'EVs', 'EV share %'], spark: { columns: ['2023 Q2', '2023 Q3', '2023 Q4', '2024 Q1', '2024 Q2', '2024 Q3', '2024 Q4', '2025 Q1', '2025 Q2', '2025 Q3', '2025 Q4', '2026 Q1', '2026 Q2', '2026 Q3'], label: 'Since mid 2023' }, tableBars: ['EVs'], title: 'Victoria’s top 10 postcodes for EVs', subtitle: 'EVs registered at 30 September 2026, their share of vehicles and every quarter since mid 2023' }],
    ['matrix', 'sa_crashes_matrix', { type: 'matrix', x: 'Day', series: 'Time of day', y: ['Crashes'], agg: 'sum', matrix: { heat: true }, title: 'South Australia’s serious crashes peak on weekend middays', subtitle: 'Crashes where someone was killed or seriously injured, 2012 to 2025, by day and time of day' }],
];

const p = newProject({ name: 'Every kind of chart', lat: -34.9285, lng: 138.6007 });
S.projects.set(p.id, p);
const call = (name, a) => S.call(p.id, name, a);
for (const [t, [name, src]] of Object.entries(TABLES)) await call('add_table', { csv: csv(t), name, credit: src });

const made = {}, alt = {};
for (const [id, t, spec, sq] of SPECS) {
    const r = await call('make_chart', { source: TABLES[t][0], size: '16:9', credit: credit(t), name: spec.title, ...spec });
    made[id] = r.chart.id;
    if (ONLY && !ONLY.has(id)) continue;
    const wide = await S.exportPng(p.id, r.chart.id, 2);
    fs.writeFileSync(path.join(CHARTS, `${id}_16x9.png`), wide.bytes);
    alt[id] = r.alt || '';
    await call('edit_chart', { chart: r.chart.id, size: '1:1', ...(sq || {}) });
    const square = await S.exportPng(p.id, r.chart.id, 1.8);
    fs.writeFileSync(path.join(CHARTS, `${id}_1x1.png`), square.bytes);
    await call('edit_chart', { chart: r.chart.id, size: '16:9', ...(sq ? Object.fromEntries(Object.keys(sq).map((k) => [k, spec[k] ?? null])) : {}) });
    fs.writeFileSync(path.join(CHARTS, `${id}.alt.txt`), alt[id]);
    console.log(id, 'ok');
}

// a board and a dashboard of a few of them, as a person would lay them out
const snap = async (id, title) => (await call('take_snapshot', { chart: made[id], title, live: true })).snapshot;
const s1 = await snap('calendar', 'Paris, a day at a time'), s2 = await snap('beeswarm', 'Fountains'), s3 = await snap('stat', 'Victoria’s EVs'), s4 = await snap('heatmap', 'New York noise');
const board = await call('make_board', { name: 'Paris, a day at a time', template: 'empty', preset: 'square' });
await call('edit_board', { board: board.id, add_blocks: [
    { type: 'text', style: 'title', text: 'Paris, a day at a time', col: 1, span: 12, top: 56, height: 72 },
    { type: 'snapshot', snapshot: s1.id, col: 1, span: 12, top: 136, height: 640, fit: 'contain' },
    { type: 'text', style: 'number', text: `${n0(N.paris[3])}\nbikes past boulevard de Magenta on its busiest day, 18 September 2025`, col: 1, span: 6, top: 800, height: 170 },
    { type: 'sources', col: 7, span: 6, top: 800, height: 170 },
] });
fs.writeFileSync(path.join(BUILD, 'data/boards-answer.json'), JSON.stringify({ board: S.projects.get(p.id).boards.at(-1), snaps: [s1, s2, s3, s4] }, null, 1).slice(0, 6000));
fs.writeFileSync(path.join(BUILD, 'data/chart-ids.json'), JSON.stringify(made, null, 1));

if (OUT) {
    const out = S.projects.get(p.id);
    out.settings = { ...(out.settings || {}), workspace: 'analysis' };
    fs.mkdirSync(OUT, { recursive: true });
    const blobs = {};
    for (const [pth, bytes] of S.files) {
        if (!pth.startsWith(`${p.id}/`)) continue;
        const key = pth.split('/').pop(), head = Buffer.from(bytes.slice(0, 4)).toString('hex');
        const name = head === '89504e47' ? `${key}.png` : `${key}.json`;
        fs.writeFileSync(path.join(OUT, name), bytes); blobs[key] = name;
    }
    fs.writeFileSync(path.join(OUT, 'project.json'), JSON.stringify({ format: 'map-overlay-project', version: 1, project: out, blobs }));
    console.log('template: charts', out.charts.length, 'tables', out.tables.length, 'boards', (out.boards || []).length, 'blobs', Object.keys(blobs).length);
}
