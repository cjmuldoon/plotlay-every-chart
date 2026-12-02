# Every kind of chart and map in Plotlay

All 54 kinds of data visual that [Plotlay](https://www.getplotlay.com) draws, in ten families from bars to globes, 3D and boards, each shown with real open data. **Live version, with the video:** [getplotlay.com/showcase/every-chart](https://www.getplotlay.com/showcase/every-chart/)

![Nine of the pictures on one sheet: a calendar of daily bike counts in Paris, a Sankey of flight passengers from Australian cities, flight routes on an Equal Earth map, a two-value map of heat and older residents in Western Sydney, street direction roses, a treemap of New York's street trees, a bump chart, big numbers and a hand drawn hexagon map of Australia](visuals/hero_16x9.jpg)

[![Open in Plotlay](https://img.shields.io/badge/Open_in-Plotlay-1d4f91)](https://app.plotlay.io/?example=every-chart&as=client)

The example project holds the 29 charts, one of every chart type, each with its table and credit. The map pictures are drawn from the published Plotlay examples each one names; the 3D, AR and video kinds are app renders from their own showcases.

## The 54 kinds

| Family | Kind | Good for | Connector |
|---|---|---|---|
| Compare | Bars | Ranking places or things by one number, the names written along the bars | `make_chart type bar` |
| Compare | Columns | Totals for each year, month or group, side by side or stacked | `make_chart type column` |
| Compare | Low to high | Each row’s lowest and highest, or its before and after as an arrow | `make_chart type range` |
| Compare | Bullet | Each figure against its target, over shaded bands | `make_chart type bullet` |
| Compare | Gauge | One figure on a dial between two ends, with a target | `make_chart type gauge` |
| Compare | Packed bubbles | Many sizes at a glance, grouped by colour, where the order matters less than the scale | `make_chart type pack` |
| Compare | Columns and a line | Two measures on one time axis, a second scale on the right | `make_chart type combo` |
| Compare | Small multiples | The same chart for each city or group on one scale, so their shapes compare | `make_chart facet` |
| Distribution | Histogram | How a number spreads: where most values sit and how far the tail runs | `make_chart type histogram` |
| Distribution | Box plot | Spreads side by side: medians, quartiles and the values beyond | `make_chart type box` |
| Distribution | Beeswarm | Every value a dot, so clusters and lone outliers show and can be named | `make_chart type beeswarm` |
| Distribution | Rings | One dot per record by how long or far, in rings: days waiting, minutes late | `make_chart type rings` |
| Distribution | Rose | Compass bearings: which way the streets run or the wind blows | `make_chart type rose; street_directions` |
| Change over time | Line | Change over time for a few series, each named at its end, with an optional projection | `make_chart type line` |
| Change over time | Area | A total over time and the parts it is made of, stacked or to 100% | `make_chart type area` |
| Change over time | Slope | Before and after for many rows at once: who rose and who fell | `make_chart type slope` |
| Change over time | Bump | Rank over time: who overtook whom | `make_chart type bump` |
| Change over time | Timeline | Events and periods in order, in lanes, names that never overlap | `make_chart type timeline` |
| Change over time | Calendar heat map | A daily series as a square a day: weekdays, seasons, holidays and gaps at once | `make_chart type heatmap, heat.calendar` |
| Part of a whole | Pie or donut | A few shares of one whole, the total in the hole | `make_chart type pie` |
| Part of a whole | Treemap | Many parts of a whole, nested in groups | `make_chart type treemap` |
| Part of a whole | Waterfall | How a total is built up or worn down, step by step | `make_chart type waterfall` |
| Relationships | Scatter and bubbles | Whether two numbers move together, with a trend line, quadrants and named points | `make_chart type scatter` |
| Relationships | Heat map | A value by two categories at once: hour by weekday, risk by likelihood | `make_chart type heatmap` |
| Flows and links | Sankey | How amounts split and join between stages | `make_chart type sankey` |
| Flows and links | Links and hierarchy | A network of links, bundled through its hierarchy: code, supply chains, org charts | `make_chart type bundle` |
| Flows and links | Funnel over a map | Dated records funnelling along a route on a map: ships into a port, ambulances into a hospital | `funnel_chart; make_chart type funnel` |
| Numbers and tables | Big numbers | The few figures that matter, with the change since last time and a sparkline | `make_chart type stat` |
| Numbers and tables | Table | Exact values with bars, heat and sparklines beside them | `make_chart type table` |
| Numbers and tables | Matrix | A pivot of rows by columns with totals, cells shaded by value | `make_chart type matrix` |
| Maps | Coloured areas | A value for each area in classes, with a legend: where it is high and low | `style_data_layer; make_chart type map` |
| Maps | Two values at once | Two measures on one map, three classes of each: heat against older residents | `style_data_layer bivariate` |
| Maps | Hexagons | Points or areas counted into equal hexagons, so big empty areas do not dominate | `hex_grid; hex_aggregate` |
| Maps | Dots per unit | One dot for every so many people, homes or trips inside each area | `make_chart map.dots` |
| Maps | Sized symbols | A circle sized by a value at each place | `make_chart map.symbols` |
| Maps | Bubble map (Dorling) | A circle per place sized by one number and coloured by another, pushed apart so none overlap while each stays near home | `make_chart map.symbols.spread; legendLook column or band; titleLook arc` |
| Maps | Heat | Where points crowd together, as a smooth glow | `style_data_layer heat` |
| Maps | Travel time areas | How far people get on foot, by car or by public transport in so many minutes | `walking_catchments; drive_times; transit_times` |
| Maps | Flow lines and great circles | Trips between places, widened by how many: curves, straight lines or great circles | `add_routes; style_data_layer arcs` |
| Maps | Equal Earth | The whole world with every country at its true size | `make_chart map.projection equal-earth` |
| Maps | Globe | A hemisphere from any point, turning in the video | `make_chart map.projection globe` |
| Maps | Rankings beside a map | The top places at each time step, with their share and change | `make_chart map.rankings` |
| Maps | Insets | A closer look at a few places in boxes on the same picture | `make_chart map.insets` |
| Maps | Map panels | Small multiples of a map: the same place at each step of the time slider | `make_chart map.panels` |
| Maps | Side by side or swipe | Two maps of one place, before and after, split or swiped | `compare_map` |
| Maps | Hand drawn | A sketch that reads as a sketch: inked lines, hatching, handwriting | `make_chart map.hand; look.hand` |
| Maps | Time slider video | A map that steps through the years or hours as a video | `export_chart draws any step (the video is made in the app)` |
| 3D | Height in 3D | Areas or hexagons raised by a value, so the peaks stand up | `style_data_layer height` |
| 3D | Grow by year | Buildings rising in the order they were built | `style_data_layer grow_by_year` |
| 3D | Sepia city | A whole city in 3D, toned by height or by age | `save_view look sepia; set_city_3d` |
| 3D | Data on a table | A data layer as a model to stand on a table, stepped through a story | `data_tabletop; data_story` |
| 3D | AR | The model or a data story on a real table or on site, through Plotlay Scan | `prepare_ar_data; data_story_link` |
| Boards and dashboards | Boards | Charts, maps and words laid out as an A4 page, a slide or a social square | `take_snapshot; make_board; export_board` |
| Boards and dashboards | Dashboards | A grid of live charts and numbers on one screen, kept up to date | `make_cockpit` |

## The tables

Each chart's table, as it went into Plotlay, with its source. They load in Excel, Python or Power BI (Get data, Text/CSV).

| File | What | Source |
|---|---|---|
| `data/nyc_noise_types.csv` | New York noise reports by type, 2025 | NYC Open Data, 311 Service Requests (no restrictions on use) |
| `data/nyc_noise_week.csv` | New York noise reports by hour of the week, 2025 | NYC Open Data, 311 Service Requests (no restrictions on use) |
| `data/nyc_noise_districts.csv` | New York noise reports by community district, 2025 | NYC Open Data, 311 Service Requests and Community Districts (no restrictions on use) |
| `data/flights_years.csv` | International passengers by year | BITRE, International Airline Activity, city pairs, CC BY 3.0 AU |
| `data/flights_ranks.csv` | Top overseas cities by year | BITRE, International Airline Activity, city pairs, CC BY 3.0 AU |
| `data/flights_sankey.csv` | Passengers by Australian city and region, 12 months to August 2026 | BITRE, International Airline Activity, city pairs, CC BY 3.0 AU |
| `data/adelaide_range.csv` | Adelaide places, coldest night and hottest day | SILO, Queensland Government, from Bureau of Meteorology records, CC BY 4.0 |
| `data/nsw_targets.csv` | NSW councils with the largest housing targets | NSW Department of Planning, Housing and Infrastructure; ABS Building Approvals; CC BY 4.0 |
| `data/nsw_pace.csv` | NSW homes approved against the target pace | NSW Department of Planning, Housing and Infrastructure; ABS Building Approvals; CC BY 4.0 |
| `data/sa_crashes_years.csv` | SA serious and fatal crashes by year | Department for Infrastructure and Transport SA, Road Crash Data, CC BY 4.0 |
| `data/sa_crashes_matrix.csv` | SA serious and fatal crashes by day and time | Department for Infrastructure and Transport SA, Road Crash Data, CC BY 4.0 |
| `data/vic_evs_quarters.csv` | Victorian EVs by quarter | Department of Transport and Planning Victoria, Whole Fleet Vehicle Registration Snapshot, CC BY 4.0 |
| `data/vic_evs_top.csv` | Victorian postcodes with the most EVs | Department of Transport and Planning Victoria, Whole Fleet Vehicle Registration Snapshot, CC BY 4.0 |
| `data/last_bus.csv` | Residents with a bus still to come, weekdays | GTFS from DIT SA, Transport Victoria, Transport for NSW and Translink; ABS Census 2021; CC BY 4.0 |
| `data/nt_crocs.csv` | Saltwater crocodiles caught in the NT | Parks and Wildlife Commission of the NT, Crocodile Capture Zones and Daily Count, CC BY 4.0 |
| `data/wsyd_heat.csv` | Western Sydney SA1s, heat and canopy | NSW DPHI, Greater Sydney Heat Vulnerability Index 2022; ABS Census 2021; CC BY 4.0 |
| `data/fountains.csv` | Streets near a drinking fountain, by district | City of Melbourne, City of Sydney, Barcelona (CC BY 4.0); NYC Parks; DataSF (PDDL); Eau de Paris (ODbL); OpenStreetMap (ODbL) |
| `data/la_ships.csv` | Ships waiting off Los Angeles and Long Beach, September 2021 | AIS: USCG, BOEM, NOAA (MarineCadastre.gov), US public domain |
| `data/street_bearings.csv` | Streets by bearing within 5 km of eight city centres | © OpenStreetMap contributors (ODbL) |
| `data/adelaide_rents.csv` | Adelaide median weekly rent | SA Housing Trust, Private Rent Report, Data.SA, CC BY 4.0 |
| `data/melbourne_cbd.csv` | Melbourne CBD floor space by use | City of Melbourne, Census of Land Use and Employment (CLUE), CC BY 4.0 |
| `data/nyc_tree_species.csv` | New York street tree species shares | NYC Parks, Street Tree Census 1995, 2005, 2015, NYC Open Data |
| `data/nyc_trees_2015.csv` | New York street trees by neighbourhood, 2015 | NYC Parks, 2015 Street Tree Census, NYC Open Data |
| `data/nyc_trees_change.csv` | New York street trees, 1995 to 2015 | NYC Parks, Street Tree Census 1995 and 2015, NYC Open Data |
| `data/adelaide_heights.csv` | Adelaide building heights by source | © OpenStreetMap contributors (ODbL); City of Adelaide 3D Model, Data.SA (CC BY) |
| `data/plotlay_imports.csv` | Plotlay imports, 2 Dec 2026 | The Plotlay app repository, 2 December 2026 (module names and imports only) |
| `data/paris_magenta.csv` | Bikes past boulevard de Magenta each day | Ville de Paris, comptage vélo, ODbL |
| `data/paris_magenta_days.csv` | The same daily counts, plain column names (date, bikes) | Ville de Paris, comptage vélo, ODbL |

`data/numbers.json` holds the figures the titles quote; `data/visualtypes.json` is Plotlay's own list of the 54 kinds (`list_visual_types` on the connector answers the same). `checks/verify_numbers.py` checks the quoted figures against the tables.

## Rebuild

The tables come from the public data repositories of the earlier showcases (each `plotlay-<name>` on this account), cloned side by side as `<name>-repo`:

```
python3 scripts/prep_data.py <folder with the repos>     # writes data/
node scripts/make_charts.mjs <plotlay app>               # the 29 charts through Plotlay's connector, wide and square PNGs
node scripts/make_maps.mjs <plotlay app>                 # the map pictures from the published examples
node scripts/make_boards.mjs <plotlay app>               # the board and the dashboard
python3 checks/verify_numbers.py
```

The chart scripts run Plotlay's connector code (`supabase/functions/mcp/analysis.ts`) against in-memory projects, so each picture is the engine's own export. They need the Plotlay app source, which is not public; the charts open and change in the app with no account from the badge above.

## Read it carefully

- Each picture shows what its source counts, and no more. Noise reports are calls to 311, not measured noise. Crocodiles are those caught, not how many live in the rivers. Rents are on new bonds. Homes approved are approvals, not homes built.
- Surface temperature is the ground seen from a satellite on a summer day, not the air temperature.
- Flights follow the flight number: a passenger changing planes in Singapore counts to Singapore.
- The road repair dashboard is a prioritisation aid from stated weights, not an engineering assessment.

## Licences

Code (`scripts/`, `checks/`): MIT, see `LICENSE`. Tables (`data/`): see `LICENSE-DATA` and `NOTICE`; each keeps its source's licence. Pictures and video (`visuals/`): CC BY 4.0 with the credits in `NOTICE`.

This is independent work using open data, not endorsed by any of the publishers.
