"""The tables behind every chart in the every-chart showcase, each cut from a published Plotlay showcase repository's
open data (see SOURCES.md). Run from the build folder: python3 scripts/prep_data.py <plotlay-outputs folder>
Writes data/<name>.csv and data/numbers.json (the figures quoted in titles and on the page)."""
import csv, json, sys, collections, os, datetime

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'data')
SRC = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else os.path.join(OUT, '..', '..'))
N = {}


def rows(rel):
    with open(os.path.join(SRC, rel), newline='', encoding='utf-8') as f:
        return list(csv.DictReader(f))


def write(name, head, body):
    with open(os.path.join(OUT, name + '.csv'), 'w', newline='', encoding='utf-8') as f:
        w = csv.writer(f)
        w.writerow(head)
        w.writerows(body)
    print(name, len(body))


num = lambda v: float(v) if v not in (None, '') else None

# ── New York noise: complaint types, the hour of the week, community districts (NYC Open Data, 311) ──
t = rows('nyc-noise-repo/data/tables/types.csv')
write('nyc_noise_types', ['Type', 'Reports a week'], [[r['complaint_type'], round(float(r['reports_a_week']))] for r in t])
N['noise_residential_week'] = round(float(t[0]['reports_a_week']))
N['noise_week'] = round(sum(float(r['reports_a_week']) for r in t))
w = rows('nyc-noise-repo/data/tables/average_week.csv')
write('nyc_noise_week', ['Day', 'Hour', 'Reports a week'], [[r['weekday'][:3], int(r['hour']), float(r['reports_a_week'])] for r in w])
top = max(w, key=lambda r: float(r['reports_a_week']))
N['noise_peak'] = [top['weekday'], int(top['hour']), float(top['reports_a_week'])]
d = rows('nyc-noise-repo/data/tables/community_districts.csv')
write('nyc_noise_districts', ['District', 'Borough', 'Reports in 2025'], [[r['district'], r['borough'], int(r['reports_2025'])] for r in d])
N['noise_districts'] = len(d)

# ── Flights: passengers by year, the top cities' ranks, Australian city to region (BITRE) ──
f = rows('flights-from-australia-repo/data/routes_by_year.csv')
by_year = collections.Counter()
for r in f:
    if int(r['year']) <= 2025:
        by_year[int(r['year'])] += int(r['passengers'])
write('flights_years', ['Year', 'Passengers'], [[y, by_year[y]] for y in sorted(by_year)])
N['flights_2019'], N['flights_2021'], N['flights_2025'] = by_year[2019], by_year[2021], by_year[2025]
city_year = collections.defaultdict(collections.Counter)
for r in f:
    if int(r['year']) <= 2025:
        city_year[int(r['year'])][r['foreign_city']] += int(r['passengers'])
top8 = [c for c, _ in city_year[2025].most_common(8)]
write('flights_ranks', ['Year', 'City', 'Passengers'], [[y, c, city_year[y][c]] for y in sorted(city_year) if y >= 2010 for c in top8])
N['flights_top8_2025'] = top8
REGION = {}
for c in ['New Zealand']: REGION[c] = 'New Zealand'
for c in ['Fiji', 'Vanuatu', 'Samoa', 'Tonga', 'Papua New Guinea', 'New Caledonia', 'French Polynesia', 'Cook Islands', 'Solomon Islands', 'Nauru', 'Norfolk Island', 'Kiribati', 'Tuvalu', 'Niue', 'Palau', 'Western Samoa']: REGION[c] = 'Pacific islands'
for c in ['United Arab Emirates', 'Qatar', 'Saudi Arabia', 'Bahrain', 'Oman', 'Turkey', 'Israel', 'Jordan', 'Kuwait']: REGION[c] = 'Middle East'
for c in ['United Kingdom', 'UK', 'France', 'Germany', 'Italy', 'Netherlands', 'Greece', 'Ireland', 'Spain', 'Switzerland']: REGION[c] = 'Europe'
for c in ['USA', 'United States', 'United States of America', 'Canada', 'Chile', 'Argentina', 'Mexico', 'Brazil']: REGION[c] = 'The Americas'
for c in ['South Africa', 'Mauritius', 'Kenya', 'Ethiopia', 'Egypt']: REGION[c] = 'Africa'
latest = [r for r in rows('flights-from-australia-repo/data/routes_12m.csv')]
reg = collections.Counter(); unknown = set()
for r in latest:
    g = REGION.get(r['country'], 'Asia')
    if r['country'] not in REGION and r['country'] not in ('Singapore', 'Indonesia', 'Malaysia', 'Thailand', 'Hong Kong (SAR)', 'Hong Kong', 'China', 'Japan', 'Korea', 'South Korea', 'Republic of Korea', 'India', 'Philippines', 'Vietnam', 'Viet Nam', 'Taiwan', 'Sri Lanka', 'Macau', 'Brunei', 'Cambodia', 'Nepal', 'Timor-Leste', 'East Timor', 'Mongolia', 'Bangladesh', 'Maldives', 'Pakistan', 'Laos'):
        unknown.add(r['country'])
    big = r['australian_city'] if r['australian_city'] in ('Sydney', 'Melbourne', 'Brisbane', 'Perth') else 'Other Australian cities'
    reg[(big, g)] += int(r['passengers'])
