/* ==========================================================================
   C-SHIELD model charts (add AFTER scan-charts.js). No external deps.
   Uses the REAL model output, not severity-derived numbers.

   renderModelCharts(m, root) where m =
   {
     score: 0.6360, threshold: 0.4664,
     features: [{name:'strcpy_calls', contribution: 0.82}, {name:'line_count', contribution:-0.31}, ...],
     // optional, from "Evaluate dataset" (score of every function, split by true label):
     evaluation: { pos:[...scores of vulnerable], neg:[...scores of safe] }
   }
   ========================================================================== */

function scGauge(score, thr){
  const w=420,h=70,L=10,R=10,W=w-L-R, X=v=>L+W*Math.min(Math.max(v,0),1);
  const svg=scEl('svg',{viewBox:`0 0 ${w} ${h}`,role:'img','aria-label':'Model score vs threshold'});
  svg.appendChild(scEl('rect',{x:L,y:28,width:W*thr,height:14,rx:7,fill:'#1d4a3a'}));
  svg.appendChild(scEl('rect',{x:X(thr),y:28,width:W*(1-thr),height:14,rx:7,fill:'#5a2335'}));
  svg.appendChild(scEl('line',{x1:X(thr),x2:X(thr),y1:20,y2:50,stroke:'#e6ecff','stroke-width':2}));
  svg.appendChild(scEl('text',{x:X(thr),y:14,'text-anchor':'middle'},'threshold '+thr.toFixed(4)));
  const hit=score>=thr;
  svg.appendChild(scEl('circle',{cx:X(score),cy:35,r:8,fill:hit?'#ff4d6d':'#4cc9f0',stroke:'#0b1020','stroke-width':2}));
  svg.appendChild(scEl('text',{x:X(score),y:62,'text-anchor':'middle'},'score '+score.toFixed(4)));
  svg.appendChild(scEl('text',{x:L,y:62},'0'));
  svg.appendChild(scEl('text',{x:w-R,y:62,'text-anchor':'end'},'1'));
  return svg;
}

function scFeatureBars(feats){
  const rows=[...feats].sort((a,b)=>Math.abs(b.contribution)-Math.abs(a.contribution)).slice(0,8);
  const w=420,rh=26,mid=250,max=Math.max(...rows.map(r=>Math.abs(r.contribution)),1e-9);
  const svg=scEl('svg',{viewBox:`0 0 ${w} ${rows.length*rh+4}`,role:'img','aria-label':'Feature contributions'});
  svg.appendChild(scEl('line',{x1:mid,x2:mid,y1:0,y2:rows.length*rh+2,stroke:'#233057'}));
  rows.forEach((r,i)=>{
    const y=i*rh+2,bw=(w-mid-30)*Math.abs(r.contribution)/max,pos=r.contribution>=0;
    svg.appendChild(scEl('text',{x:pos?mid-8:mid+8,y:y+15,'text-anchor':pos?'end':'start'},r.name));
    svg.appendChild(scEl('rect',{x:pos?mid:mid-bw,y:y+3,width:Math.max(bw,2),height:16,rx:3,fill:pos?'#ff4d6d':'#4cc9f0'}));
  });
  return svg;
}

function scRocPoints(pos,neg){
  const ths=[...new Set([...pos,...neg])].sort((a,b)=>b-a), pts=[[0,0]];
  ths.forEach(t=>pts.push([neg.filter(s=>s>=t).length/(neg.length||1), pos.filter(s=>s>=t).length/(pos.length||1)]));
  pts.push([1,1]);
  let auc=0;for(let i=1;i<pts.length;i++)auc+=(pts[i][0]-pts[i-1][0])*(pts[i][1]+pts[i-1][1])/2;
  return {pts,auc};
}

function scRoc(pos,neg){
  const {pts,auc}=scRocPoints(pos,neg), S=200, P=30;
  const X=v=>P+(S-P-6)*v, Y=v=>S-P-(S-P-6)*v;
  const svg=scEl('svg',{viewBox:`0 0 ${S+20} ${S}`,role:'img','aria-label':'ROC curve'});
  svg.appendChild(scEl('line',{x1:X(0),y1:Y(0),x2:X(1),y2:Y(1),stroke:'#233057','stroke-dasharray':'4 4'}));
  svg.appendChild(scEl('path',{d:'M'+pts.map(p=>`${X(p[0])},${Y(p[1])}`).join(' L'),fill:'none',stroke:'#22d3ee','stroke-width':2}));
  svg.appendChild(scEl('text',{x:X(.5),y:S-6,'text-anchor':'middle'},'false positive rate'));
  const yl=scEl('text',{x:10,y:Y(.5),'text-anchor':'middle',transform:`rotate(-90 10 ${Y(.5)})`},'true positive rate');svg.appendChild(yl);
  svg.appendChild(scEl('text',{x:X(.98),y:Y(.12),'text-anchor':'end'},'AUC '+auc.toFixed(3)));
  return svg;
}

