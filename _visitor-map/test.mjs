import {test} from 'node:test';
import assert from 'node:assert/strict';
import {isHomepage, parseStats, visits} from '../assets/visitor-map/feedpulse.js';

import {pastViews, pastTotal, estimatedShares, estimatedViews, mirrorPageViews} from '../assets/visitor-map/history.js';

const domain='jianmanlincjx.github.io';
const home='https://'+domain+'/Jianman-lin.github.io/';
const siteId='test-only';
const raw={domain,total_visits:0,countries:[]};

test('Only the two published landing pages can send statistics',()=>{
  for(const tail of ['','?q=x#visitors','index.html','en/','en/index.html#about']){
    assert.ok(isHomepage(home+tail,home));
  }
  for(const url of ['http://localhost:4000/',home+'other/',home.replace('/Jianman','/Other'),home.replace('https','http')]){
    assert.equal(isHomepage(url,home),false);
  }
});

test('Public totals may include unknown regions, invalid rows never create pins',()=>{
  assert.deepEqual(parseStats(raw,domain),{total:0,countries:{}});
  assert.deepEqual(parseStats({...raw,total_visits:12,countries:[
    {country_code:'sg',count:5},{country_code:'CN',count:4},
    {country_code:'??',count:3},{country_code:'AU',count:-1},null
  ]},domain), {total:12,countries:{SG:5,CN:4}});
  assert.throws(()=>parseStats({...raw,domain:'unrelated.test'},domain));
  assert.throws(()=>parseStats({...raw,total_visits:-1},domain));
  assert.throws(()=>parseStats({detail:'Unknown site'},domain));
});

test('No preview traffic, redacted pixel and deduplication across languages',async t=>{
  // Never talk to the network in tests.
  const requests=[];
  t.mock.method(globalThis,'fetch',async(url,options)=>{
    requests.push({url:new URL(url),options});
    return {ok:true, json:async()=>raw};
  });
  globalThis.window={location:new URL('http://127.0.0.1:48178/')};
  globalThis.document={prerendering:false};
  const cache=new Map();
  globalThis.sessionStorage={getItem:k=>cache.get(k)||null,setItem:(k,v)=>cache.set(k,v)};
  globalThis.localStorage={getItem:()=>null};
  assert.equal(await visits({home,siteId}),null);
  assert.equal(requests.length,0);
  window.location=new URL(home+'?private=1#about');
  assert.equal(await visits({home,siteId:''}),null);
  await visits({home,siteId});
  window.location=new URL(home+'en/');
  await visits({home,siteId});
  assert.deepEqual(requests.map(r=>r.url.pathname),['/api/track-pixel/test-only','/api/public/site/'+domain,'/api/public/site/'+domain]);
  assert.deepEqual([...requests[0].url.searchParams],[['host',domain],['path','/Jianman-lin.github.io/']]);
  for(const {url,options} of requests){
    assert.equal(options.referrerPolicy,'no-referrer');
    assert.equal(options.credentials,'omit');
    assert.equal(url.origin,'https://feed-pulse.com');
  }
  for(const [prop,value] of [['globalPrivacyControl',true],['doNotTrack','1']]){
    cache.clear();
    navigator[prop]=value;
    await visits({home,siteId});
    delete navigator[prop];
  }
  assert.equal(requests.length,5);
  assert.ok(requests.slice(3).every(r=>r.url.pathname==='/api/public/site/'+domain));
});


test('Historical estimates describe the snapshot, never live counts',()=>{
  assert.equal(pastTotal,pastViews.root+pastViews.en);
  assert.equal(pastTotal,689);
  assert.deepEqual(estimatedViews,{CN:620,SG:69});
  assert.equal(estimatedViews.CN+estimatedViews.SG,pastTotal);
  assert.equal(Object.values(estimatedShares).reduce((a,b)=>a+b,0),100);
  assert.deepEqual(parseStats(raw,domain),{total:0,countries:{}});
  assert.deepEqual(parseStats({...raw,total_visits:1,countries:[{country_code:'SG',count:1}]},domain),
    {total:1,countries:{SG:1}});
});

test('Footer totals appear only when ready, without a second counter call',t=>{
  let update;
  const footer={textContent:'–'}, label={};
  const target={hidden:true,querySelector:()=>label};
  globalThis.MutationObserver=class {
    constructor(fn){update=fn}
    observe(source){assert.equal(source,footer)}
  };
  t.after(()=>delete globalThis.MutationObserver);
  const requests=t.mock.method(globalThis,'fetch',()=>{throw Error('Unexpected counter request')});
  mirrorPageViews(target,footer);
  assert.equal(target.hidden,true);
  footer.textContent='674';update();
  assert.equal(label.textContent,'674');
  assert.equal(target.hidden,false);
  assert.equal(requests.mock.callCount(),0);
});

test('Remove the confirmed launch check once, only inside the rolling window',()=>{
  const feed={domain,total_visits:3,countries:[{country_code:'SG',count:3}],since:'2026-11-30T06:50:00Z'};
  assert.deepEqual(parseStats(feed,domain),{total:2,countries:{SG:2},excluded:1});
  assert.equal(feed.countries[0].count,3);
  assert.deepEqual(parseStats({...feed,since:'2026-12-30T06:32:10Z'},domain),{total:3,countries:{SG:3}});
  assert.deepEqual(parseStats({...feed,countries:[{country_code:'CN',count:3}]},domain),{total:3,countries:{CN:3}});
  assert.deepEqual(parseStats({...feed,total_visits:1,countries:[{country_code:'SG',count:1}]},domain),{total:0,countries:{},excluded:1});
});

test('Excluded browser reads public statistics without sending a tracking pixel',async t=>{
  const requests=[];
  t.mock.method(globalThis,'fetch',async url=>{
    requests.push(String(url));return {ok:true,json:async()=>raw};
  });
  globalThis.window={location:new URL(home)};
  globalThis.document={prerendering:false};
  globalThis.localStorage={getItem:k=>k==='_fp_ignore_'+siteId?'1':null};
  globalThis.sessionStorage={getItem:()=>null};
  await visits({home,siteId});
  window.location=new URL(home+'en/');
  await visits({home,siteId});
  assert.deepEqual(requests,Array(2).fill('https://feed-pulse.com/api/public/site/'+domain));
});
