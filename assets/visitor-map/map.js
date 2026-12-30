// Country-level totals only. No geolocation, map tile, or external script is needed for rendering.
import {visits} from './feedpulse.js?v=3';
import {pastTotal, estimatedShares, estimatedViews, mirrorPageViews} from './history.js?v=3';

(() => {
  'use strict';
  const root = document.querySelector('[data-atlas]');
  if (!root) return;
  const asset = new URL('world.json',import.meta.url);
  const $ = q => root.querySelector(q);
  const cn = document.documentElement.lang.startsWith('zh');
  const t = (zh, en) => cn ? zh : en;
  const fmt = new Intl.NumberFormat(document.documentElement.lang);
  const names = new Intl.DisplayNames([document.documentElement.lang], { type:'region' });
  const status = $('.atlas-status'), select = $('select'), tip = $('.atlas-tip');
  const stage = $('.atlas-stage'), canvas = $('canvas'), ctx = canvas.getContext('2d');
  const note = $('[data-note]'), readout = $('[data-readout]'), spin = $('.atlas-rotate');
  const modes = [...root.querySelectorAll('[data-view]')];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const tau = Math.PI * 2, rad = tau / 1000, {sin, cos, max, min, round} = Math;
  const limit = (v, lo, hi) => min(hi,max(lo,v));
  let W, H, scale, radius, colors, visitTotal=0;
  let data = [], points = [], globePoints = [], visited = [], index, ready = false, hasStats = false;
  let globe = false, rotating = !reduce.matches, visible = false, frame, last, drag;
  let lon = 105 * Math.PI/180, lat = 18 * Math.PI/180, selected, hovered;
  let estimating=false, recent=null;
  const periods=[...root.querySelectorAll('[data-period]')];
  const pins=[...root.querySelectorAll('[data-place]')];
  const approxViews=iso=>t('约 '+estimatedViews[iso]+' 次','~'+estimatedViews[iso]+' views');
  const canvasLabel=canvas.getAttribute('aria-label');
  const estimateLabel=share=>t('约 '+share+'%','~'+share+'%');
  function description(place){
    if(estimating)return place.name+(place.count?' · '+approxViews(place.iso)+t('（估算）',' (estimate)'):'');
    return place.name+(hasStats||place.count?' · '+fmt.format(place.count)+t(' 次访问',place.count===1?' visit':' visits'):'');
  }
  const circle = (g,x,y,r) => {g.beginPath();g.arc(x,y,r,0,tau);g.fill();};
  const spherical = (x,y) => {
    const az = (x-500)*rad, el = (88/360*1000-y)*rad;
    return [sin(az)*cos(el),sin(el),cos(az)*cos(el)];
  };

  // Rasterize boundaries once for country picking and a regular dot grid.
  function prepare(shapes) {
    const mask = document.createElement('canvas');
    mask.width = 2000; mask.height = 880;
    const brush = mask.getContext('2d',{willReadFrequently:true});
    brush.scale(2,2);
    data = Object.entries(shapes).map(([iso,p],i) => {
      const path = new Path2D(p.d);
      brush.fillStyle = 'rgb('+(i+1)+',0,0)';
      brush.fill(path,'evenodd');
      return {...p,iso,name:names.of(iso)||iso,path,count:0,level:0,unit:spherical(p.x,p.y)};
    });
    for(const pin of pins){
      const place=data.find(p=>p.iso===pin.dataset.place);
      const count=document.createElement('strong');
      count.textContent=approxViews(place.iso);
      pin.append(place.name,' ',count);
      pin.setAttribute('aria-label',place.name+' · '+count.textContent+t('（历史估算）',' (historical estimate)'));
      pin.onclick=()=>choose(place);
    }
    index = brush.getImageData(0,0,2000,880).data;
    for(let y=3; y<440; y+=4.65){
      for(let x=2.5; x<1000; x+=4.65){
        const place = at(x,y);
        if(place)points.push({x,y,place});
      }
      // Near the poles, sample fewer dots to keep their spacing consistent on the sphere.
      const step=4.65/cos((88/360*1000-y)*rad);
      for(let x=step/2;x<1000;x+=step){
        const place=at(x,y);
        if(place)globePoints.push({unit:spherical(x,y),place});
      }
    }
    const sorted = [...data].sort((a,b)=>a.name.localeCompare(b.name,document.documentElement.lang));
    for(const place of sorted)select.add(new Option(place.name,place.iso));
  }
  function at(x,y){
    if(x<0||y<0||x>=1000||y>=440)return null;
    const id = 4*(Math.floor(2*y)*2000+Math.floor(2*x));
    return index[id+3]>160 ? data[index[id]-1] : null;
  }
  function theme(){
    const styles=getComputedStyle(root);
    const color=k=>styles.getPropertyValue('--'+k).trim();
    colors={sea:color('sea'),land:color('land'),grid:color('grid'),accent:color('highlight'),halo:color('halo')};
    draw();
  }
  function resize(){
    const dpr=min(2,devicePixelRatio||1);
    W=canvas.clientWidth;H=canvas.clientHeight;
    if(!W || !H)return;
    canvas.width=round(W*dpr);canvas.height=round(H*dpr);
    ctx.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);
    scale=min(W/1034,H/456);radius=min(W,H)*.449;
    theme();
  }
  function drawGrid() {
    ctx.strokeStyle=colors.grid;ctx.lineWidth=.82;ctx.beginPath();
    if(globe){
      const light=ctx.createRadialGradient(-radius*.32,-radius*.45,0,0,0,radius);
      light.addColorStop(0,colors.sea);light.addColorStop(.84,colors.sea);light.addColorStop(1,colors.grid);
      ctx.fillStyle=light;circle(ctx,0,0,radius);ctx.stroke();
      ctx.beginPath();
      for(let a=0;a<Math.PI/2;a+=Math.PI/6){
        ctx.moveTo(sin(a)*radius,0);ctx.ellipse(0,0,max(.1,Math.abs(sin(a))*radius),radius,0,0,tau);
      }
      for(let a=-2;a<=2;a++){
        const y=sin(a*Math.PI/6)*radius,x=cos(a*Math.PI/6)*radius;
        ctx.moveTo(-x,y);ctx.lineTo(x,y);
      }
    }else{
      ctx.setLineDash([2,5]);
      for(let a=-5;a<=5;a++){
        const x=a*1000/12*scale;
        ctx.moveTo(x,-H/2);ctx.lineTo(x,H/2);
      }
      for(let a=-2;a<=2;a++){
        const y=(24.44+a*1000/12)*scale;
        ctx.moveTo(-W/2,y);ctx.lineTo(W/2,y);
      }
    }
    ctx.stroke();ctx.setLineDash([]);
  }
  function draw(){
    if(!ready||!W||!H)return;
    ctx.clearRect(0,0,W,H);ctx.save();ctx.translate(W/2,H/2);drawGrid();
    const current=hovered||selected;
    const a=cos(lon),b=sin(lon),c=cos(lat),d=sin(lat);
    function project(p){
      if(!globe)return [(p.x-500)*scale,(p.y-220)*scale];
      const [x,y,z]=p.unit, front=b*x+a*z;
      return c*front+d*y<=0 ? null : [(a*x-b*z)*radius,(d*front-c*y)*radius];
    }
    if(!globe){
      ctx.save();ctx.scale(scale,scale);ctx.translate(-500,-220);
      for(const place of data){
        if(!place.count && place!==current)continue;
        ctx.globalAlpha=place===current ? .28 : .065+place.level*.24;
        ctx.fillStyle=colors.accent;ctx.fill(place.path,'evenodd');
      }
      ctx.restore();
    }
    const dotR=globe?max(.69,radius*.0098):max(.53,scale*1.61);
    for(const p of globe?globePoints:points){
      const xy=project(p); if(!xy)continue;
      const lit=p.place.count>0||p.place===current;
      ctx.fillStyle=lit?colors.accent:colors.land;
      ctx.globalAlpha=lit||!globe ? 1 : .87;
      circle(ctx,xy[0],xy[1],dotR);
    }
    ctx.globalAlpha=1;
    for(const p of visited)p.hit=null;
    const markers=current?[...visited.filter(p=>p!==current),current]:visited;
    for(const p of markers){
      const xy=project(p);if(!xy)continue;
      const [x,y]=xy,r=(p===current?6:2.6+p.level*3.5)*limit(W/780,.64,1.18);
      if(p.count)p.hit={x,y,r};
      ctx.fillStyle=colors.halo;ctx.globalAlpha=.58;circle(ctx,x,y,r*1.94);
      ctx.globalAlpha=1;ctx.fillStyle=colors.sea;circle(ctx,x,y,r+1.55);
      ctx.fillStyle=colors.accent;circle(ctx,x,y,r);
    }
    ctx.restore();
    for(const pin of pins){
      const hit=estimating&&visited.find(p=>p.iso===pin.dataset.place)?.hit;
      pin.hidden=!hit;
      if(!hit)continue;
      const x=W/2+hit.x,y=H/2+hit.y;
      const above=pin.dataset.place==='CN'?y>40:y>H-40;
      pin.classList.toggle('is-above',above);
      pin.style.left=x+'px';
      pin.style.top=y+'px';
      pin.style.setProperty('--offset', (limit(x,67,W-67)-x)+'px');
    }
  }
  function pick(x,y){
    // Markers on the far side of the globe should never receive clicks.
    let near=null,best=Infinity;
    for(const p of visited){
      if(!p.hit)continue;
      const dist=Math.hypot(p.hit.x-x,p.hit.y-y);
      if(dist<best && dist<p.hit.r+4){best=dist;near=p;}
    }
    if(near)return near;
    let px=500+x/scale, py=220+y/scale;
    if(globe){
      const a=x/radius,b=-y/radius,zz=1-a*a-b*b;
      if(zz<0)return null;
      const z=Math.sqrt(zz),dy=b*cos(lat)+z*sin(lat),dz=z*cos(lat)-b*sin(lat);
      px=(2500+(lon+Math.atan2(a,dz))/rad)%1000;
      py=88/360*1000-Math.asin(limit(dy,-1,1))/rad;
    }
    return at(px,py);
  }
  function message(){
    if(estimating&&selected){
      readout.textContent=selected.count?t('估计占比 '+estimateLabel(selected.count),'Estimated share '+estimateLabel(selected.count)):t('无历史地区数据','No historical data');
      return;
    }
    if(selected&&selected.count&&visitTotal){
      const percent=new Intl.NumberFormat(document.documentElement.lang,{style:'percent',maximumFractionDigits:1}).format(selected.count/visitTotal);
      readout.textContent=t('占总访问量的 '+percent,percent+' of visits');
      return;
    }
    if(selected&&hasStats){
      readout.textContent=t('暂无访问记录','No visits recorded');
      return;
    }
    readout.textContent=globe?
      t('左右拖动旋转地球','Drag to rotate'):
      t('轻点地图查看地区','Select a region on the map');
  }
  function animate(now){
    if(last&&now-last>=42){
      lon=(lon+min(100,now-last)*.00015)%tau;last=now;draw();
    }else if(!last)last=now;
    frame=requestAnimationFrame(animate);
  }
  function sync(){
    cancelAnimationFrame(frame);last=0;
    spin.hidden=!globe;
    spin.setAttribute('aria-pressed',String(rotating));
    spin.title=rotating?t('暂停旋转','Pause rotation'):t('自动旋转','Rotate globe');
    spin.setAttribute('aria-label',spin.title);
    if(globe&&visible&&rotating&&!document.hidden&&!drag&&!hovered)frame=requestAnimationFrame(animate);
  }
  function center(p){
    lon=(p.x-500)*rad;lat=limit((1000*88/360-p.y)*rad,-1.32,1.32);rotating=false;
  }
  function choose(p){
    selected=p;select.value=p?.iso||'';
    if(globe&&p)center(p);
    tip.hidden=true;hovered=null;
    message();sync();draw();
  }
  function canvasPoint(e){
    const r=canvas.getBoundingClientRect();
    return [e.clientX-r.left-W/2,e.clientY-r.top-H/2];
  }
  function clearHover(){
    tip.hidden=true;hovered=null;sync();draw();
  }
  function listen(){
    modes.forEach(button=>button.onclick=()=>{
      globe=button.dataset.view==='globe';
      root.classList.toggle('is-globe',globe);
      modes.forEach(b=>b.setAttribute('aria-pressed',String(button===b)));
      if(selected&&globe)center(selected);
      message();resize();sync();
    });
    spin.onclick=()=>{rotating=!rotating;sync();};
    select.onchange=()=>choose(data.find(p=>p.iso===select.value));
    canvas.onpointerdown=e=>{
      if(e.button!==0||!e.isPrimary)return;
      drag={x:e.clientX,y:e.clientY,lon,lat,moved:false};
      canvas.setPointerCapture(e.pointerId);clearHover();
    };
    canvas.onpointermove=e=>{
      if(!e.isPrimary)return;
      if(drag){
        const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
        if(Math.hypot(dx,dy)>4)drag.moved=true;
        if(globe&&drag.moved){
          rotating=false;lon=(drag.lon-dx/radius)%tau;
          lat=limit(drag.lat+dy/radius,-1.32,1.32);draw();
        }
      }else if(e.pointerType!=='touch'){
        const [x,y]=canvasPoint(e),place=pick(x,y);
        if(place!==hovered){
          hovered=place;sync();draw();tip.hidden=!place;
          if(place)tip.textContent=description(place);
        }
        if(place){
          tip.style.left=limit(x+W/2-tip.offsetWidth/2,4,W-4-tip.offsetWidth)+'px';
          tip.style.top=(y+H/2<tip.offsetHeight+18?y+H/2+12:y+H/2-tip.offsetHeight-12)+'px';
        }
      }
    };
    canvas.onpointerup=e=>{
      if(!drag||!e.isPrimary)return;
      if(!drag.moved)choose(pick(...canvasPoint(e)));
      drag=null;sync();
    };
    canvas.onpointercancel=()=>{drag=null;clearHover();};
    canvas.onpointerleave=clearHover;
    new ResizeObserver(resize).observe(stage);
    new MutationObserver(theme).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
    new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync();}).observe(stage);
    document.addEventListener('visibilitychange',sync);
    reduce.addEventListener('change',()=>{rotating=!reduce.matches;sync();});
  }
  function showPeriod(estimate){
    estimating=estimate;
    root.classList.toggle('is-estimate',estimate);
    periods.forEach(b=>b.setAttribute('aria-pressed',String((b.dataset.period==='estimate')===estimate)));
    $('.atlas-history').hidden=!estimate;
    $('[data-history-note]').hidden=!estimate;
    note.hidden=estimate;
    $('[data-coverage]').hidden=estimate;
    canvas.setAttribute('aria-label',estimate?t('历史浏览地区分布估算','Estimated historical distribution of views'):canvasLabel);
    const counts=estimate?estimatedShares:recent?.countries;
    const total=estimate?pastTotal:recent?.total;
    for(const p of data){
      p.count=counts?.[p.iso]||0;
      p.level=0;
    }
    visited=data.filter(p=>p.count).sort((a,b)=>b.count-a.count);
    visitTotal=estimate?0:total;
    hasStats=!estimate&&total===visited.reduce((sum,p)=>sum+p.count,0);
    for(const p of visited)p.level=estimate?Math.sqrt(p.count/100):Math.log1p(p.count)/Math.log1p(visited[0].count);
    status.hidden=Boolean(total);
    $('.atlas-numbers').hidden=!total;
    if(total){
      $('[data-total]').textContent=fmt.format(total);
      $('[data-total-label]').textContent=estimate?t('次历史浏览','historical page views'):t('次访问',total===1?'visit':'visits');
      $('[data-regions]').textContent=fmt.format(visited.length);
      $('[data-region-label]').textContent=hasStats?
        t('个国家和地区',visited.length===1?'country or region':'countries & regions'):
        t('个地区已标注',visited.length===1?'region mapped':'regions mapped');
    }
    $('.atlas-key').hidden=estimate||visited.length<2;
    const top=$('.atlas-rank');
    top.replaceChildren();
    for(const p of visited.slice(0,5)){
      const item=document.createElement('button'),label=document.createElement('span'),value=document.createElement('strong');
      item.type='button';label.textContent=p.name;
      value.textContent=estimate?estimateLabel(p.count):fmt.format(p.count);
      item.style.setProperty('--share',(estimate?p.count:100*p.count/visited[0].count)+'%');
      item.title=description(p);item.append(label,value);item.onclick=()=>choose(p);top.append(item);
    }
    top.hidden=!visited.length;
    const places=new Map(data.map(p=>[p.iso,p]));
    for(const option of select.options){
      const p=places.get(option.value);
      if(p)option.textContent=p.count?description(p):p.name;
    }
    choose(null);
  }
  function credit(){
    const add=(href,text)=>{
      const a=document.createElement('a');
      a.href=href;a.textContent=text;a.rel='noopener noreferrer';a.target='_blank';
      note.append(a);
    };
    add('https://feed-pulse.com/site/'+new URL(root.dataset.home).hostname,t('近 30 天统计','Last 30 days'));
    if(recent?.excluded)note.append(t('（地图已扣除上线测试）',' (launch test excluded on map)'));
    note.append(' · ');
    add('https://feed-pulse.com/privacy',t('FeedPulse 根据 IP 估算地区，不保存原始 IP。','FeedPulse estimates regions from IP addresses and discards the raw IP.'));
  }
  async function load(){
    try{
      const response=await fetch(asset);
      if(!response.ok)throw Error();
      prepare(await response.json());
      ready=true;listen();resize();message();sync();
    }catch{
      status.textContent=t('地图暂时无法加载','Map unavailable');stage.hidden=true;
      $('.atlas-mode').hidden=$('.atlas-bottom').hidden=true;return;
    }
    mirrorPageViews($('.atlas-page-views'),document.getElementById('vercount_value_page_pv'));
    $('.atlas-period').hidden=false;
    periods.forEach(button=>button.onclick=()=>showPeriod(button.dataset.period==='estimate'));
    showPeriod(true);
    try{
      recent=await visits(root.dataset);
      if(!recent){
        status.textContent=t('地图预览','Map preview');
        note.textContent=t('此页面不记录访问。','Visits on this page are not recorded.');return;
      }
      $('[data-recent-total]').textContent=' · '+fmt.format(recent.total);
      status.textContent=t('近 30 天暂无访问记录','No visits recorded in the last 30 days');
    }catch{
      status.textContent=t('访客统计暂时不可用','Visitor stats unavailable');
    }
    if(!estimating)showPeriod(false);
    credit();
  }
  load();
})();