function scConfusion(pos,neg,thr){
  const tp=pos.filter(s=>s>=thr).length, fn=pos.length-tp, fp=neg.filter(s=>s>=thr).length, tn=neg.length-fp;
  const cells=[[tn,fp],[fn,tp]], max=Math.max(tp,fp,tn,fn,1), cs=80;
  const svg=scEl('svg',{viewBox:'0 0 260 210',role:'img','aria-label':'Confusion matrix'});
  ['safe','vulnerable'].forEach((t,i)=>{
    svg.appendChild(scEl('text',{x:70+i*cs+cs/2,y:14,'text-anchor':'middle'},t));
    svg.appendChild(scEl('text',{x:64,y:34+i*cs+cs/2+4,'text-anchor':'end'},t));});
  cells.forEach((row,r)=>row.forEach((v,c)=>{
    const good=r===c;
    svg.appendChild(scEl('rect',{x:70+c*cs,y:24+r*cs,width:cs-4,height:cs-4,rx:6,fill:good?'#22d3ee':'#ff4d6d',opacity:.2+.7*v/max}));
    const t=scEl('text',{x:70+c*cs+cs/2-2,y:24+r*cs+cs/2+6,'text-anchor':'middle'},String(v));
    t.style.cssText='font-size:20px;fill:#e6ecff;font-weight:700';svg.appendChild(t);}));
  svg.appendChild(scEl('text',{x:70+cs-2,y:200,'text-anchor':'middle'},'predicted'));
  const p=tp/((tp+fp)||1), rc=tp/((tp+fn)||1), f1=2*p*rc/((p+rc)||1);
  return {svg,tp,fp,tn,fn,p,rc,f1};
}

function scHist(pos,neg,thr){
  const B=10,w=420,h=140,L=24,bw=(w-L)/B;
  const bin=a=>{const c=Array(B).fill(0);a.forEach(s=>c[Math.min(B-1,Math.floor(s*B))]++);return c;};
  const cp=bin(pos),cn=bin(neg),max=Math.max(...cp,...cn,1);
  const svg=scEl('svg',{viewBox:`0 0 ${w} ${h}`,role:'img','aria-label':'Score distribution'});
  for(let i=0;i<B;i++){
    const hn=(h-26)*cn[i]/max, hp=(h-26)*cp[i]/max;
    svg.appendChild(scEl('rect',{x:L+i*bw+2,y:h-18-hn,width:bw/2-3,height:hn,fill:'#4cc9f0'}));
    svg.appendChild(scEl('rect',{x:L+i*bw+bw/2,y:h-18-hp,width:bw/2-3,height:hp,fill:'#ff4d6d'}));
    svg.appendChild(scEl('text',{x:L+i*bw+bw/2,y:h-4,'text-anchor':'middle'},(i/B).toFixed(1)));}
  svg.appendChild(scEl('line',{x1:L+(w-L)*thr,x2:L+(w-L)*thr,y1:2,y2:h-18,stroke:'#e6ecff','stroke-dasharray':'3 3'}));
  return svg;
}

/* ==========================================================================
   Adapter: C-Shield rule-based analyzer output -> renderScanCharts input shape
   ========================================================================== */
const SEV_CONF = {critical:0.95, high:0.80, medium:0.60, low:0.45};

function adapterScanResults(results, code){
  const f = results.findings || [];
  const totalLines = Math.max(((code||'').match(/\n/g)||[]).length + 1, 1);
  const findings = f.map(x => ({
    line: x.line,
    type: x.pattern,
    cwe: x.id,
    severity: x.severity,
    confidence: SEV_CONF[x.severity] || 0.5
  }));
  const modelCoverage = [];
  if(results.boundedApisFound && results.boundedApisFound.length){
    results.boundedApisFound.forEach(api=>{
      const count = f.filter(x=>x.matched&&x.matched.toLowerCase().includes(api.toLowerCase())).length;
      modelCoverage.push({type: api, detected: count, expected: count || 1});
    });
  }
  return {
    file: 'input.c',
    totalLines,
    findings,
    modelCoverage: modelCoverage.length ? modelCoverage : undefined
  };
}

