(() => {
  const en = document.documentElement.lang === 'en';
  const t = (zh, english) => en ? english : zh;
  const $ = id => document.getElementById(id);
  const fleet = document.body.classList.contains('fleet');
  const buttons = [...document.querySelectorAll('.filters button')];
  const locale = en ? '?lang=en' : '';
  document.querySelectorAll('a[data-study]').forEach(link => {
    link.href = link.dataset.study + locale;
  });
  document.title = document.querySelector('h1 .' + t('zh','en')).textContent + ' · Jianman Lin';
  // Reported outcomes from the discrete-event simulation. Workload gaps are in seconds.
  const periods = [0,1,2,5,10];
  const metrics = [
    {v:[31,24,31,49,64], max:70, name:t('超时任务数','Tasks over 2 h'), note:t('下发两小时后仍未完成的任务数。','Number of tasks still open two hours after release. Lower is better.')},
    {v:[760,677,765,888,984], max:1000, name:t('拖期任务权重之和','Weighted late tasks'), note:t('累加错过各自截止时间的任务权重，紧急任务权重更高。','Sum of priority weights for tasks that missed their individual deadlines. Lower is better.')},
    {v:[3000,2883,2662,2769,2819], max:3120, name:t('工作量差','Workload gap'), note:t('最忙与最闲配送员的累计工作时长之差，按分、秒显示。','Difference between the largest and smallest individual workloads, in minutes and seconds.')}
  ];
  // Fleet types, available aircraft and aircraft used in the model solution.
  const types = [
    ['F8C12Y126',39,0],['F12C0Y132',8,2],['F8C12Y99',9,9],
    ['F12C12Y48',11,11],['F0C0Y72',4,4],['F0C0Y76',38,38],
    ['F12C0Y112',10,10],['F12C30Y117',44,29],['F16C0Y165',48,48]
  ];
  const total = types.reduce((a,r)=>[a[0],a[1]+r[1],a[2]+r[2]],[t('全部机型','All nine types'),0,0]);
  let mode = 0, selected = fleet ? -1 : 1;
  const format = (v,k) => k===2 ? Math.floor(v/60)+':'+String(v%60).padStart(2,'0') : String(v);
  const period = i => i===0 ? t('人工规则','Manual') : periods[i]+t(' 分钟',' min');
  function facts(pairs) {
    const list = document.querySelector('.facts');
    list.replaceChildren();
    for (const [label, value] of pairs) {
      const pair = document.createElement('div');
      pair.className = 'fact';
      const name=document.createElement('dt'), number=document.createElement('dd');
      name.textContent = label; number.textContent = value;
      pair.append(name,number);list.append(pair);
    }
  }
  function summary() {
    const output = $('result');
    output.className = '';
    if (fleet) {
      const [name,available,used] = selected<0 ? total : types[selected];
      $('focus-title').textContent = name;
      output.textContent = (100*used/available).toFixed(2)+'%';
      $('reading').textContent = t('可用的 '+available+' 架飞机中，方案调用了 '+used+' 架。',used+' of '+available+' available aircraft were assigned to flights.');
      facts([[t('可用架数','Available'),available],[t('调用架数','Assigned'),used],[t('未调用架数','Unassigned'),available-used]]);
      $('reset').hidden = selected<0;
    } else {
      const {v,name}=metrics[mode], change=100*(v[selected]-v[0])/v[0];
      $('focus-title').textContent = selected===0 ? t('人工规则基线','Manual baseline') : t('每 '+period(selected)+' 调度一次','Replan every '+period(selected));
      output.textContent = selected===0 ? format(v[0],mode) : (change>0?'+':change<0?'−':'')+Math.abs(change).toFixed(2)+'%';
      output.className = change<0 ? 'good' : change>0 ? 'bad' : '';
      $('reading').textContent = selected===0 ? name+t('，用于比较各调度周期。',' under the manual dispatch rule.') :
        name + t('（对比人工规则）',' vs. manual') + '  '+ format(v[0],mode)+'\u00a0→\u00a0'+format(v[selected],mode);
      facts(metrics.map((m,k)=>[m.name,format(m.v[selected],k)]));
    }
  }
  const bars=(fleet?types:periods).map((item,i)=>{
    const el=document.createElement('button');
    el.type='button';el.className='bar'+(!fleet && !i?' base':'');
    el.innerHTML='<span></span><span class="track" aria-hidden="true"><b></b><i></i></span><span class="value"></span>';
    el.firstChild.textContent=fleet ? item[0] : period(i);
    el.onclick=()=>{selected=i;render()};
    $('bars').append(el);return el;
  });
  function render(){
    buttons.forEach((btn,index)=>btn.setAttribute('aria-pressed',String(mode===index)));
    if(!fleet) $('definition').textContent = metrics[mode].note;
    bars.forEach((row,i)=>{
      row.setAttribute('aria-pressed',String(i===selected));
      const rail=row.querySelector('b'), fill=row.querySelector('i'), val=row.querySelector('.value');
      if(fleet){
        const [,stock,used]=types[i];
        rail.style.width=(mode ? 100 : 100*stock/48)+'%';
        fill.style.width=(100*used/(mode ? stock : 48))+'%';
        val.textContent = mode ? (100*used/stock).toFixed(1)+'%' : used+' / '+stock;
      }else{
        const m=metrics[mode];
        fill.style.width=(100*m.v[i]/m.max)+'%';
        val.textContent=format(m.v[i],mode);
      }
    });
    summary();
  }
  buttons.forEach((btn,index)=>btn.onclick=()=>{ mode=index;render(); });
  if(fleet) $('reset').onclick=()=>{selected=-1;render();buttons[mode].focus()};
  render();
  $('analysis').hidden=false;
})();
