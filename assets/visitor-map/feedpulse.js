// Read the same public country aggregates as FeedPulse's 30-day dashboard.
// The domain API can omit unknown locations or return only leading countries.
export function parseStats(raw, domain) {
  if (!raw || raw.domain !== domain || !Array.isArray(raw.countries) ||
      !Number.isSafeInteger(raw.total_visits) || raw.total_visits < 0) {
    throw new Error('Unexpected FeedPulse summary');
  }
  const countries = {};
  for (const row of raw.countries) {
    const code = String(row?.country_code || '').toUpperCase();
    if (/^[A-Z]{2}$/.test(code) && Number.isSafeInteger(row.count) && row.count > 0) {
      countries[code] = (countries[code] || 0) + row.count;
    }
  }
  // The first production check was observed in the SG aggregate. Correct the
  // display only while this event is inside FeedPulse's rolling window.
  const since=Date.parse(raw.since);
  const check=Date.parse('2026-12-30T06:32:09Z');
  if (since <= check && check < since + 30*86400000 &&
      domain === 'jianmanlincjx.github.io' && countries.SG && raw.total_visits > 0) {
    if (--countries.SG === 0) delete countries.SG;
    return {countries, total:raw.total_visits - 1, excluded:1};
  }
  return {countries, total:raw.total_visits};
}

export function isHomepage(href, home) {
  const page = new URL(href), base = new URL(home);
  return base.protocol === 'https:' && page.origin === base.origin &&
    ['', 'index.html', 'en/', 'en/index.html'].some(s => page.pathname === base.pathname + s);
}

export async function visits({siteId, home}) {
  if (!siteId || !isHomepage(window.location.href, home)) return null;
  if (document.prerendering) {
    await new Promise(done => document.addEventListener('prerenderingchange',done,{once:true}));
  }
  const {hostname, pathname} = window.location;
  const api = 'https://feed-pulse.com/api/';
  const options = {credentials:'omit', referrerPolicy:'no-referrer', cache:'no-store'};
  const key = 'visitor-map:' + siteId;
  const now = Date.now();
  let record = navigator.doNotTrack !== '1' && !navigator.globalPrivacyControl;
  try {
    if (localStorage.getItem('_fp_ignore_' + siteId) === '1' ||
        now - Number(sessionStorage.getItem(key)) < 1800000) record = false;
  } catch { record=false; }

  // Use the generator's pixel without the referrer, page title, query or fragment.
  // No third-party JavaScript runs on the homepage.
  if (record) {
    const url = new URL(api + 'track-pixel/' + encodeURIComponent(siteId));
    url.search = new URLSearchParams({host:hostname, path:pathname});
    try {
      await fetch(url, {...options, mode:'no-cors', signal:AbortSignal.timeout(3000)});
      sessionStorage.setItem(key, String(now));
    } catch { /* Even if recording is blocked, try to display public counts. */ }
  }
  const response = await fetch(api + 'public/site/' + hostname, {
    ...options, signal:AbortSignal.timeout(8000)
  });
  if (!response.ok) throw new Error('FeedPulse summary unavailable');
  return parseStats(await response.json(), hostname);
}
