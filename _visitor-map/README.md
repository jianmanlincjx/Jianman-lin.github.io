# Homepage visitor map

The two landing pages share one [FeedPulse public dashboard](https://feed-pulse.com/site/jianmanlincjx.github.io). The map uses the [public site API](https://feed-pulse.com/blog/visitor-map-website-free-no-signup) and the tracking pixel from the FeedPulse generator. Only the public widget ID in `_config.yml` is required. Clear `visitor_map.feedpulse_id` to stop both collection and retrieval. Keep the visible attribution while using the service.

The live view shows visits over the last 30 days. The homepage excludes a confirmed launch check while it is within the reporting period. FeedPulse retains its own unadjusted totals. Counts differ from the historical site counter. FeedPulse can omit countries and unlocated visits from its ranking. When the row sum differs from the total, the map labels the number of regions it could plot. A dot marks a country or region, never a person's location. The five leading regions link to their respective markers.

The pixel is restricted to the home path and its English version at the configured HTTPS origin. It carries only the hostname and path. It omits credentials, query strings, fragments and referrers. A timestamp in session storage suppresses repeats for 30 minutes per tab when storage is available. Do Not Track, Global Privacy Control and FeedPulse's ignore flag suppress the tracking pixel. The public summary still requires a request to FeedPulse. See its [privacy policy](https://feed-pulse.com/privacy) for IP handling. No FeedPulse script runs on the site.

## Historical views

The header mirrors the existing Vercount footer value for the current URL. The separate historical view uses two page counters observed on Dec 30, 2026, with 674 views on the root page and 15 on the English page. The snapshot overlaps the launch of FeedPulse. Do not add it to FeedPulse visits. No historical location data was available. The approximate 90% China and 10% Singapore split illustrates the owner's description and is kept separate from observed regional traffic. Changing the view never records a visit.

The default map labels the estimated split of the snapshot directly on China and Singapore. Rounded totals add up to the two page readings. All other regions have no historical data.

## Browser preference

Open `/visitor-settings/` on this site and choose to exclude the browser before visiting the homepage. The preference applies to this browser profile and site ID. It skips both the FeedPulse tracking pixel and the Vercount script on subsequent visits. Only the public aggregate is requested from FeedPulse. Vercount's live page total is hidden for excluded browsers. Revisit the same settings page to restore collection. The settings page has no analytics and never changes the preference on its own.

## Verification

Run `node --test _visitor-map/test.mjs` with Node 22 or newer. The tests use mock requests. On a local development origin the production code draws the base map without sending visit data. After publishing, verify that a regular visit to the homepage appears on the dashboard and that visiting the English homepage in the same tab does not increment it again.

## Visitor map geometry

Made with [Natural Earth](https://www.naturalearthdata.com/about/terms-of-use/). The [1:110m country boundaries](https://www.naturalearthdata.com/downloads/110m-cultural-vectors/110m-admin-0-countries/) and additional 1:50m map units are public-domain geographic data. Source files come from [Natural Earth vector v5.1.2](https://github.com/nvkelso/natural-earth-vector/tree/v5.1.2/geojson). No traffic data, visitor coordinates or personal information are included.

The only runtime asset is `world.json`. The object keys are 249 ISO 3166-1 alpha-2 codes and the widely used code XK. Each value has an SVG path `d` and an approximate regional label point `x,y`. Draw the paths with `fill-rule="evenodd"` and `viewBox="0 0 1000 440"`. Equirectangular projection uses `x = (longitude + 180) * 1000 / 360` and `y = (88 - latitude) * 1000 / 360`. Locations below the effective map resolution can have an empty path. Use the anchor for a marker in that case. Very small neighboring markers can overlap.

Work in `_visitor-map/` and copy the generated `world.json` into `assets/visitor-map/`. Run `python3 build_world.py` offline with both original GeoJSON files next to the script, or `python3 build_world.py --fetch` to fetch missing files from the pinned tag during generation. SHA-256 digests are checked before use. No Python packages are required. The script quantizes points and simplifies shared borders together. French Guiana and Svalbard have separate codes. Northern Cyprus and Somaliland are grouped with CY and SO. The Antarctic landmass is omitted at this latitude cutoff. See the script for approximate fallback labels such as Gibraltar and the [Midway Islands](https://earthquake.usgs.gov/monitoring/operations/stations/IU/MIDW/).
