"""Checks the figures the showcase page and the charts quote against the tables in data/.
python3 checks/verify_numbers.py"""
import csv, os, statistics
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'data')
def rows(n): return list(csv.DictReader(open(os.path.join(D, n + '.csv'), encoding='utf-8')))
ok = 0
def check(what, got, want):
    global ok
    assert got == want, f'{what}: {got} != {want}'
    ok += 1; print(f'ok  {what}: {got}')
check('New York noise reports a week about a neighbour', int(rows('nyc_noise_types')[0]['Reports a week']), 5718)
p = rows('paris_magenta'); peak = max(p, key=lambda r: float(r['Bikes']))
check('Paris, boulevard de Magenta, busiest day', (peak['Date'], int(float(peak['Bikes']))), ('2025-09-18', 17841))
check('Flight passengers, 12 months to August 2026', sum(int(r['Passengers']) for r in rows('flights_sankey')), 45618736)
c = rows('nt_crocs'); L = [float(r['Length m']) for r in c]
check('Saltwater crocodiles with a length', len(L), 5408)
check('Crocodiles 4 m or more', sum(1 for x in L if x >= 4), 117)
check('Median crocodile length (m)', round(statistics.median(L), 2), 2.17)
q = rows('vic_evs_quarters')
check('Victorian EVs, first and last quarter', (int(q[0]['EVs']), int(q[-1]['EVs'])), (34019, 157224))
t = rows('nyc_trees_change')
check('New York street trees in neighbourhoods, 1995 and 2015', (int(t[0]['Trees']), int(t[-1]['Trees'])), (465116, 645444))
check('Trees added, 1995 to 2015', sum(int(r['Trees']) for r in t[1:-1]), 180328)
h = rows('adelaide_heights')
check('Adelaide buildings in the 3D picture', sum(int(r['Buildings']) for r in h), 7341)
print(ok, 'checks passed')