if unknown: print('countries counted as Asia, check:', sorted(unknown))
write('flights_sankey', ['Australian city', 'Region', 'Passengers'], [[a, b, v] for (a, b), v in sorted(reg.items(), key=lambda x: -x[1])])
N['flights_12m'] = sum(reg.values())

# ── Adelaide: the coldest night to the hottest day, on average, by place (SILO) ──
p = rows('adelaide-hot-and-cold-repo/data/places.csv')
# (the eight widest swings and the eight narrowest: sixteen rows stay legible on a phone, the contrast is the story)
pr = sorted(p, key=lambda r: -float(r['span_mean'])); pr = pr[:8] + pr[-8:] if len(pr) > 16 else pr
write('adelaide_range', ['Place', 'Coldest night', 'Hottest day', 'Swing'], [[r['place'], float(r['coldest_night_mean']), float(r['hottest_day_mean']), float(r['span_mean'])] for r in pr])
wide = max(p, key=lambda r: float(r['span_mean'])); narrow = min(p, key=lambda r: float(r['span_mean']))
N['adelaide_swing'] = [wide['place'], float(wide['span_mean']), narrow['place'], float(narrow['span_mean'])]

# ── NSW housing targets: approvals against the five-year targets (NSW Planning, ABS) ──
c = rows('nsw-housing-targets-repo/data/tables/councils.csv')
c.sort(key=lambda r: -float(r['target_per_year']))
write('nsw_targets', ['Council', 'Approved in the last 12 months', 'Target a year'], [[r['council'], int(float(r['approved_last_12'])), int(float(r['target_per_year']))] for r in c[:12]])
N['nsw_councils'] = len(c)
N['nsw_on_pace_12'] = sum(1 for r in c[:12] if float(r['approved_last_12']) >= float(r['target_per_year']))
nsw = rows('nsw-housing-targets-repo/data/tables/nsw.csv')[-1]
pct = round(100 * float(nsw['Homes approved']) / float(nsw['At the target pace']), 1)
write('nsw_pace', ['Measure', 'Homes approved', 'At the target pace', 'Five-year target'], [['NSW', int(nsw['Homes approved']), int(nsw['At the target pace']), int(sum(float(r['target']) for r in c))]])
N['nsw_pace'] = [nsw['date'], int(nsw['Homes approved']), int(nsw['At the target pace']), pct]

# ── New York street noise by borough: districts as bubbles ──
# ── SA road crashes: serious and fatal by year, and by weekday and time of day (DIT) ──
y = rows('sa-road-crashes-repo/data/tables/years.csv')
write('sa_crashes_years', ['Year', 'Serious or fatal crashes', 'People killed'], [[int(r['year']), int(r['crashes']), int(r['killed'])] for r in y])
N['sa_years'] = [y[0]['year'], y[-1]['year'], sum(int(r['killed']) for r in y)]
hw = rows('sa-road-crashes-repo/data/tables/hour_weekday.csv')
def band(h):
    return '0–6 h' if h < 6 else '6–10 h' if h < 10 else '10–15 h' if h < 15 else '15–19 h' if h < 19 else '19–24 h'
write('sa_crashes_matrix', ['Day', 'Time of day', 'Crashes'], [[r['weekday'][:3], band(int(r['hour'])), int(r['crashes'])] for r in hw])

# ── Victorian EVs: registered each quarter, the top postcodes (DTP Victoria) ──
q = rows('victoria-ev-chargers-repo/data/tables/quarters.csv')
qs = collections.Counter(); veh = collections.Counter()
for r in q:
    qs[r['date']] += int(float(r['evs'])); veh[r['date']] += int(float(r['vehicles']))