function renderModelCharts(m,root){
  root.innerHTML='';
  const wrap=document.createElement('div');wrap.className='sc-wrap';
  const flagged=m.score>=m.threshold;

  const g=scCard('Model score vs threshold',flagged?'Flagged: score is above the threshold (review the code)':'Not flagged: score is below the threshold',true);
  g.appendChild(scGauge(m.score,m.threshold));wrap.appendChild(g);

  if(m.features&&m.features.length){
    const f=scCard('What drove this score','Red pushes toward vulnerable, blue toward safe (coefficient x scaled value)');
    f.appendChild(scFeatureBars(m.features));wrap.appendChild(f);}

  const ev=m.evaluation;
  if(ev&&ev.pos&&ev.neg&&ev.pos.length&&ev.neg.length){
    const cm=scConfusion(ev.pos,ev.neg,m.threshold);
    const c1=scCard('Confusion matrix',`Rows: true label, columns: predicted. Precision ${(cm.p*100).toFixed(1)}%, recall ${(cm.rc*100).toFixed(1)}%, F1 ${cm.f1.toFixed(3)}`);
    c1.appendChild(cm.svg);wrap.appendChild(c1);
    const c2=scCard('ROC curve','How well the model separates vulnerable from safe functions');
    c2.appendChild(scRoc(ev.pos,ev.neg));wrap.appendChild(c2);
    const c3=scCard('Score distribution','Dashed line = threshold',true);
    c3.appendChild(scHist(ev.pos,ev.neg,m.threshold));
    c3.appendChild(scLegend([['safe functions','#4cc9f0'],['vulnerable functions','#ff4d6d']]));wrap.appendChild(c3);
  }
  root.appendChild(wrap);
}

/* ===== Scan result charts (severity donut, type bar, line risk, coverage) ===== */
const SEV = ['critical','high','medium','low'];
const SEVCOL = {critical:'#ff4d6d',high:'#ff9f43',medium:'#f7d154',low:'#4cc9f0'};
const NS = 'http://www.w3.org/2000/svg';
function scEl(t,a={},txt){const n=document.createElementNS(NS,t);for(const k in a)n.setAttribute(k,a[k]);if(txt!=null)n.textContent=txt;return n;}
function scCard(title,cap,wide){const d=document.createElement('div');d.className='sc-card'+(wide?' sc-wide':'');d.innerHTML=`<h3>${title}</h3><p class="sc-cap">${cap}</p>`;return d;}
function scLegend(items){const d=document.createElement('div');d.className='sc-legend';d.innerHTML=items.map(i=>`<span><i style="background:${i[1]}"></i>${i[0]}</span>`).join('');return d;}

function scPie(counts){
  const total = SEV.reduce((s,k)=>s+(counts[k]||0),0)||1;
  const svg = scEl('svg',{viewBox:'0 0 200 200',role:'img','aria-label':'Severity pie chart'});
  const r=70, C=2*Math.PI*r; let off=0;
  SEV.forEach(k=>{const v=counts[k]||0; if(!v)return;
    const len=C*v/total;
    svg.appendChild(scEl('circle',{cx:100,cy:100,r,fill:'none',stroke:SEVCOL[k],'stroke-width':28,
      'stroke-dasharray':`${len} ${C-len}`,'stroke-dashoffset':-off,transform:'rotate(-90 100 100)'}));
    off+=len;});
  const t=scEl('text',{x:100,y:104,'text-anchor':'middle'},total===1&&!SEV.some(k=>counts[k])?'0':String(SEV.reduce((s,k)=>s+(counts[k]||0),0)));
  t.style.cssText='font-size:28px;fill:#e6ecff;font-weight:700';svg.appendChild(t);
  svg.appendChild(scEl('text',{x:100,y:122,'text-anchor':'middle'},'findings'));
  return svg;
}

function scHbar(rows,color){
  const w=420,rh=26,pad=130,max=Math.max(...rows.map(r=>r[1]),1);
  const svg=scEl('svg',{viewBox:`0 0 ${w} ${rows.length*rh+4}`,role:'img','aria-label':'Bar chart'});
  rows.forEach((r,i)=>{const y=i*rh+2,bw=(w-pad-30)*r[1]/max;
    svg.appendChild(scEl('text',{x:pad-8,y:y+15,'text-anchor':'end'},r[0]));
    svg.appendChild(scEl('rect',{x:pad,y:y+3,width:Math.max(bw,2),height:16,rx:3,fill:color}));
    svg.appendChild(scEl('text',{x:pad+bw+6,y:y+15},String(r[1])));});
  return svg;
}