dates = sorted(qs)
write('vic_evs_quarters', ['Quarter ending', 'EVs', 'EVs per 1,000 vehicles'], [[dt, qs[dt], round(1000 * qs[dt] / veh[dt], 1)] for dt in dates])
N['vic_evs'] = [dates[0], qs[dates[0]], dates[-1], qs[dates[-1]], round(1000 * qs[dates[-1]] / veh[dates[-1]], 1)]
pc = {r['postcode']: r for r in rows('victoria-ev-chargers-repo/data/tables/postcodes.csv')}
last = sorted([r for r in q if r['date'] == dates[-1]], key=lambda r: -float(r['evs']))[:10]
series = collections.defaultdict(dict)
for r in q:
    series[r['postcode']][r['date']] = int(float(r['evs']))
lab = lambda d: f"{d[:4]} Q{(int(d[5:7]) + 2) // 3}"
write('vic_evs_top', ['Postcode', 'EVs', 'EV share %'] + [lab(dt) for dt in dates], [[pc[r['postcode']]['postcode_label'], int(float(r['evs'])), float(pc[r['postcode']]['ev_share_pct'])] + [series[r['postcode']].get(dt) for dt in dates] for r in last])

# ── Last bus: residents with a service still to come, by time, in four cities (GTFS, ABS) ──
lb = rows('last-bus-repo/data/curve.csv')
cities = {'adelaide': 'Adelaide', 'brisbane': 'Brisbane', 'melbourne': 'Melbourne', 'sydney': 'Sydney'}
keep = [r for r in lb if r['day'] == 'weekday' and r['city'] in cities and r['time'].endswith(('00', '30'))]
modes = collections.Counter(r['modes'] for r in keep)
mode = 'bus'
clock = lambda t: f"{int(t[:2]) % 24:02d}{t[2:]}"  # GTFS writes 25:00 for 1 am
write('last_bus', ['City', 'Time', 'Share of residents'], [[cities[r['city']], clock(r['time']), round(100 * float(r['share']), 1)] for r in keep if r['modes'] == mode])
N['last_bus_mode'] = mode

# ── NT crocodiles: every saltwater crocodile caught with a length (PWCNT) ──
cr = [r for r in rows('nt-crocodiles-repo/data/captures.csv') if r['species'] == 'Saltwater Crocodile' and num(r['total_length_cm'])]
write('nt_crocs', ['Date', 'Length m', 'Region'], [[r['date'], round(float(r['total_length_cm']) / 100, 2), r['region']] for r in cr])
L = sorted(float(r['total_length_cm']) / 100 for r in cr)
N['crocs'] = [len(cr), min(r['date'] for r in cr), max(r['date'] for r in cr), L[len(L) // 2], L[-1], sum(1 for v in L if v >= 4)]

# ── Western Sydney: surface heat and tree canopy by SA1 (NSW DPHI, ABS) ──
h = rows('western-sydney-heat-repo/data/tables/sa1.csv')
write('wsyd_heat', ['SA1', 'Council', 'Surface temperature C', 'Tree canopy %', 'Residents'], [[r['sa1_code'], r['council'], float(r['surface_temp_c']), float(r['tree_canopy_pct']), int(float(r['residents'] or 0))] for r in h if r['surface_temp_c'] and r['tree_canopy_pct']])
N['wsyd_sa1'] = len(h)

# ── Drinking fountains: streets within a 5-minute walk of a fountain, by district, seven cities (OSM, city data) ──
ds = rows('drinking-fountains-repo/data/tables/districts.csv')
cn = {r['city']: r['name'] for r in rows('drinking-fountains-repo/data/tables/cities.csv')}
write('fountains', ['District', 'City', 'Streets within 5 minutes %'], [[r['name'], cn[r['city']], float(r['streets_5min_pct'])] for r in ds if r['streets_5min_pct']])
N['fountain_districts'] = len(ds)

# ── LA and Long Beach ships waiting, September 2021 (MarineCadastre AIS) ──
sh = rows('la-ship-queue-repo/data/ships.csv')
write('la_ships', ['Ship', 'First slowed', 'Entered the harbour', 'Days waiting', 'Type', 'Port'], [[r['Ship'], r['First slowed'][:16], r['Entered the harbour'][:16], float(r['Days waiting']), r['Type'], r['Port']] for r in sh])
N['ships'] = [len(sh), max(float(r['Days waiting']) for r in sh)]

# ── Streets by compass bearing within 5 km of eight city centres (OSM) ──
sd = rows('street-directions-australia-repo/data/tables/directions_5km.csv')
write('street_bearings', ['City', 'Bearing', 'Length m'], [[r['area'], int(float(r['bearing'])), float(r['length_m'])] for r in sd])

# ── Adelaide rents, metropolitan median, houses and units (SA Housing Trust) ──
m = rows('adelaide-rents-repo/data/tables/metro.csv')
write('adelaide_rents', ['Quarter', 'Houses', 'Units'], [[r['date'], float(r['rent_houses']), float(r['rent_units'])] for r in m])
N['rents'] = [m[0]['quarter'], float(m[0]['rent_houses']), m[-1]['quarter'], float(m[-1]['rent_houses']), float(m[0]['rent_units']), float(m[-1]['rent_units'])]

# ── Melbourne CBD floor space by use, every census (City of Melbourne CLUE) ──
fl = rows('melbourne-cbd-use-repo/data/clue/floor_space_by_use.csv')
uses = [('office', 'Offices'), ('residential_apartment', 'Apartments'), ('commercial_accommodation', 'Hotels'), ('student_accommodation', 'Student housing')]
tot = collections.defaultdict(collections.Counter)
for r in fl:
    for k, nm in uses:
        tot[int(r['census_year'])][nm] += num(r[k]) or 0
yrs = sorted(tot)
write('melbourne_cbd', ['Year', 'Use', 'Floor space km2'], [[yy, nm, round(tot[yy][nm] / 1e6, 3)] for yy in yrs for _, nm in uses])
N['cbd'] = [yrs[0], yrs[-1], round(tot[yrs[0]]['Apartments'] / 1e6, 2), round(tot[yrs[-1]]['Apartments'] / 1e6, 2)]

# ── New York street trees: species shares by census, trees by neighbourhood (NYC Parks) ──
sp = rows('nyc-street-trees-repo/data/tables/species.csv')
write('nyc_tree_species', ['Species', '1995', '2005', '2015'], [[r['species'], float(r['share_1995']), float(r['share_2005']), float(r['share_2015'])] for r in sp])
ch = rows('nyc-street-trees-repo/data/tables/change_1995_2015.csv')
write('nyc_trees_2015', ['Neighbourhood', 'Borough', 'Trees in 2015'], [[r['name'], r['borough'], int(float(r['trees_2015']))] for r in ch if r['trees_2015']])
b95 = collections.Counter(); b15 = collections.Counter()
for r in ch:
    b95[r['borough']] += num(r['trees_1995']) or 0; b15[r['borough']] += num(r['trees_2015']) or 0
steps = [['1995', round(sum(b95.values()))]] + [[b, round(b15[b] - b95[b])] for b in sorted(b95, key=lambda b: -(b15[b] - b95[b]))] + [['2015', round(sum(b15.values()))]]
write('nyc_trees_change', ['Step', 'Trees'], steps)
N['trees'] = [round(sum(b95.values())), round(sum(b15.values()))]

# ── Adelaide buildings: where each height came from (OSM, City of Adelaide 3D model) ──
ab = rows('adelaide-in-sepia-repo/data/buildings.csv')
src = collections.Counter(r['height_from'] for r in ab)
short = {'Council 3D model': 'Council model', 'OpenStreetMap levels': 'OSM levels', 'OpenStreetMap height': 'OSM height', 'Estimate': 'Estimated'}
write('adelaide_heights', ['Height from', 'Buildings'], [[short.get(k, k), v] for k, v in src.most_common()])
N['heights'] = dict(src)

# ── The engine graph: Plotlay's modules and imports (the app repository, 2 December 2026) ──
eg = rows('engine-graph-repo/data/plotlay_table.csv')
write('plotlay_imports', list(eg[0].keys()), [list(r.values()) for r in eg])

# ── Paris: bikes past boulevard de Magenta each day, both ways (Ville de Paris) ──
pd = collections.defaultdict(dict)
for r in rows('paris-bike-counters-repo/data/tables/site_days.csv'):
    if r['site'] in ('100047533', '100047536') and r['full'] == '1' and '2019' <= r['date'][:4] <= '2025':
        pd[r['date']][r['site']] = int(r['bikes'])
pr = [[k, sum(v.values())] for k, v in sorted(pd.items()) if len(v) == 2]
write('paris_magenta', ['Date', 'Bikes'], pr)
pk = max((x for x in pr if x[0] >= '2020'), key=lambda x: x[1])
N['paris'] = [pr[0][0], pr[-1][0], pk[0], pk[1], round(sum(x[1] for x in pr if x[0][:4] == '2020') / sum(1 for x in pr if x[0][:4] == '2020')), round(sum(x[1] for x in pr if x[0][:4] == '2025') / sum(1 for x in pr if x[0][:4] == '2025'))]

with open(os.path.join(OUT, 'numbers.json'), 'w') as fh:
    json.dump(N, fh, indent=1)
print(json.dumps(N, indent=1)[:2500])