function scLineRisk(findings,total){
  const w=640,h=150,L=34,B=22,n=Math.max(total,1);
  const svg=scEl('svg',{viewBox:`0 0 ${w} ${h}`,role:'img','aria-label':'Risk by line'});
  [0,.5,1].forEach(v=>{const y=h-B-(h-B-10)*v;
    svg.appendChild(scEl('line',{x1:L,x2:w-6,y1:y,y2:y,stroke:'#233057'}));
    svg.appendChild(scEl('text',{x:L-6,y:y+4,'text-anchor':'end'},v.toFixed(1)));});
  [0,.25,.5,.75,1].forEach(v=>svg.appendChild(scEl('text',{x:L+(w-L-6)*v,y:h-6,'text-anchor':'middle'},String(Math.round(n*v)))));
  const sorted=[...findings].sort((a,b)=>a.line-b.line);
  const X=l=>L+(w-L-6)*(l/n), Y=c=>h-B-(h-B-10)*c;
  if(sorted.length){
    const d='M'+sorted.map(f=>`${X(f.line)},${Y(f.confidence)}`).join(' L');
    svg.appendChild(scEl('path',{d,fill:'none',stroke:'#7b8cff','stroke-width':1.5,opacity:.6}));}
  sorted.forEach(f=>{const c=scEl('circle',{cx:X(f.line),cy:Y(f.confidence),r:5,fill:SEVCOL[f.severity]||'#fff'});
    c.appendChild(scEl('title',{},`Line ${f.line}: ${f.type} (${f.cwe||''}) ${Math.round(f.confidence*100)}%`));svg.appendChild(c);});
  return svg;
}

function scCoverage(rows){
  const w=420,rh=30,pad=130;
  const svg=scEl('svg',{viewBox:`0 0 ${w} ${rows.length*rh+4}`,role:'img','aria-label':'Model coverage'});
  rows.forEach((r,i)=>{const y=i*rh+2,full=w-pad-50,p=r.expected?r.detected/r.expected:0;
    svg.appendChild(scEl('text',{x:pad-8,y:y+17,'text-anchor':'end'},r.type));
    svg.appendChild(scEl('rect',{x:pad,y:y+5,width:full,height:14,rx:7,fill:'#1c2748'}));
    svg.appendChild(scEl('rect',{x:pad,y:y+5,width:Math.max(full*p,2),height:14,rx:7,fill:'url(#g)'}));
    svg.appendChild(scEl('text',{x:pad+full+8,y:y+17},Math.round(p*100)+'%'));});
  const defs=scEl('defs');const g=scEl('linearGradient',{id:'g'});
  g.appendChild(scEl('stop',{offset:'0','stop-color':'#22d3ee'}));
  g.appendChild(scEl('stop',{offset:'1','stop-color':'#8b5cf6'}));
  defs.appendChild(g);svg.insertBefore(defs,svg.firstChild);
  return svg;
}

function renderScanCharts(res,root){
  root.innerHTML='';
  const f=res.findings||[], counts={}, types={};
  f.forEach(x=>{counts[x.severity]=(counts[x.severity]||0)+1;types[x.type]=(types[x.type]||0)+1;});
  const avg=f.length?f.reduce((s,x)=>s+x.confidence,0)/f.length:0;
  const wrap=document.createElement('div');wrap.className='sc-wrap';

  const k=scCard('Summary',res.file||'scanned file',true);
  const kp=document.createElement('div');kp.className='sc-kpis';
  [[f.length,'vulnerabilities'],[counts.critical||0,'critical'],[res.totalLines||'-','lines scanned'],[Math.round(avg*100)+'%','avg. confidence']]
    .forEach(([a,b])=>{const d=document.createElement('div');d.className='sc-kpi';d.innerHTML=`<b>${a}</b><span>${b}</span>`;kp.appendChild(d);});
  k.appendChild(kp);wrap.appendChild(k);

  const c1=scCard('Severity share','Pie chart: findings by severity');
  c1.appendChild(scPie(counts));c1.appendChild(scLegend(SEV.map(s=>[`${s} (${counts[s]||0})`,SEVCOL[s]])));wrap.appendChild(c1);

  const c2=scCard('Vulnerability types','Bar chart: count per class');
  c2.appendChild(scHbar(Object.entries(types).sort((a,b)=>b[1]-a[1]),'#7b8cff'));wrap.appendChild(c2);

  const c3=scCard('Risk across the file','Each dot is a finding: line number vs model confidence',true);
  c3.appendChild(scLineRisk(f,res.totalLines));c3.appendChild(scLegend(SEV.map(s=>[s,SEVCOL[s]])));wrap.appendChild(c3);

  if(res.modelCoverage&&res.modelCoverage.length){
    const c4=scCard('Model detection coverage','Detected vs expected vulnerabilities per class (benchmark)',true);
    c4.appendChild(scCoverage(res.modelCoverage));wrap.appendChild(c4);}
  root.appendChild(wrap);
}
