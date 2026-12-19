const LOGOS=window.BC_LOGOS||{};const lg=(t,c="")=>LOGOS[t]?`<span class="lg ${c}"><img src="${LOGOS[t]}" alt="" loading="lazy" onerror="if(!this.dataset.r&&this.src.slice(0,5)!='data:'){this.dataset.r=1;this.src=this.src.split('#')[0]+'&r='+Date.now();return}this.parentNode.classList.add('mono');this.parentNode.textContent='${t}'.slice(0,2)"></span>`:`<span class="lg mono ${c}" aria-hidden="true">${t.replace(/[^A-Z]/g,"").slice(0,2)}</span>`;
const D=window.BC_DATA,has=s=>!!document.querySelector(s);
const $=s=>document.querySelector(s),esc=s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const NAVY="var(--pf)",INK="var(--ink)",MUTE="var(--mute)",LINE="var(--line)",PAL=["var(--ink)"];const cv=n=>getComputedStyle(document.documentElement).getPropertyValue(n).trim();
const pc=(a,b)=>b?((a/b)-1)*100:null;
const fmt=(v,d=2)=>v==null?"n/a":v.toLocaleString("en-US",{minimumFractionDigits:d,maximumFractionDigits:d});
const fp=(v,d=2)=>v==null?'<span class="cap">n/a</span>':`<span class="${v>=0?"up":"dn"}">${v>=0?"+":""}${fmt(v,Math.abs(v)>=100?Math.min(d,1):d)}%</span>`;
const md=s=>new Date(s+"T12:00:00").toLocaleDateString("en-US",{month:"short",day:"numeric"});
const wd=s=>new Date(s+"T12:00:00").toLocaleDateString("en-US",{weekday:"short",month:"short",day:"numeric"});
function back(h,days){const end=new Date(h[h.length-1][0]);const st=new Date(end);st.setDate(st.getDate()-days);const k=st.toISOString().slice(0,10);let i=h.findIndex(p=>p[0]>=k);return i<0?0:i}
function since(h,range){if(range==="YTD"){const y=h[h.length-1][0].slice(0,4);let i=h.findIndex(p=>p[0]>=y+"-01-01");return Math.max(0,i-1)}return back(h,{"1M":30,"3M":91,"6M":182,"1Y":365}[range])}
function perf(t){const h=D.hist[t];if(!h)return{};const n=h.length,c=h[n-1][1];return{price:c,d1:pc(c,h[n-2]?.[1]),d5:pc(c,h[n-6]?.[1]),m1:pc(c,h[since(h,"1M")][1]),ytd:pc(c,h[since(h,"YTD")][1])}}
/* earnings, merged into Portfolio: latest report per holding from D.earn (Yahoo Finance + sourced overrides) */
const ER=D.earn||{};
const MONEY=v=>v==null?"n/a":Math.abs(v)>=1e12?"$"+fmt(v/1e12,2)+"T":(Math.abs(v)>=1e9?"$"+fmt(v/1e9,2)+"B":"$"+fmt(v/1e6,0)+"M");
const lastH=t=>ER[t]&&ER[t].history.length?ER[t].history.at(-1):null;
const echip=s=>s==null?"":`<span class="ech ${s>=0?"b":"m"}">${s>=0?"Beat":"Miss"}</span>`;
/* Quarter labels follow the company's fiscal year when an override (e.g. "Q3 FY2027") or fy_end_month says it is not a calendar year. Calendar companies keep Q3 '26 on charts and Q3 2026 on the badge. */
const parseQL=s=>{const m=String(s||"").match(/Q([1-4])\s*(FY)?\s*(20)?(\d{2})/i);return m?{q:+m[1],fy:!!m[2],year:2000+(+m[4])}:null};
const fmtQL=(q,y,fy,wide)=>fy?`Q${q} FY${String(y).slice(2)}`:wide?`Q${q} ${y}`:`Q${q} '${String(y).slice(2)}`;
const fyEndMo=(lab,period)=>{if(!lab||!lab.fy||!period)return 12;return(+period.slice(5,7)+3*(4-lab.q)-1)%12+1};
function qInfo(period,fyMo){const y=+period.slice(0,4),m=+period.slice(5,7),start=fyMo%12+1,into=((m-start)%12+12)%12;return{q:Math.floor(into/3)+1,year:m<=fyMo?y:y+1}}
function earnFY(x){const src=x.latest_src||{},lab=parseQL(src.label);let fyMo=12,fiscal=false;if(lab&&lab.fy&&src.period){fyMo=fyEndMo(lab,src.period);fiscal=true}else if(lab&&!lab.fy){fyMo=12;fiscal=false}else if(x.fy_end_month){fyMo=x.fy_end_month;fiscal=fyMo!==12}return{fyMo,fiscal,periods:(x.quarters||[]).map(z=>z.period).filter(Boolean)}}
const qlPeriod=(period,fy,wide=false)=>{if(!period)return"";const i=qInfo(period,fy.fyMo);return fmtQL(i.q,i.year,fy.fiscal,wide)};
function typDay(m,periods){const days=periods.map(p=>+p.slice(5,7)===m?+p.slice(8,10):0).filter(Boolean),all=periods.map(p=>+p.slice(8,10));return Math.min(...(days.length?days:all.length?all:[28]))}
function lastDay(y,m){return new Date(y,m,0).getDate()}
function isoDate(d){return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")}
function qlReport(date,fy){if(!date)return"";const before=(fy.periods||[]).filter(p=>p<=date).sort();if(before.length){const p=before.at(-1),days=(new Date(date+"T12:00:00")-new Date(p+"T12:00:00"))/864e5;if(days>=0&&days<=100)return qlPeriod(p,fy)}const rd=new Date(date+"T12:00:00"),months=[0,1,2,3].map(k=>((fy.fyMo-3*k-1)%12+12)%12+1);let best=null;for(let y=rd.getFullYear()-1;y<=rd.getFullYear()+1;y++){for(const m of months){const day=Math.min(typDay(m,fy.periods||[]),lastDay(y,m)),dt=new Date(y,m-1,day,12);if(dt<=rd&&(!best||dt>best))best=dt}}return best?qlPeriod(isoDate(best),fy):""}
const ql=d=>qlPeriod(d,{fyMo:12,fiscal:false});
const eSurp=t=>{const h=lastH(t);return h&&h.eps!=null&&h.est!=null?h.surprise:null};
function eNext(t){const x=ER[t];if(x&&x.next)return x.next;const e=(D.tick[t]||{}).earnings;return e?{date:e.date,time:"",est:e.eps}:null}
const EW=()=>innerWidth<640?Math.max(300,Math.min(420,innerWidth-80)):520;
function ebars(vals,labels,yf,W=EW(),H=210){const P={l:4,r:4,t:22,b:26},n=vals.length;if(!n||!vals.some(v=>v!=null))return'<div class="empty">No data.</div>';
 const mx=Math.max(0,...vals.filter(v=>v!=null)),mn=Math.min(0,...vals.filter(v=>v!=null)),sy=v=>P.t+(mx-v)/((mx-mn)||1)*(H-P.t-P.b),bw=(W-P.l-P.r)/n;
 let g=`<line x1="${P.l}" x2="${W-P.r}" y1="${sy(0)}" y2="${sy(0)}" style="stroke:var(--ink)" stroke-opacity=".25"/>`;
 vals.forEach((v,i)=>{const x=P.l+i*bw+bw*.18,w=bw*.64;g+=`<text x="${x+w/2}" y="${H-8}" font-size="11" text-anchor="middle" style="fill:var(--mute)">${labels[i]}</text>`;
  if(v==null)return;const y0=sy(0),y1=sy(v);g+=`<rect x="${x}" y="${Math.min(y0,y1)}" width="${w}" height="${Math.max(1,Math.abs(y1-y0))}" rx="3" style="fill:${v<0?"var(--ink)":"var(--blue)"}"/>`;
  g+=`<text x="${x+w/2}" y="${v<0?y1+14:y1-6}" font-size="${i==n-1?12:11}" font-weight="${i==n-1?700:500}" text-anchor="middle" style="fill:var(--ink)${i==n-1?"":";opacity:.8"}">${yf(v,innerWidth<640)}</text>`});
 return`<svg viewBox="0 0 ${W} ${H}" role="img">${g}</svg>`}
function eepsChart(hs,labels,W=EW(),H=210){if(!hs.length)return'<div class="empty">No EPS history.</div>';const P={l:6,r:6,t:18,b:26},all=hs.flatMap(z=>[z.eps,z.est]).filter(v=>v!=null),mx=Math.max(...all),mn=Math.min(...all),pad=(mx-mn)*.15||1,sy=v=>P.t+(mx+pad-v)/((mx-mn+2*pad))*(H-P.t-P.b),bw=(W-P.l-P.r)/hs.length;
 let g="";hs.forEach((z,i)=>{const cx=P.l+bw*(i+.5);g+=`<text x="${cx}" y="${H-8}" font-size="11" text-anchor="middle" style="fill:var(--mute)">${labels[i]||z.label||""}</text>`;
  if(z.est!=null)g+=`<circle cx="${cx}" cy="${sy(z.est)}" r="5" fill="none" style="stroke:var(--ink)" stroke-width="1.5"/>`;
  if(z.eps!=null)g+=`<circle cx="${cx}" cy="${sy(z.eps)}" r="5" style="fill:${z.surprise!=null&&z.surprise<0?"var(--ink)":"var(--blue)"}"/>`;
  if(i==hs.length-1&&z.eps!=null)g+=`<text x="${cx}" y="${z.est!=null&&z.eps<z.est?sy(z.eps)+20:sy(Math.max(z.eps,z.est??z.eps))-10}" font-size="11" font-weight="600" text-anchor="middle" style="fill:var(--ink)">$${fmt(z.eps)}</text>`});
 return`<svg viewBox="0 0 ${W} ${H}" role="img">${g}</svg><div class="legend"><span class="lgi"><i style="background:var(--blue)"></i>Beat</span> <span class="lgi"><i style="background:var(--ink)"></i>Miss</span> <span class="lgi"><i class="o"></i>Estimate</span></div>`}
function earnBlock(t){const x=ER[t],hd=c=>`<h2 class="eth"><span class="lgh">${lg(t,"s")}Latest earnings: ${t}</span>${c?`<span class="cap r">${c}</span>`:""}</h2>`;if(!x)return hd("")+`<div class="empty">${(D.tick[t]||{}).fund?"Fund or ETF, no quarterly earnings reports.":"No earnings data."}</div>`;
 const qs=x.quarters.filter(z=>z.revenue!=null||z.eps!=null),q=qs.at(-1),h=lastH(t),src=x.latest_src||{},fy=earnFY(x);const cs=x.cur?({TWD:"NT$"}[x.cur]||x.cur+" "):"",money=(v,c)=>{const a=Math.abs(v),m=v==null?"n/a":!c?MONEY(v):a>=1e12?"$"+fmt(v/1e12,2)+"T":a>=1e9?"$"+fmt(v/1e9,1)+"B":"$"+fmt(v/1e6,0)+"M";return cs&&m!="n/a"?m.replace("$",cs):m};
 const qLab=z=>z&&(z.label||qlPeriod(z.period,fy));
 const srcLab=parseQL(src.label),badgeLab=q&&srcLab&&src.period&&src.period.slice(0,7)==q.period.slice(0,7)?fmtQL(srcLab.q,srcLab.year,srcLab.fy,!srcLab.fy):(q?qlPeriod(q.period,fy,!fy.fiscal):"");
 const srcQ=q&&src.revenue!=null&&src.period&&src.period.slice(0,7)==q.period.slice(0,7);/* latest quarter: use the sourced release figures so actual, estimate and year-ago share one basis */
 const rev=srcQ?src.revenue:q&&q.revenue;
 const yo=q&&qs.find(z=>z.period.slice(0,4)==String(+q.period.slice(0,4)-1)&&z.period.slice(5,7)==q.period.slice(5,7)),prev=srcQ&&src.revenue_prior_year?src.revenue_prior_year:(yo?yo.revenue:src.revenue_prior_year),yoy=rev&&prev?(rev/prev-1)*100:null;
 const rest=src.revenue_est,rs=rev&&rest?(rev/rest-1)*100:null;
 const kpi=(k,v,sub,c)=>`<div class="ek"><div class="k">${k}</div><div class="v">${v}${c?" "+c:""}</div><div class="cap">${sub||"&nbsp;"}</div></div>`;
 const hs=x.history.filter(z=>z.eps!=null);
 const n=eNext(t);
 const dash="—";
 const erow=(metric,actual,est,surp,chip)=>`<tr><th scope="row">${metric}</th><td class="num">${actual}</td><td class="num">${est||dash}</td><td class="num">${surp||dash}</td><td>${chip||dash}</td></tr>`;
 const meta=[badgeLab?`<span class="em">${badgeLab}</span>`:"",h?`<span class="em">Reported ${md(h.date)}${h.time?" · "+h.time:""}</span>`:"",n?`<span class="em">Next ${md(n.date)}${n.time?" · "+n.time:""}</span>`:""].join("");
 return`${hd("")}
 <div class="emeta">${meta}</div>
 <div class="etblw"><table class="ektbl"><thead><tr><th>Metric</th><th>Actual</th><th>Estimate</th><th>Surprise</th><th>Result</th></tr></thead><tbody>
 ${erow("Revenue",rev!=null?money(rev):"n/a",rest?money(rest):"",rest&&rev?fp(rs,1):"",rest&&rev?echip(rs):"")}
 ${erow(h&&h.basis?"EPS ("+esc(h.basis)+")":"EPS",h&&h.eps!=null?"$"+fmt(h.eps):(h&&h.pending?"Pending":"n/a"),h&&h.est!=null?"$"+fmt(h.est):"",h&&h.est!=null&&h.eps!=null?fp(h.surprise,1):"",h&&h.est!=null&&h.eps!=null?echip(h.surprise):"")}
 ${erow("Revenue YoY",yoy==null?"n/a":fp(yoy,1),yo||prev?"vs year ago":"Prior year n/a","","")}</tbody></table></div>
 ${x.takeaway||x.guidance?`<div class="enotes">${x.takeaway?`<div><div class="k">Takeaway</div><p>${esc(x.takeaway)} ${x.takeaway_url?`<a href="${esc(x.takeaway_url)}" target="_blank" rel="noopener">${esc(x.takeaway_source||"Source")}</a>`:""}</p></div>`:""}${x.guidance?`<div><div class="k">Guidance</div><p>${esc(x.guidance)}</p></div>`:""}</div>`:""}
 <div class="e2 ech2"><div><div class="k2">Revenue by quarter</div><div class="chart">${ebars(qs.map(z=>z.revenue),qs.map(z=>qLab(z)),money)}</div></div><div><div class="k2">EPS vs. estimate</div><div class="chart">${eepsChart(hs,hs.map(z=>z.label||qlReport(z.date,fy)))}</div></div></div>
 <div class="cap esrc">Via Yahoo Finance${src.url?`; latest quarter from <a href="${esc(src.url)}" target="_blank" rel="noopener">${esc(src.source)}</a>${src.revenue_est_source?"; estimate "+esc(src.revenue_est_source):""}`:""}.</div>`}
/* ETF fund profile (preview Nov 14 2026): sector ETFs have no earnings, so #s-earnd shows costs, yield and top 10 holdings instead */
const ETF=D.etf||{};
function fundBlock(t){const x=ETF[t],p=P[t]||{},pct=v=>v==null?"n/a":fmt(v,2)+"%";
 const meta=[["Expense ratio",x.expense!=null?pct(x.expense):"n/a"],["Yield",x.yld!=null?pct(x.yld*100):"n/a"],["Assets",x.aum?MONEY(x.aum):"n/a"],["YTD",p.ytd!=null?(p.ytd>=0?"+":"")+fmt(p.ytd,1)+"%":"n/a"],["Since",x.inception?x.inception.slice(0,4):"n/a"]].map(([k,v])=>`<span class="em">${k} <b class="num" style="margin-left:6px">${v}</b></span>`).join("");
 const mx=Math.max(1,...x.top.map(h=>h.w)),own=new Set(D.tickers);
 const rows=x.top.map((h,i)=>`<tr><th scope="row"><span class="fh"><span class="cap num">${i+1}</span><b>${esc(h.s)}</b><span class="cap fhn">${esc(h.n)}</span>${own.has(h.s)?'<span class="ech b">Also held</span>':""}</span></th><td class="num"><span class="fw"><span class="fwb"><i style="width:${(h.w/mx*100).toFixed(1)}%"></i></span>${fmt(h.w,1)}%</span></td></tr>`).join("");
 const top10=x.top.reduce((a,h)=>a+h.w,0),ov=x.top.filter(h=>own.has(h.s)).map(h=>h.s);
 return`<h2 class="eth"><span class="lgh">${lg(t,"s")}Fund profile: ${t}</span><span class="cap r">${esc(x.name||D.tick[t].name)}</span></h2>
 <div class="emeta">${meta}</div>
 ${x.top.length?`<div class="etblw"><table class="ektbl ftbl"><thead><tr><th>Top 10 holdings</th><th>Weight</th></tr></thead><tbody>${rows}</tbody></table></div>
 <div class="cap" style="margin-top:var(--s2)">Top 10 are ${fmt(top10,0)}% of the fund.${ov.length?` ${ov.join(" and ")} ${ov.length==1?"is":"are"} also a portfolio holding, so the fund adds to that exposure.`:""}</div>`:'<div class="empty">Holdings data unavailable.</div>'}
 <div class="cap esrc">ETF, no quarterly earnings or analyst targets. Fund data via Yahoo Finance${x.family?"; issuer "+esc(x.family):""}.</div>`}
/* svg helpers */
function line(pts,W,H,P,lo,hi,color,w=2,dash=""){if(pts.length<2)return"";const sx=i=>P.l+i*(W-P.l-P.r)/(pts.length-1),sy=v=>P.t+(hi-v)/(hi-lo||1)*(H-P.t-P.b);
 let pv=0;const dd=pts.map((v,i)=>{if(v==null||!isFinite(v)){pv=0;return""}const c=(pv?"L":"M")+sx(i).toFixed(1)+" "+sy(v).toFixed(1);pv=1;return c}).join("");if(!dd)return"";
 return`<path d="${dd}" fill="none" style="stroke:${color}" stroke-width="${w}"${dash?` stroke-dasharray="${dash}"`:""} stroke-linejoin="round" stroke-linecap="round"/>`}
function ticks(lo,hi,n=5){const s=(hi-lo)/n,m=Math.pow(10,Math.floor(Math.log10(s||1))),st=[1,2,2.5,5,10].map(x=>x*m).find(x=>x>=s)||s;const out=[];for(let v=Math.ceil(lo/st)*st;v<=hi+1e-9;v+=st)out.push(+v.toFixed(6));return out}
function spark(h){const p=h.slice(-30).map(x=>x[1]),lo=Math.min(...p),hi=Math.max(...p),up=p[p.length-1]>=p[0];
 return`<svg viewBox="0 0 80 28" width="80" height="28">${line(p,80,28,{l:1,r:1,t:2,b:2},lo,hi,up?NAVY:INK,1.5)}</svg>`}
const CH={};let chN=0;
function axisChart(series,opt){/* series:[{pts,color,w,label}] dates:[] */
 const W=opt.W||760,H=opt.H||300,P={l:8,r:56,t:12,b:28};let all=series.flatMap(s=>s.pts).filter(v=>v!=null);(opt.extra||[]).forEach(v=>all.push(v));
 let lo=Math.min(...all),hi=Math.max(...all);const pad=(hi-lo)*.06||1;lo-=pad;hi+=pad;const T=ticks(lo,hi,opt.zero?7:5),sy=v=>P.t+(hi-v)/(hi-lo)*(H-P.t-P.b);
 let g=T.map(v=>`<line x1="${P.l}" x2="${W-P.r}" y1="${sy(v)}" y2="${sy(v)}" style="stroke:${LINE}"/><text x="${W-P.r+8}" y="${sy(v)+4}" font-size="12" style="fill:${MUTE}" class="num">${opt.yf(v)}</text>`).join("");
 if(opt.zero&&lo<0&&hi>0)g+=`<line x1="${P.l}" x2="${W-P.r}" y1="${sy(0)}" y2="${sy(0)}" style="stroke:${MUTE}"/>`;
 const d=opt.dates,n=d.length,sx=i=>P.l+i*(W-P.l-P.r)/(n-1);(n<=8?d.map((_,i)=>i):[0,Math.round((n-1)/3),Math.round(2*(n-1)/3),n-1]).forEach(i=>{g+=`<text x="${sx(i)}" y="${H-8}" font-size="12" style="fill:${MUTE}" text-anchor="${i==0?"start":i==n-1?"end":"middle"}">${md(d[i])}</text>`});
 (opt.hlines||[]).forEach(h=>{g+=`<line x1="${P.l}" x2="${W-P.r}" y1="${sy(h.v)}" y2="${sy(h.v)}" style="stroke:${h.color}" stroke-dasharray="5 4" stroke-width="1.5"/><text x="${P.l+4}" y="${sy(h.v)-6}" font-size="12" font-weight="600" style="fill:${INK}">${esc(h.label)}</text>`});
 if(opt.area){const s=series[0];g+=``}
 g+=series.map(s=>line(s.pts,W,H,P,lo,hi,s.color,s.w||2,s.dash||"")).join("");
 const ends=series.filter(s=>s.label&&s.pts[s.pts.length-1]!=null).map(s=>({y:sy(s.pts[s.pts.length-1]),s}));
 g+=ends.map(e=>`<circle cx="${sx(n-1)}" cy="${e.y}" r="3.5" style="fill:${e.s.color}"/>`).join("");
 const id="c"+(++chN);CH[id]={W,H,P,sx,sy,n,dates:d,series,tip:opt.tip};
 return`<svg viewBox="0 0 ${W} ${H}" role="img" data-cid="${id}">${g}<g class="hv" style="display:none"></g></svg>`}
/* hover readout: delegated, survives re-renders */
function hvHide(svg){if(!svg)return;const g=svg.querySelector(".hv");if(g)g.style.display="none";const t=svg.parentNode.querySelector(".tip");if(t)t.style.display="none"}
function hvMove(svg,cx){const c=CH[svg.dataset.cid];if(!c||c.n<2)return;const r=svg.getBoundingClientRect(),k=r.width/c.W,vx=(cx-r.left)/k;
 const i=Math.max(0,Math.min(c.n-1,Math.round((vx-c.P.l)/(c.W-c.P.l-c.P.r)*(c.n-1)))),x=c.sx(i);
 const g=svg.querySelector(".hv");g.style.display="";g.innerHTML=`<line x1="${x}" x2="${x}" y1="${c.P.t}" y2="${c.H-c.P.b}" style="stroke:var(--ink)" stroke-dasharray="3 3"/>`+c.series.filter(s=>s.pts[i]!=null).map(s=>`<circle cx="${x}" cy="${c.sy(s.pts[i])}" r="4.5" style="fill:${s.color};stroke:var(--surf)" stroke-width="2"/>`).join("");
 const box=svg.parentNode;let t=box.querySelector(".tip");if(!t){t=document.createElement("div");t.className="tip";box.appendChild(t)}
 t.innerHTML=`<div class="td">${wd(c.dates[i])}</div>`+(c.tip?c.tip(i,c.series):"");t.style.display="block";
 const px=x*k+(r.left-box.getBoundingClientRect().left),tw=t.offsetWidth,bw=box.clientWidth;let L=px+12;if(L+tw>bw)L=px-12-tw;t.style.left=Math.max(0,L)+"px";t.style.top="4px"}
document.addEventListener("pointermove",e=>{const svg=e.target.closest&&e.target.closest("svg[data-cid]");document.querySelectorAll("svg[data-cid] .hv").forEach(g=>{const s=g.ownerSVGElement;if(s!==svg&&g.style.display!="none")hvHide(s)});if(svg)hvMove(svg,e.clientX)});
document.addEventListener("pointerdown",e=>{const svg=e.target.closest&&e.target.closest("svg[data-cid]");if(svg)hvMove(svg,e.clientX)});
document.addEventListener("pointerleave",e=>{if(e.target.matches&&e.target.matches("svg[data-cid]"))hvHide(e.target)},true);
document.addEventListener("pointercancel",e=>{const svg=e.target.closest&&e.target.closest("svg[data-cid]");if(svg)hvHide(svg)});
document.addEventListener("pointerup",e=>{if(e.pointerType!="mouse"){const svg=e.target.closest&&e.target.closest("svg[data-cid]");if(svg)setTimeout(()=>hvHide(svg),1500)}});
/* render */
if(has("#asof"))$("#asof").textContent="Closes as of "+md(D.lastbar)+" · updated "+D.asof.replace(/^\w+,? /,"").replace(/, \d{4},/,",");if(has("#topline")){$("#topline").textContent=D.topline;$("#newsdate").textContent="From today's digest"}
if(has("#snap"))$("#snap").innerHTML=D.snap.filter(s=>s.sym!=="^TNX").map(s=>{const h=D.hist[s.sym];if(!h)return"";const n=h.length,v=h[n-1][1],ch=s.sym==="^TNX"?(v-h[n-2][1])*100:pc(v,h[n-2][1]);
 const cs=s.sym==="^TNX"?`<span class="chg ${ch>=0?"up":"dn"} num">${ch>=0?"+":""}${ch.toFixed(0)} bp</span>`:`<span class="chg num">${fp(ch)}</span>`;
 return`<button class="sc sct" data-sym="${esc(s.sym)}" aria-controls="snp" title="Open chart"><div class="n">${esc(s.name)}<span class="lv">Chart ›</span></div><div class="v num">${s.pre}${fmt(v,s.dec)}${s.suf}</div><div class="row">${cs}${spark(h)}</div></button>`}).join("");
const SHORTN={JPM:"JPMorgan",SPY:"S&P 500",PS:"Pershing Square",XLP:"Consumer Staples",XLE:"Energy",XLF:"Financials",V:"Visa",MA:"Mastercard"};
/* sector grouping toggle (preview Nov 14 2026): GICS sectors, matching the SPDR sector names on Markets; ETFs use their fund's sector */
const SECTOR={AXP:"Financials",JPM:"Financials",RJF:"Financials",PS:"Financials",XLF:"Financials",V:"Financials",MA:"Financials",MSFT:"Technology",NVDA:"Technology",TSM:"Technology",
 LMT:"Industrials",UBER:"Industrials",MRNA:"Health Care",HHH:"Real Estate",XLE:"Energy",XLP:"Consumer Staples",SPY:"Broad market",ORCL:"Technology",FNMA:"Financials",FMCC:"Financials",INTC:"Technology"};
let bySec=false;
const COLS=[["t","Ticker"],["price","Close"],["d1","Day"],["d5","5 day"],["m1","1 month"],["ytd","YTD"],["fpe","Fwd P/E"]];
const HIDEM=new Set(["m1","ytd"]);
let sortK="t",sortD=1,sel=null;const P=Object.fromEntries(D.tickers.map(t=>[t,perf(t)]));
function peCalc(t,p){const x=D.tick[t]||{},q=P[t];if(!q)return;q.tpe=x.teps>0&&p?p/x.teps:(x.tpe>0&&x.teps==null?x.tpe:null);q.fpe=x.feps>0&&p?p/x.feps:(x.pe>0&&x.feps==null?x.pe:null);for(const k of["tpe","fpe"])if(!(q[k]>0)||q[k]>999)q[k]=null}
D.tickers.forEach(t=>peCalc(t,P[t].price));
const peF=v=>v==null?'<span class="na">—</span>':fmt(v,1);
const BCL=[];let bcq=0;
window.BC_livePrice=(t,p)=>{p=+p;if(!(p>0)||!P[t])return;peCalc(t,p);BCL.forEach(f=>f(t,p));if(!bcq){bcq=1;requestAnimationFrame(()=>{bcq=0;if(has("#wl"))renderWL()})}};
window.addEventListener("message",e=>{const m=e.data;if(m&&m.bcPrice)for(const[t,p]of Object.entries(m.bcPrice))window.BC_livePrice(t,+p)});
function renderWL(){const th=$("#wl thead tr");th.innerHTML=COLS.map(([k,l],i)=>`<th data-k="${k}" class="${k==sortK?"on":""} ${HIDEM.has(k)?"hide-m":""} ${i>=1?"r":""}"><span class="thl">${l}${k==sortK?`<span class="ar">${sortD<0?"▼":"▲"}</span>`:""}</span></th>`).join("");
 th.querySelectorAll("th").forEach(e=>e.onclick=()=>{const k=e.dataset.k;sortD=k==sortK?-sortD:(k=="t"?1:-1);sortK=k;renderWL()});
 const ts=D.tickers.filter(t=>D.hist[t]).sort((a,b)=>sortK=="t"?sortD*a.localeCompare(b):sortD*((P[a][sortK]??-1e9)-(P[b][sortK]??-1e9)));
 if(!$("#wlsec")){const h=$("#s-port h2 #closeasof");if(h){h.innerHTML='<span class="seg" id="wlsec" role="group" aria-label="Holdings order"><button type="button" class="on" aria-pressed="true">Default</button><button type="button" aria-pressed="false">By sector</button></span>';
  h.querySelectorAll("button").forEach((b,k)=>b.onclick=()=>{bySec=k==1;h.querySelectorAll("button").forEach((x,j)=>{x.classList.toggle("on",j==k);x.setAttribute("aria-pressed",j==k)});renderWL()})}}
 const sk=t=>SECTOR[t]||"Other",grp={};ts.forEach(t=>(grp[sk(t)]=grp[sk(t)]||[]).push(t));
 const gorder=Object.keys(grp).sort((a,b)=>(a=="Broad market")-(b=="Broad market")||grp[b].length-grp[a].length||a.localeCompare(b));
 const gavg=g=>{const v=grp[g].map(t=>P[t].d1).filter(x=>x!=null);return v.length?v.reduce((a,b)=>a+b,0)/v.length:null};
 const rowH=t=>{const p=P[t];return`<tr data-t="${t}" class="${t==sel?"sel":""}"><td><span class="tkw">${lg(t)}<span><span class="tk">${t}</span><span class="nm">${esc(SHORTN[t]||D.tick[t].name)}</span></span></span></td><td class="num">$${fmt(p.price)}</td><td class="num">${fp(p.d1)}</td><td class="num">${fp(p.d5)}</td><td class="num hide-m">${fp(p.m1)}</td><td class="num hide-m">${fp(p.ytd)}</td><td class="num pe">${peF(p.fpe)}</td></tr>`};
 $("#wl tbody").innerHTML=bySec?gorder.map(g=>`<tr class="secr"><td colspan="${COLS.length}"><span class="secn">${esc(g)}</span><span class="cap secc">${grp[g].length} ${grp[g].length==1?"holding":"holdings"} · day avg</span> <span class="num secv">${fp(gavg(g))}</span></td></tr>`+grp[g].map(rowH).join("")).join(""):ts.map(rowH).join("");
 $("#wl tbody").querySelectorAll("tr[data-t]").forEach(r=>r.onclick=()=>select(r.dataset.t,true));if(!sel)select(ts[0]);fitWL()}
function fitWL(){const w=$("#wl"),tw=w.closest(".tw");if(!tw)return;w.classList.remove("cmp");if(tw.scrollWidth>tw.clientWidth+1)w.classList.add("cmp")}
addEventListener("resize",()=>{if(has("#wl"))fitWL()});
let dRange="3M",dLive=false;  /* History by default; Live (TradingView, delayed) is an optional tab */
function select(t,scroll){sel=t;if(window.BC_ecal)BC_ecal();if(window.BC_ansel)BC_ansel();if(scroll)history.replaceState(null,"","#"+t);document.querySelectorAll("#wl tbody tr").forEach(r=>r.classList.toggle("sel",r.dataset.t==t));renderDetail();if(scroll&&innerWidth<1100)$("#detail").scrollIntoView({behavior:"smooth",block:"start"})}
function renderDetail(){const t=sel,x=D.tick[t],p=P[t],h=D.hist[t],i0=since(h,dRange),seg=h.slice(i0),pts=seg.map(z=>z[1]);
 const room=x.target?pc(x.target,p.price):null,rp=x.rating?`<span class="pill ${x.rating=="Hold"?"h":x.rating=="Sell"?"s":""}">${x.rating}</span>`:'<span class="cap">No coverage</span>';
 const e=x.earnings;const rng=pc(pts[pts.length-1],pts[0]);
 const lds=D.leaders.filter(l=>(l.tickers||[]).includes(t)).map(l=>`<div class="it"><div class="h">${esc(l.name)} <span class="cap" style="font-weight:400">${esc(l.title||"")}</span></div><div class="b">${esc(l.text)}</div><div class="m">${esc(l.format)} · ${esc(l.date)} · <a href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.source)}</a></div></div>`).join("");
 $("#detail").innerHTML=`<div class="dh">${lg(t,"l")}<span class="t">${t}</span><span class="cap" style="font-size:var(--t-body)">${esc(x.name)}</span><span class="p num">$${fmt(p.price)}</span><span class="chg num">${fp(p.d1)}</span></div>
 <div style="display:flex;align-items:center;justify-content:space-between;gap:var(--s3);margin:var(--s4) 0 var(--s2);flex-wrap:wrap"><span style="display:flex;gap:var(--s2);flex-wrap:wrap"><span class="seg" id="dlv"><button class="${dLive?"":"on"}">History</button><button class="${dLive?"on":""}">Live</button></span><span class="seg" id="dr" style="${dLive?"display:none":""}">${["1M","3M","6M","1Y","YTD"].map(r=>`<button class="${r==dRange?"on":""}">${r}</button>`).join("")}</span></span><span class="cap num" style="${dLive?"display:none":""}">${dRange}: ${fp(rng)}</span></div>
 ${dLive?`<div class="tvw" id="dtv"></div><div class="cap" style="margin-top:var(--s2)">Live via TradingView.</div>`:""}
 <div style="${dLive?"display:none":""}"><div class="chart" id="dchart">${axisChart([{pts,color:NAVY,w:2,label:1}],{W:Math.max(300,($("#detail").clientWidth||800)-48),H:innerWidth<640?220:300,dates:seg.map(z=>z[0]),yf:v=>"$"+fmt(v,(Math.max(...pts)-Math.min(...pts))>=8?0:2),area:1,tip:(i,S)=>`<div class="tv num">$${fmt(S[0].pts[i])}</div>`,extra:x.target?[x.target]:[],hlines:x.target?[{v:x.target,color:INK,label:"Avg target $"+fmt(x.target)}]:[]})}</div>
${asofNote()}</div>
`;
 if(has("#s-earnd")){const ec=$("#s-earnd");if(ER[t]){ec.innerHTML=earnBlock(t);ec.style.display=""}else if(ETF[t]){ec.innerHTML=fundBlock(t);ec.style.display=""}else ec.style.display="none"}
 $("#dr").querySelectorAll("button").forEach(b=>b.onclick=()=>{dRange=b.textContent;renderDetail()});
 $("#dlv").querySelectorAll("button").forEach((b,k)=>b.onclick=()=>{dLive=k==1;renderDetail()});if(dLive)tvEmbed($("#dtv"),TV[t])}
/* analysts: upside recomputed from the live price; targets/EPS from the morning Yahoo pull */
(function(){if(!has("#bars"))return;const B=$("#bars"),LP=Object.fromEntries(D.tickers.map(t=>[t,P[t].price])),RH=32,el={};
 const pe=(p,e)=>e>0&&p?p/e:null,pf=v=>v==null||!(v>0)||v>999?'<span class="na">n/a</span>':fmt(v,1);
 const cov=D.tickers.filter(t=>D.tick[t]?.target);
 function draw(){const r=cov.map(t=>{const x=D.tick[t],p=LP[t];return{t,p,room:pc(x.target,p),tpe:x.teps>0?pe(p,x.teps):(x.tpe>0&&x.teps==null?x.tpe:null),fpe:x.feps>0?pe(p,x.feps):(x.pe>0&&x.feps==null?x.pe:null)}}).sort((a,b)=>b.room-a.room);
  const mn=Math.min(0,...r.map(z=>z.room)),span=(Math.max(0,...r.map(z=>z.room))-mn)||1,zp=-mn/span*100;
  B.style.height=(r.length*RH-(RH-20))+"px";
  r.forEach((z,i)=>{let d=el[z.t];if(!d){d=document.createElement("div");d.className="bar";d.dataset.t=z.t;d.innerHTML=`<span class="tk">${z.t}</span><span class="tr"><span class="z"></span><span class="f"></span></span><span class="v num"></span>`;d.onclick=()=>select(z.t,true);B.appendChild(d);el[z.t]=d}
   const l=z.room>=0?zp:zp+z.room/span*100,w=Math.abs(z.room)/span*100,f=d.querySelector(".f");
   d.style.transform=`translateY(${i*RH}px)`;d.querySelector(".z").style.left=zp+"%";f.style.left=l+"%";f.style.width=w+"%";f.classList.toggle("n",z.room<0);
   const v=d.querySelector(".v");v.className="v num "+(z.room>=0?"up":"dn");v.textContent=(z.room>=0?"+":"")+z.room.toFixed(0)+"%";});
  const ab=cov.filter(t=>D.tick[t].high&&LP[t]>D.tick[t].high),bl=cov.filter(t=>D.tick[t].low&&LP[t]<D.tick[t].low),n=[];
  if(ab.length)n.push(`${ab.join(", ")} ${ab.length==1?"trades":"trade"} above every analyst target.`);
  if(bl.length)n.push(`${bl.join(", ")} ${bl.length==1?"trades":"trade"} below even the lowest analyst target.`);
  $("#anotes").innerHTML=(n.length?`<p><b>Worth noting:</b> ${esc(n.join(" "))}</p>`:"")+`<div class="cap">${(()=>{const f=D.uncovered.filter(t=>(D.tick[t]||{}).fund),c=D.uncovered.filter(t=>!(D.tick[t]||{}).fund);return[c.length?"No targets for "+esc(c.join(", "))+".":"",f.length?"Funds and ETFs ("+esc(f.join(", "))+") have none.":""].filter(Boolean).join(" ")})()} Consensus targets via Yahoo Finance (morning pull). Fwd P/E is in the holdings table.</div>`}
 let q=0;BCL.push((t,p)=>{if(!(t in LP)||LP[t]===p)return;LP[t]=p;if(!q){q=1;requestAnimationFrame(()=>{q=0;draw()})}});
 draw();
 /* selected company's consensus (moved here from the detail panel) */
 window.BC_ansel=()=>{const t=sel,x=D.tick[t]||{};Object.entries(el).forEach(([k,d])=>d.classList.toggle("on",k==t));
  if(!x.target){$("#ansel").innerHTML=`<div class="cap"><b>${esc(t||"")}</b> ${x.fund?"Fund or ETF, no analyst targets.":"No analyst coverage."}</div>`;return}
  const room=pc(x.target,LP[t]),rp=x.rating?`<span class="pill ${x.rating=="Hold"?"h":x.rating=="Sell"?"s":""}">${x.rating}</span>`:"";
  $("#ansel").innerHTML=`<div class="anr"><span class="lgn">${lg(t,"s")}<b>${t}</b></span>${rp}<span class="cap">${x.n?x.n+" analysts · ":""}Avg target <b class="num">$${fmt(x.target)}</b>${x.low?` · range $${fmt(x.low,0)} to $${fmt(x.high,0)}`:""} · <span class="num">${fp(room,1)}</span> to target</span></div>`};
 if(sel)BC_ansel()})();
/* calendar */
const EARN=D.cal.filter(c=>c.kind=="Earnings"),MAC=D.cal.filter(c=>c.kind!="Earnings"),NEXTEV=D.cal.slice().sort((a,b)=>a.date.localeCompare(b.date)).find(c=>c.date>=(D.run||D.lastbar));
const nx=c=>c===NEXTEV||c._nx?' class="nxt"':"",nxt=c=>c===NEXTEV||c._nx?'<span class="nxb">Next up</span>':"";
const calRow=c=>`<tr${nx(c)}><td><div class="d">${wd(c.date)}</div><div class="cap">${esc(c.time||"Time TBC")}</div></td><td><div class="tag">${c.kind}${nxt(c)}</div><div style="font-weight:600">${c.t?`<a href="portfolio.html#${esc(c.t)}" style="color:var(--ink)">${esc(c.title)}</a>`:esc(c.title)}</div><div class="cap">${[c.eps!=null?"EPS est. $"+fmt(c.eps):"",c.note].filter(Boolean).map(esc).join(" · ")}${c.url?` · <a href="${esc(c.url)}" target="_blank" rel="noopener">Source</a>`:""}</div></td></tr>`;
if(has("#macrocal")){if(MAC.length)$("#macrocal tbody").innerHTML=MAC.map(calRow).join("");else $("#macrocal").remove()}
if(has("#cal"))$("#cal tbody").innerHTML=EARN.length?EARN.map(c=>`<tr${nx(c)}><td><div class="d">${wd(c.date)}</div><div class="cap">${esc(c.time||"Time TBC")}</div></td><td><div class="tag">${c.kind}${nxt(c)}</div><div style="font-weight:600">${c.t?`<a href="portfolio.html#${esc(c.t)}" style="color:var(--ink)">${esc(c.title)}</a>`:esc(c.title)}</div><div class="cap">${[c.eps!=null?"EPS est. $"+fmt(c.eps):"",c.note].filter(Boolean).map(esc).join(" · ")}${c.url?` · <a href="${esc(c.url)}" target="_blank" rel="noopener">Source</a>`:""}</div></td></tr>`).join(""):'<tr><td class="empty">Nothing scheduled.</td></tr>';
/* one calendar (News & Events): earnings + macro in date order; a time written in the title, e.g. "(8:30 AM ET)", fills the time cell */
const TRX=/\s*\((\d{1,2}(?::\d{2})?\s?[AP]\.?M\.?(?:\s?ET)?)\)/i;
const calT=c=>{if(c.time)return{time:c.time,title:c.title};const m=String(c.title||"").match(TRX);if(!m)return{time:c.kind=="Earnings"?"Time TBC":"",title:c.title};
 const multi=/;/.test(c.title);return{time:m[1].replace(/\s?ET$/i,"")+" ET",title:multi?c.title:c.title.replace(TRX,"")}};
const MCIC='<span class="lg s mc" aria-hidden="true"><svg viewBox="0 0 24 24"><rect x="4" y="6" width="16" height="14" rx="2"/><path d="M4 10h16M8 3v4M16 3v4"/></svg></span>';
const moneyB=s=>String(s||"").replace(/\(\$([\d.]+)\s*billion\)/ig,(_,n)=>"$"+(+n%1?n:Math.round(+n))+"B").replace(/\$([\d.]+)\s*billion/ig,(_,n)=>"$"+(+n%1?n:Math.round(+n))+"B");
function calParts(c){
  const x=calT(c),time=(x.time||"").trim(),when=wd(c.date)+(time&&time!=" "?" · "+time:"");
  if(c.t)return{icon:lg(c.t,"s"),title:c.t,sub:(D.tick[c.t]||{}).name||"",when,detail:c.eps!=null?"EPS est. $"+fmt(c.eps): (c.note||""),href:"portfolio.html#"+c.t,ext:false};
  const bits=String(x.title||c.title||"").split(/\s*;\s*/).map(s=>s.replace(TRX,"").trim()).filter(Boolean);
  let main=bits[0]||"Event",extra=bits.slice(1);
  const p=main.match(/^(.*?)\s*\(([^)]+)\)\s*$/);if(p){main=p[1].trim();extra=[p[2],...extra]}
  if(/^(\d+)-year (bond )?auction$/i.test(main))main=main.replace(/-year (bond )?auction/i,"-yr auction");
  let det=moneyB(extra.join(" · "));if(det)det=det.charAt(0).toUpperCase()+det.slice(1);
  return{icon:MCIC,title:main,sub:"",when,detail:det||c.note||"",href:c.url||"",ext:!!(c.url&&/^https?:/.test(c.url))};
}
if(has("#calall")){
  const ev=D.cal.slice().sort((a,b)=>a.date.localeCompare(b.date)||(a.kind=="Earnings")-(b.kind=="Earnings"));
  $("#calall").innerHTML=ev.length?ev.map(c=>{
    const isN=c===NEXTEV,x=calParts(c),kind=(c.kind||"Macro")==="Earnings"?"Earnings":"Macro";
    const pill=isN?'<span class="ech b">Next up</span>':`<span class="ech st">${kind}</span>`;
    const href=x.href?` href="${esc(x.href)}"${x.ext?' target="_blank" rel="noopener"':""}`:"";
    const tag=x.href?"a":"div";
    return`<${tag} class="ect${isN?" nxt":""}"${href}><div class="ett"><span class="lgn">${x.icon}<b>${esc(x.title)}</b></span><span class="ect-res">${pill}</span></div><div class="cap">${x.sub?esc(x.sub):"&nbsp;"}</div><div class="ewn num rp">${esc(x.when)}</div><div class="ewn num ewx"><span>${x.detail?esc(x.detail):"&nbsp;"}</span></div></${tag}>`;
  }).join(""):'<div class="empty">Nothing scheduled in the next 14 days.</div>';
}
if(D.macro_note&&has("#macro"))$("#macro").innerHTML=`<p class="mnote"><b>Macro:</b> ${esc(D.macro_note)}</p>${D.macro_source?`<div class="cap"><a href="${esc(D.macro_source.url)}" target="_blank" rel="noopener">${esc(D.macro_source.source)}</a></div>`:""}`;
/* comparison */
let cRange="3M";const on=new Set(["SPY","WL"]);const HOLD=D.tickers.filter(t=>t!="SPY"&&D.hist[t]);let wlNote="";const keys=["WL",...D.tickers.filter(t=>D.hist[t])];const col=k=>k=="WL"?NAVY:k=="SPY"?INK:INK;const DASH=["","6 4","2 3","8 3 2 3"];const dsh=k=>k=="WL"||k=="SPY"?"":DASH[D.tickers.indexOf(k)%4];
function cmp(){const sh=D.hist.SPY,i0=since(sh,cRange),dates=sh.slice(i0).map(z=>z[0]);
 const ser=k=>{if(k=="WL"){/* equal-weight buy-and-hold from range start: mean of each holding's cumulative price return; holdings not trading at the range start are left out for that range */
  const all=HOLD.map(t=>[t,ser(t)]),inn=all.filter(([t,a])=>a[0]!=null),out=all.filter(([t,a])=>a[0]==null).map(([t])=>t);
  wlNote=`${inn.length} holdings, equal weight from the ${md(dates[0])} close. Price return, no dividends. SPY is the benchmark.`+(out.length?` ${out.join(" and ")} excluded, listed after range start.`:"");
  return dates.map((_,i)=>{const v=inn.map(([t,a])=>a[i]).filter(x=>x!=null);return v.reduce((a,b)=>a+b,0)/v.length})}
  const m=new Map(D.hist[k].map(z=>[z[0],z[1]]));let last=null;const raw=dates.map(d=>{if(m.has(d))last=m.get(d);return last});const b=raw.find(v=>v!=null);return raw.map(v=>v==null?null:(v/b-1)*100)};
 $("#chips").innerHTML=`<div class="chiprow">${["WL","SPY"].map(k=>`<button class="chip ${on.has(k)?"on":""}" data-k="${k}"><i style="background:${on.has(k)?col(k):LINE}"></i>${k=="WL"?"Benites Capital portfolio (equal-weight)":"SPY (S&P 500 benchmark)"}</button>`).join("")}</div><div class="chiprow"><span class="chl">Holdings</span>${HOLD.map(k=>`<button class="chip ${on.has(k)?"on":""}" data-k="${k}"><i style="background:${on.has(k)?col(k):LINE}"></i>${k}</button>`).join("")}</div>`;
 $("#chips").querySelectorAll(".chip").forEach(c=>c.onclick=()=>{const k=c.dataset.k;on.has(k)?on.delete(k):on.add(k);cmp()});
 const wlS=ser("WL");if(has("#cmpnote"))$("#cmpnote").textContent=wlNote;const S=keys.filter(k=>on.has(k)).map(k=>({pts:k=="WL"?wlS:ser(k),color:col(k),dash:dsh(k),w:k=="WL"?3:k=="SPY"?2.5:1.5,label:k}));
 $("#cmp").innerHTML=S.length?axisChart(S,{W:Math.max(300,$("#cmp").clientWidth||1200),H:innerWidth<640?260:340,dates,yf:v=>(v>0?"+":"")+fmt(v,0)+"%",zero:1,tip:(i,S)=>S.filter(s=>s.pts[i]!=null).slice().sort((a,b)=>b.pts[i]-a.pts[i]).map(s=>`<div class="tr"><b style="color:${s.color}">${s.label=="WL"?"Portfolio":s.label}</b><span class="num">${fp(s.pts[i],1)}</span></div>`).join("")})+`<div class="chips" style="margin:var(--s3) 0 0">${S.map(s=>{const v=s.pts[s.pts.length-1];return`<span class="cap num"><b style="color:${s.color}">${s.label=="WL"?"Portfolio":s.label}</b> ${fp(v,1)}${s.pts[0]==null?` <span class="cap">since ${md(dates[s.pts.findIndex(x=>x!=null)])} listing</span>`:""}</span>`}).join("")}</div>`:'<div class="empty">Select at least one line.</div>';
 $("#cmpr").innerHTML=["1M","3M","6M","1Y","YTD"].map(r=>`<button class="${r==cRange?"on":""}">${r}</button>`).join("");$("#cmpr").querySelectorAll("button").forEach(b=>b.onclick=()=>{cRange=b.textContent;cmp()})}
if(has("#big"))$("#big").innerHTML=D.big.map(b=>`<div class="it"><div class="h">${esc(b.headline)}</div><div class="b">${esc(b.why)}</div><div class="m"><a href="${esc(b.url)}" target="_blank" rel="noopener">${esc(b.source)}</a></div></div>`).join("");
/* treasuries */
let uRange="1Y";const UST=D.ust||{};
function bp(a,b){return a==null||b==null?null:(a-b)*100}
const fbp=v=>v==null?'<span class="cap">n/a</span>':`<span class="${v>=0?"up":"dn"}">${v>=0?"+":""}${v.toFixed(0)} bp</span>`;
if(has("#usttiles"))$("#usttiles").innerHTML=[["y2",(D.ust_src||{}).y2==="FRED"?"2-yr":"2-yr (futures)"],["y5","5-yr"],["y10","10-yr"],["y30","30-yr"]].map(([k,l])=>{const h=UST[k];if(!h||h.length<2)return"";const n=h.length,v=h[n-1][1];
 return`<div class="sc"><div class="n">${l} yield</div><div class="v num">${fmt(v,2)}%</div><div class="row"><span class="chg num">${fbp(bp(v,h[n-2][1]))} day</span>${spark(h)}</div><div class="cap">Close ${md(h[n-1][0])}</div></div>`}).join("");
function renderUST(){const h=UST.y10;if(!h){$("#usthist").innerHTML='<div class="empty">Treasury data unavailable.</div>';return}
 const i0=uRange=="5Y"?0:since(h,uRange),seg=h.slice(i0),pts=seg.map(z=>z[1]);
 $("#ur").innerHTML=["1M","3M","6M","1Y","5Y"].map(r=>`<button class="${r==uRange?"on":""}">${r}</button>`).join("");$("#ur").querySelectorAll("button").forEach(b=>b.onclick=()=>{uRange=b.textContent;renderUST()});
 $("#urc").innerHTML=`${uRange}: ${fbp(bp(pts[pts.length-1],pts[0]))}`;
 const W=Math.max(300,($("#ustc").clientWidth||800)-48);
 $("#uchart").innerHTML=axisChart([{pts,color:NAVY,w:2,label:1}],{W,H:innerWidth<640?220:300,dates:seg.map(z=>z[0]),yf:v=>fmt(v,2)+"%",area:1,tip:(i,S)=>{const d=i>0?bp(S[0].pts[i],S[0].pts[i-1]):null;return`<div class="tv num">${fmt(S[0].pts[i],3)}%</div>${d!=null?`<div class="num">${fbp(d)} vs. prior day</div>`:""}`}})}
/* TradingView official free Advanced Chart widget (attribution kept as shipped). Lazy: only called when a Live tab opens. */
const TV={AXP:"NYSE:AXP",HHH:"NYSE:HHH",INTC:"NASDAQ:INTC",JPM:"NYSE:JPM",LMT:"NYSE:LMT",MA:"NYSE:MA",MRNA:"NASDAQ:MRNA",MSFT:"NASDAQ:MSFT",NVDA:"NASDAQ:NVDA",PS:"NYSE:PS",RJF:"NYSE:RJF",SPY:"AMEX:SPY",TSM:"NYSE:TSM",UBER:"NYSE:UBER",V:"NYSE:V",FNMA:"OTC:FNMA",FMCC:"OTC:FMCC",XLP:"AMEX:XLP",XLE:"AMEX:XLE",XLF:"AMEX:XLF",ORCL:"NYSE:ORCL",
 "BZ=F":"TVC:UKOIL","GC=F":"TVC:GOLD","^VIX":"CAPITALCOM:VIX","DX-Y.NYB":"CAPITALCOM:DXY","^TNX":"US10Y"};
const TVNOTE={"^VIX":"Live is a VIX CFD; may differ from History.","DX-Y.NYB":"Live is a dollar index CFD; may differ from History.","BZ=F":"Live is a Brent CFD; History is the front-month future.","GC=F":"Live is spot gold; History is the front-month future."};
function tvEmbed(w,symbol,o={}){if(!w)return;w.innerHTML='<div class="tradingview-widget-container" style="height:100%;width:100%"><div class="tradingview-widget-container__widget" style="height:calc(100% - 32px);width:100%"></div><div class="tradingview-widget-copyright"><a href="https://www.tradingview.com/" rel="noopener nofollow" target="_blank"><span class="blue-text">Track all markets on TradingView</span></a></div></div>';
 const sc=document.createElement("script");sc.src="https://s3.tradingview.com/external-embedding/embed-widget-advanced-chart.js";sc.async=true;
 sc.text=JSON.stringify(Object.assign({autosize:true,symbol,interval:"D",range:"3M",timezone:"America/New_York",theme:"light",style:"3",locale:"en",allow_symbol_change:false,hide_side_toolbar:true,hide_volume:true,save_image:false,calendar:false,backgroundColor:cv("--surf"),gridColor:cv("--line"),lineColor:"#2962FF",topColor:"#2962FF",bottomColor:cv("--surf"),overrides:{"mainSeriesProperties.areaStyle.color1":"#2962FF","mainSeriesProperties.areaStyle.color2":cv("--surf"),"mainSeriesProperties.areaStyle.linecolor":"#2962FF"},support_host:"https://www.tradingview.com"},o));
 w.firstChild.appendChild(sc)}
let tvDone=false;function loadTV(){if(tvDone)return;tvDone=true;tvEmbed($("#tvw"),"US10Y",{interval:"5",range:"1D"})}
const asofNote=()=>"";
if(has("#ustab")){/* History is the default (live data is delayed); Live is the second tab */const ub=[...$("#ustab").querySelectorAll("button")],uSet=live=>{ub.forEach(x=>x.classList.toggle("on",(x.textContent=="Live")==live));$("#ustlive").style.display=live?"":"none";$("#usthist").style.display=live?"none":"";if(live)loadTV();else renderUST()};
ub.forEach(b=>b.onclick=()=>uSet(b.textContent=="Live"));uSet(location.hash=="#live")}
/* subscribe: posts to a Google Form (benitescapital@gmail.com) that feeds the "Benites Capital Digest Signups" Google Sheet */
const SUB_ENDPOINT="https://docs.google.com/forms/d/e/1FAIpQLSfui5Vi0ZWQRgHUaAv1l45w9y2qRbA8iajkcLYAe2DqajKfSw/formResponse",SUB_FIELD="entry.75554105";
document.querySelectorAll("form[data-sub]").forEach(f=>f.onsubmit=e=>{e.preventDefault();const em=f.email.value.trim(),m=f.querySelector(".msg");
 if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)){m.textContent="Enter a valid email address.";f.email.focus();return}
 m.textContent="Joining...";const body=new URLSearchParams();body.append(SUB_FIELD,em);
 fetch(SUB_ENDPOINT,{method:"POST",mode:"no-cors",headers:{"Content-Type":"application/x-www-form-urlencoded"},body}).then(()=>{m.textContent="You're on the list. The next digest lands in your inbox.";f.email.value=""}).catch(()=>m.textContent="Something went wrong. Try again.")});

/* sector heatmap (Markets): 11 S&P sector SPDRs, day change, built in data.js */
function renderSect(){if(!has("#sect"))return;const S=D.sectors||{},items=(S.items||[]).slice().sort((a,b)=>(b.chg??-Infinity)-(a.chg??-Infinity));
 const max=Math.max(1.5,...items.map(x=>Math.abs(x.chg||0)));
 $("#sect").innerHTML=items.length?items.map(x=>{const p=Math.min(1,Math.abs(x.chg)/max),dir=x.chg>=0?"g":"l",pct=(x.chg>=0?"+":"")+fmt(x.chg,2)+"%";
  return`<div class="stx ${dir}" style="--p:${p.toFixed(3)}"><div class="stx-n">${esc(x.name)}${D.tickers.includes(x.t)?'<span class="stx-h">Held</span>':""}</div><div class="stx-t">${esc(x.t)}</div><div class="stx-v num">${pct}</div></div>`}).join(""):'<div class="empty">Sector data unavailable.</div>';
 if(has("#sectasof")){const bits=[S.asof,S.source?"Data via "+S.source+".":""].filter(Boolean);$("#sectasof").textContent=bits.join(S.asof&&!String(S.asof).endsWith(".")?". ":" ")}}
renderSect();window.BC_sect=renderSect;
/* snapshot chart panel (index): History = our data, Live = TradingView */
let snSym=null,snLive=true,snRange="3M";
function renderSnap(){const pn=$("#snp");if(!snSym){pn.hidden=true;pn.innerHTML="";document.querySelectorAll(".sct").forEach(b=>b.classList.remove("on"));return}
 const s=D.snap.find(z=>z.sym==snSym),h=D.hist[snSym],tv=TV[snSym]&&snSym!="^TNX";document.querySelectorAll(".sct").forEach(b=>b.classList.toggle("on",b.dataset.sym==snSym));
 if(!tv)snLive=false;const i0=since(h,snRange),seg=h.slice(i0),pts=seg.map(z=>z[1]),yf=v=>s.pre+fmt(v,s.dec)+s.suf;pn.hidden=false;
 pn.innerHTML=`<div style="display:flex;align-items:center;gap:var(--s3);flex-wrap:wrap;margin-bottom:var(--s3)"><b style="font-size:var(--t-card)">${esc(s.name)}</b>
 <span class="seg" id="snt"><button class="${snLive?"":"on"}">History</button>${tv?`<button class="${snLive?"on":""}">Live</button>`:""}</span>
 <span class="seg" id="snr" style="${snLive?"display:none":""}">${["1M","3M","6M","1Y"].map(r=>`<button class="${r==snRange?"on":""}">${r}</button>`).join("")}</span>
 <button class="x" id="snx" aria-label="Close chart">&times;</button></div>
 ${snLive?`<div class="tvw" id="sntv"></div><div class="cap" style="margin-top:var(--s2)">Live via TradingView. ${esc(TVNOTE[snSym]||"")}</div>`
 :`<div class="chart">${axisChart([{pts,color:NAVY,w:2,label:1}],{W:Math.max(300,pn.clientWidth||900),H:innerWidth<640?220:280,dates:seg.map(z=>z[0]),yf,area:1,tip:(i,S)=>`<div class="tv num">${yf(S[0].pts[i])}</div>`})}</div>${asofNote()}`}`;
 $("#snt").querySelectorAll("button").forEach((b,k)=>b.onclick=()=>{snLive=k==1;renderSnap()});$("#snr").querySelectorAll("button").forEach(b=>b.onclick=()=>{snRange=b.textContent;renderSnap()});
 $("#snx").onclick=()=>{snSym=null;renderSnap()};if(snLive)tvEmbed($("#sntv"),TV[snSym])}
if(has("#snp"))document.querySelectorAll(".sct").forEach(b=>b.onclick=()=>{if(snSym==b.dataset.sym){snSym=null}else{snSym=b.dataset.sym;snLive=!!TV[snSym]}renderSnap();if(snSym)$("#snp").scrollIntoView({behavior:"smooth",block:"nearest"})});
document.querySelectorAll(".asof2").forEach(e=>e.innerHTML=asofNote());
/* old News & Events / calendar anchors: those sections were dropped Nov 14 2026; send people to Trending on Portfolio */
if(has("#wl")&&["#s-cal","#s-earn","#s-macro","#s-up","#s-feed","#s-big","#s-stock"].includes(location.hash))location.replace("markets.html#s-heads");
/* news page */
const item=i=>`<div class="it"><div class="h">${esc(i.headline)}</div>${i.summary?`<div class="b">${esc(i.summary)}</div>`:""}<div class="m"><a href="${esc(i.url)}" target="_blank" rel="noopener">${esc(i.source)}</a></div></div>`;
if(has("#stock"))$("#stock").innerHTML=D.tickers.filter(t=>(D.news[t]||[]).length).map(t=>`<div class="sn"><div class="sub2 lgh" style="margin:0 0 var(--s4)">${lg(t,"s")}<a href="portfolio.html#${t}">${t}</a> <span class="cap" style="font-weight:400">${esc(D.tick[t]?.name||"")}</span></div><div class="items">${D.news[t].map(item).join("")}</div></div>`).join("")||'<div class="empty">No stock news today.</div>';
if(has("#leaders"))$("#leaders").innerHTML=D.leaders.map(l=>`<div class="it"><div class="h">${esc(l.name)} <span class="cap" style="font-weight:400">${esc(l.title||"")}</span></div><div class="b">${esc(l.text)}</div><div class="m">${esc(l.format)} · ${esc(l.date)} · <a href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.source)}</a></div></div>`).join("")||'<div class="empty">No new commentary today.</div>';
/* overview previews */
if(has("#pv-ust")){const h=UST.y10;if(h){const n=h.length,v=h[n-1][1];$("#pv-ust").innerHTML=`<div class="big1 num">${fmt(v,2)}%</div><div class="chg num">${fbp(bp(v,h[n-2][1]))} today</div><div style="margin-top:var(--s3)">${spark(h).replace('width="80" height="28"','width="100%" height="56" preserveAspectRatio="none"')}</div><div class="cap">10-year yield, last 30 sessions</div>`}}
if(has("#pv-mov")){const ts=D.tickers.filter(t=>D.hist[t]).sort((a,b)=>P[b].d1-P[a].d1),pick=[...ts.slice(0,3),...ts.slice(-3)];$("#pv-mov").innerHTML=pick.map(t=>`<div class="mv"><a href="portfolio.html#${t}"><b>${t}</b></a><span class="num">$${fmt(P[t].price)} &nbsp;${fp(P[t].d1)}</span></div>`).join("")}
if(has("#pv-earn"))$("#pv-earn").innerHTML=EARN.slice(0,3).map(c=>`<div class="mv"><span><b>${c.t?`<a href="portfolio.html#${esc(c.t)}" style="color:var(--ink)">${esc(c.t)}</a>`:esc(c.title)}</b> <span class="cap">${esc(c.time||"")}</span></span><span class="num" style="color:var(--blue);font-weight:600">${md(c.date)}</span></div>`).join("")||'<div class="empty">No earnings in the next 14 days.</div>';
if(has("#pv-big"))$("#pv-big").innerHTML=D.big.slice(0,2).map(b=>`<div class="it" style="margin-bottom:var(--s3)"><div class="h">${esc(b.headline)}</div><div class="m"><a href="${esc(b.url)}" target="_blank" rel="noopener">${esc(b.source)}</a></div></div>`).join("");
/* sidebar nav: mobile drawer */
(function(){const hb=$(".hamb"),setD=o=>{document.body.classList.toggle("drawer",o);hb.setAttribute("aria-expanded",o)};hb.onclick=()=>setD(!document.body.classList.contains("drawer"));
 $(".scrim").onclick=()=>setD(false);document.addEventListener("keydown",e=>{if(e.key=="Escape")setD(false)});addEventListener("resize",()=>{if(innerWidth>900)setD(false)});
 document.querySelectorAll(".sb a").forEach(a=>a.addEventListener("click",()=>setD(false)));
 document.querySelectorAll('a[href^="#s-sub"]').forEach(a=>a.addEventListener("click",e=>{const t=$(a.getAttribute("href"))||$("#s-sub2");if(t){e.preventDefault();setD(false);t.scrollIntoView({behavior:"smooth",block:"center"});setTimeout(()=>t.querySelector("input").focus({preventScroll:true}),500)}}))})();
/* page summary card: bullets generated from data only */
(function(){if(!has("#sumt"))return;const pgn=document.body.dataset.page,S=$("#sums"),pct=v=>fp(v);let L=[];
 const sents=t=>String(t||"").split(/(?<=[.!?])\s+(?=[A-Z"\u201C])/).map(x=>esc(x.trim())).filter(Boolean);
 if(pgn=="markets"){L=Array.isArray(D.topline_points)&&D.topline_points.length?D.topline_points.map(esc):sents(D.topline);S.textContent="From today's digest"}
 else if(pgn=="index"){const hs=D.tickers.filter(t=>t!="SPY"&&P[t]&&P[t].d1!=null),wl=hs.reduce((a,t)=>a+P[t].d1,0)/hs.length,sp=P.SPY?.d1,srt=hs.slice().sort((a,b)=>P[b].d1-P[a].d1),hi=srt[0],lo=srt[srt.length-1];
  L=[`Portfolio <b>${pct(wl)}</b> today${sp==null?"":`, ${wl>=sp?"ahead of":"behind"} SPY at ${pct(sp)}`}.`,`Top mover: <b>${hi}</b> ${pct(P[hi].d1)} (${esc(D.tick[hi].name)}).`,`Bottom mover: <b>${lo}</b> ${pct(P[lo].d1)} (${esc(D.tick[lo].name)}).`];
  S.textContent=`Equal weight, ${hs.length} holdings vs. prior close.`}
 else if(pgn=="calendar"){const now=D.lastbar,lim=new Date(now+"T12:00:00");lim.setDate(lim.getDate()+7);const k=lim.toISOString().slice(0,10);let ev=D.cal.filter(c=>c.date>=now&&c.date<=k);if(!ev.length)ev=D.cal.slice(0,3);
  L=ev.slice(0,3).map(c=>`<b>${wd(c.date)}</b>: ${esc(c.kind=="Earnings"?(c.t||c.title)+" earnings":c.title)}${c.time?" ("+esc(c.time.toLowerCase())+")":""}.`);
  if(D.macro_note)L.push("Macro: "+esc(D.macro_note));if(!L.length)L=["Nothing scheduled in the next 14 days."];S.textContent="Earnings dates via Yahoo Finance; macro from today's digest."}
 else if(pgn=="news"){/* Top line (merged with the old What matters now): digest bullets, each linked to its source story; next event lives in the calendar below */
  const STOP=new Set("about after ahead also amid back been from have into last more next over said says than that their them then they this were what when which while will with would week weeks".split(" ")),
   wds=t=>new Set(String(t||"").toLowerCase().replace(/[^a-z0-9$% ]/g," ").split(/\s+/).filter(w=>w.length>3&&!STOP.has(w))),
   ov=(A,B)=>{let n=0;A.forEach(w=>{if(B.has(w))n++});return n};
  const pool=[...D.big.map(x=>({h:x.headline,t:x.headline+" "+x.why,source:x.source,url:x.url})),
   ...D.tickers.flatMap(t=>(D.news[t]||[]).slice(0,3).map(x=>({h:x.headline,t:x.headline+" "+(x.why||x.summary||"")+" "+((D.tick[t]||{}).name||""),source:x.source,url:x.url})))].filter(x=>x.url);
  let pts=Array.isArray(D.topline_points)&&D.topline_points.length?D.topline_points:String(D.topline||"").split(/(?<=[.!?])\s+(?=[A-Z"\u201C])/).map(x=>x.trim()).filter(Boolean);
  if(!pts.length)pts=D.big.slice(0,3).map(x=>x.headline+".");
  const used=new Set(),BIG=new Set(D.big.map(x=>x.url)),WHY=Object.fromEntries(D.big.map(x=>[x.url,x.why]));
  const li=(lead,src,why)=>`<span class="tll">${lead}</span>${src?` <a class="tls" href="${esc(src.url)}" target="_blank" rel="noopener">${esc(src.source)}</a>`:""}${why?`<div class="tlw">${esc(why)}</div>`:""}`;
  const HERO=document.querySelector(".dhero")?.dataset.lead||"";
  L=pts.slice(0,4).map(p=>{const W=wds(p);let best=null,bs=1;pool.forEach(x=>{if(used.has(x.url))return;const sc=ov(W,wds(x.t));if(sc>bs){bs=sc;best=x}});if(best)used.add(best.url);
   if(best&&HERO&&best.url==HERO)return null;/* already the lead story in the photo above */
   return li(esc(p),best,best&&BIG.has(best.url)?WHY[best.url]:"")}).filter(Boolean);
  /* the rest of Big picture: stories the digest top line did not cover */
  D.big.filter(x=>!used.has(x.url)).forEach(x=>L.push(li(esc(x.headline)+".",x,x.why)));
  S.innerHTML='From today\'s digest. <a href="#s-cal">Next event in the calendar</a>'}
 $("#sumt").outerHTML=`<ul class="bul" id="sumt">${L.slice(0,8).map(x=>`<li>${x}</li>`).join("")}</ul>`})();
/* report calendar tiles (Portfolio): latest beat/miss + next report; click selects the holding */
if(has("#ecal")&&D.earn){const TS=D.tickers.filter(t=>ER[t]),run=D.run||D.lastbar,dd=(a,b)=>(new Date(b+"T12:00:00")-new Date(a+"T12:00:00"))/864e5;
 const recent=t=>{const h=lastH(t);return h&&dd(h.date,run)<=45&&dd(h.date,run)>=-1};
 const order=[...TS.filter(recent).sort((a,b)=>lastH(b).date.localeCompare(lastH(a).date)),...TS.filter(t=>!recent(t)&&eNext(t)).sort((a,b)=>eNext(a).date.localeCompare(eNext(b).date)),...TS.filter(t=>!recent(t)&&!eNext(t))];
 window.BC_ecal=()=>{$("#ecal").innerHTML=order.map(t=>{const r=recent(t),h=lastH(t),n=eNext(t);
  const result=r&&!h.pending&&h.eps!=null&&h.est!=null?echip(h.surprise):"";
  const status=r?'<span class="ech st">Reported</span>':(n?'<span class="ech st">Upcoming</span>':"");
  const last=r?`${md(h.date)}${h.time?" · "+h.time:""}${h.pending?' <span class="cap">results pending</span>':""}`:"";
  const next=n?(r?"Next ":"Next ")+md(n.date)+(n.time?" · "+n.time:""):"Date not set";
  return`<button class="ect${t==sel?" on":""}" data-t="${t}" aria-pressed="${t==sel}"><div class="ett"><span class="lgn">${lg(t,"s")}<b>${t}</b></span><span class="ect-res">${result}</span></div><div class="cap">${esc((D.tick[t]||{}).name||t)}</div><div class="ewn num rp">${last||"&nbsp;"}</div><div class="ewn num ewx"><span>${next}</span>${status}</div></button>`}).join("");
  $("#ecal").querySelectorAll(".ect").forEach(b=>b.onclick=()=>{select(b.dataset.t);history.replaceState(null,"","#"+b.dataset.t);$("#s-earnd").style.display!="none"&&$("#s-earnd").scrollIntoView({behavior:"smooth",block:"start"})})};
 BC_ecal()}
/* trending headlines per holding (top of Portfolio), from today's digest */
if(has("#heads")){/* Nov 9 2026: Stock news and Leaders on the record moved here from News & Events; each quote shows once, under its company */
 const LQ={};D.leaders.forEach(l=>{const ts=l.tickers||[],k=ts.find(t=>(D.news[t]||[]).length)||ts[0];if(k)(LQ[k]=LQ[k]||[]).push(l)});
 const ts=D.tickers.filter(t=>(D.news[t]||[]).length||LQ[t]).sort((a,b)=>Math.abs(P[b]?.d1??0)-Math.abs(P[a]?.d1??0));
 const hl=i=>`<a class="hl" href="${esc(i.url)}" target="_blank" rel="noopener"><span class="h">${esc(i.headline)}</span>${i.summary?`<span class="hs">${esc(i.summary)}</span>`:""}<span class="cap">${esc(i.source)}</span></a>`;
 const q=l=>`<div class="hq"><div class="hqn"><b>${esc(l.name)}</b> <span class="cap">${esc(l.title||"")}</span></div><div class="hqt" tabindex="0" role="button" aria-expanded="false" title="Show full quote">${esc(l.text)}</div><div class="cap">${esc(l.format||"")}${l.date?" · "+esc(l.date):""} · <a href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.source)}</a></div></div>`;
 const boxes=ts.map(t=>{const N=D.news[t]||[];return`<div class="hb"><div class="hbh">${lg(t,"s")}<a href="${has("#wl")?"":"portfolio.html"}#${t}" data-t="${t}" class="hbt">${t}</a><span class="cap hbn">${esc(SHORTN[t]||D.tick[t]?.name||"")}</span><span class="chg num">${fp(P[t]?.d1)}</span></div>${N.slice(0,3).map(hl).join("")}${N.length>3?`<details class="hmore"><summary>${N.length-3} more</summary>${N.slice(3).map(hl).join("")}</details>`:""}${LQ[t]?`<div class="k2 hqk">On the record</div>${q(LQ[t][0])}${LQ[t].length>1?`<details class="hmore hqm"><summary>${LQ[t].length-1} more from ${esc(LQ[t].slice(1).map(l=>l.name.split(" ").pop()).join(", "))}</summary>${LQ[t].slice(1).map(q).join("")}</details>`:""}`:""}</div>`}).join("")||'<div class="empty">No holding-specific headlines in today\'s digest.</div>';
 const H=$("#heads");let lastN=0;
 const pack=()=>{const n=innerWidth>=1100?4:innerWidth>=640?2:1;const items=[...H.querySelectorAll(".hb")];if(!items.length){H.innerHTML=boxes;return}
  H.classList.add("mas");const cols=Array.from({length:n},()=>{const c=document.createElement("div");c.className="hcol";return c});
  H.replaceChildren(...cols);const hts=new Array(n).fill(0);
  /* measure at column width, then drop each box (already sorted by move size) into the shortest column */
  items.forEach(el=>{cols[0].appendChild(el)});const sz=items.map(el=>el.getBoundingClientRect().height);
  /* top row = the n biggest movers in order; the rest go tallest-first into the shortest column so columns end level */
  items.slice(0,n).forEach((el,i)=>{cols[i].appendChild(el);hts[i]+=sz[i]+24});
  items.map((el,i)=>[el,sz[i]]).slice(n).sort((a,b)=>b[1]-a[1]).forEach(([el,h])=>{const k=hts.indexOf(Math.min(...hts));cols[k].appendChild(el);hts[k]+=h+24});lastN=n};
 H.innerHTML=boxes;H.querySelectorAll(".hqt").forEach(q=>{const tg=()=>{const o=q.classList.toggle("open");q.setAttribute("aria-expanded",o);pack()};q.onclick=tg;q.onkeydown=e=>{if(e.key=="Enter"||e.key==" "){e.preventDefault();tg()}}});H.querySelectorAll("details").forEach(d=>d.addEventListener("toggle",pack));pack();let rzh;addEventListener("resize",()=>{clearTimeout(rzh);rzh=setTimeout(pack,150)});
 if(has("#wl"))$("#heads").querySelectorAll(".hbt").forEach(a=>a.onclick=e=>{e.preventDefault();select(a.dataset.t,true);if(innerWidth>=1100)$("#s-port").scrollIntoView({behavior:"smooth",block:"start"})})}
/* portfolio.html is the Investment Watchlist; index.html is the landing page, which forwards old index.html#TICKER links here */
/* old overview anchors moved to markets.html */
if(has("#wl")&&["#s-snap","#ustc","#hist","#usttiles","#s-sub"].includes(location.hash)&&location.hash!="#s-sub")location.replace("markets.html"+location.hash);
if(has("#wl")&&location.hash=="#s-heads")location.replace("markets.html#s-heads");/* Trending headlines moved to Macro Market (Dec 14 2026) */
/* ticker deep link: portfolio.html#NVDA */
if(has("#wl")&&(D.dropped||[]).includes(decodeURIComponent(location.hash.slice(1)).toUpperCase()))history.replaceState(null,"",location.pathname+location.search);/* preview: FNMA/FMCC/INTC left the portfolio; old links open the page at the top */
if(has("#wl")){const hk=decodeURIComponent(location.hash.slice(1)).toUpperCase();const dl=D.tickers.includes(hk);renderWL();if(dl)select(hk);if(dl)setTimeout(()=>$("#detail").scrollIntoView({block:"start"}),50)}
if(has("#cmp"))cmp();let rz;addEventListener("resize",()=>{clearTimeout(rz);rz=setTimeout(()=>{if(has("#detail")&&sel&&!dLive)renderDetail();if(has("#cmp"))cmp();if(has("#usthist")&&$("#usthist").style.display!="none")renderUST()},150)});



/* TradingView live widgets (free, official embeds, branding kept) */
function tvWidget(el,kind,cfg){if(!el)return;el.innerHTML='<div class="tradingview-widget-container"><div class="tradingview-widget-container__widget"></div><div class="tradingview-widget-copyright"><a href="https://www.tradingview.com/" rel="noopener nofollow" target="_blank"><span class="blue-text">Track all markets on TradingView</span></a></div></div>';
 const sc=document.createElement("script");sc.src="https://s3.tradingview.com/external-embedding/embed-widget-"+kind+".js";sc.async=true;sc.text=JSON.stringify(Object.assign({colorTheme:"light",isTransparent:true,locale:"en"},cfg));el.firstChild.appendChild(sc)}
const LIVE=D.tickers.filter(t=>TV[t]);
tvWidget($("#tape"),"ticker-tape",{symbols:LIVE.map(t=>({proName:TV[t],title:t})),showSymbolLogo:false,displayMode:"compact"});


/* home: Watchlist today as three KPI stat boxes (same data as summary) */
(function(){if(document.body.dataset.page!="index"||!has("#s-top"))return;
 const hs=D.tickers.filter(t=>t!="SPY"&&P[t]&&P[t].d1!=null);if(!hs.length)return;
 const wl=hs.reduce((a,t)=>a+P[t].d1,0)/hs.length,sp=P.SPY?.d1,srt=hs.slice().sort((a,b)=>P[b].d1-P[a].d1),hi=srt[0],lo=srt.at(-1);
 const kv=v=>`<div class="kv ${v>=0?"g":"l"}">${v>=0?"+":""}${fmt(v,2)}%</div>`,nm=t=>esc((typeof SHORTN!="undefined"&&SHORTN[t])||D.tick[t].name);
 const mv=(lab,t)=>`<section class="card kpi"><div class="kl">${lab}</div>${lg(t,"kpl")}${kv(P[t].d1)}<div class="kid"><b>${t}</b><span>${esc(D.tick[t].name)}</span></div></section>`;
 const df=sp==null?null:wl-sp,pill=df==null?"":`<span class="kpill ${df>=0?"g":"l"}">${df>=0?"Ahead of":"Behind"} SPY by ${fmt(Math.abs(df),2)} pts</span>`;
 const w=document.createElement("div");w.className="kpiw";w.id="s-top";
 w.innerHTML=`<div class="kpis"><section class="card kpi"><div class="kl">Watchlist today</div><span class="lg kpl kshield"><img src="favicon.svg" alt=""></span>${kv(wl)}<div class="kid">${pill}<span>${sp==null?"":`SPY ${sp>=0?"+":""}${fmt(sp,2)}% · `}Equal weight, ${hs.length} holdings vs. prior close.</span></div></section>${mv("Top mover",hi)}${mv("Bottom mover",lo)}</div>`;
 $("#s-top").replaceWith(w);w.parentElement.classList.add("kprow")})();
/* holdings: equal visible whitespace between ALL columns */
(function(){const t=$("#wl");if(!t)return;let busy=false;
 const cw=e=>{const g=document.createRange();g.selectNodeContents(e.querySelector(".thl,.tkw")||e);return g.getBoundingClientRect().width};
 function eq(){if(busy)return;busy=true;const hs=[...t.tHead.rows[0].cells];t.style.setProperty("--gx","0px");hs.forEach(h=>h.style.width="");
  const vis=hs.map((h,i)=>h.offsetWidth?i:-1).filter(i=>i>=0),rows=[...t.tBodies[0].rows].filter(r=>r.dataset.t);
  const W=vis.map(i=>Math.ceil(Math.max(cw(hs[i]),...rows.map(r=>r.cells[i]&&r.cells[i].offsetWidth?cw(r.cells[i]):0))));
  const edge=parseFloat(getComputedStyle(hs[0]).paddingLeft)||12,avail=t.parentElement.clientWidth-2*edge,gap=Math.max(8,Math.floor((avail-W.reduce((a,b)=>a+b,0))/(vis.length-1)));
  t.style.setProperty("--gx",gap+"px");vis.forEach((i,k)=>{hs[i].style.width=(k==0?W[k]+edge:W[k]+gap+(k==vis.length-1?edge:0))+"px"});t.dataset.gap=gap;busy=false}
 window.BC_eqCols=eq;new MutationObserver(()=>requestAnimationFrame(eq)).observe(t.tBodies[0],{childList:true});addEventListener("resize",()=>requestAnimationFrame(eq));document.fonts&&document.fonts.ready.then(eq);setTimeout(eq,50)})();
/* holdings: grow rows evenly to fill card at 1440+ (min 52px) */
(function(){const t=$("#wl");if(!t)return;const mq=matchMedia("(min-width:1440px)");
 function fill(){const p=$("#s-port"),rows=[...t.tBodies[0].rows].filter(r=>r.dataset.t);t.style.removeProperty("--row-h");if(!mq.matches||!rows.length)return;
  const pb=p.getBoundingClientRect(),pad=parseFloat(getComputedStyle(p).paddingBottom),tb=t.getBoundingClientRect(),after=[...p.children].filter(e=>e.getBoundingClientRect().top>=tb.bottom-1).reduce((a,e)=>a+e.getBoundingClientRect().height+parseFloat(getComputedStyle(e).marginTop),0);
  const free=pb.bottom-pad-after-tb.bottom;if(free<=1)return;const h=Math.floor((rows.length*52+free)/rows.length*10)/10;t.style.setProperty("--row-h",Math.max(52,h)+"px")}
 const go=()=>requestAnimationFrame(fill);new ResizeObserver(go).observe($("#detail")||t);new MutationObserver(go).observe(t.tBodies[0],{childList:true});addEventListener("resize",go);setTimeout(fill,100)})();

/* Markets weekly headline carousel (Nov 15 2026; moved from Portfolio Dec 1 2026): arrows, dots, swipe, 7s auto-advance paused on hover and when reduced-motion is on. ?slide=2 or #slide-2 selects a slide for previews. */
(function(){const root=document.querySelector(".dcarousel");if(!root)return;
 const track=root.querySelector(".dcarousel-track"),slides=[...root.querySelectorAll(".dcarousel-slide")],n=slides.length;
 if(!track||n<2)return;
 const dots=[...root.querySelectorAll(".dcarousel-dot")],prev=root.querySelector(".dcarousel-btn.prev"),next=root.querySelector(".dcarousel-btn.next");
 const reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;
 let i=0,timer=null,hovering=false,startX=0,dx=0,dragging=false;
 const q=parseInt(new URLSearchParams(location.search).get("slide")||"",10);
 const pinned=q>=1&&q<=n;if(pinned)i=q-1;
 const h=location.hash.match(/^#slide-(\d+)$/);if(h){const k=+h[1];if(k>=1&&k<=n){i=k-1}}
 function go(k,animate){i=((k%n)+n)%n;track.style.transition=(!animate||reduce)?"none":"";track.style.transform="translateX("+(-i*100)+"%)";
  slides.forEach((s,j)=>s.setAttribute("aria-hidden",j!==i));dots.forEach((d,j)=>{d.classList.toggle("on",j===i);d.setAttribute("aria-current",j===i?"true":"false")});}
 function stop(){if(timer){clearInterval(timer);timer=null}}
 function start(){stop();if(reduce||n<2||hovering||document.hidden||pinned||h)return;timer=setInterval(()=>go(i+1,true),7000)}
 go(i,false);start();
 root.addEventListener("mouseenter",()=>{hovering=true;stop()});
 root.addEventListener("mouseleave",()=>{hovering=false;start()});
 root.addEventListener("focusin",()=>{hovering=true;stop()});
 root.addEventListener("focusout",()=>{if(!root.contains(document.activeElement)){hovering=false;start()}});
 document.addEventListener("visibilitychange",()=>{document.hidden?stop():start()});
 if(prev)prev.onclick=()=>{go(i-1,true);stop();start()};
 if(next)next.onclick=()=>{go(i+1,true);stop();start()};
 dots.forEach((d,j)=>d.onclick=()=>{go(j,true);stop();start()});
 const vp=root.querySelector(".dcarousel-viewport")||root;
 vp.addEventListener("touchstart",e=>{startX=e.changedTouches[0].clientX;dx=0;dragging=true;stop()},{passive:true});
 vp.addEventListener("touchmove",e=>{if(!dragging)return;dx=e.changedTouches[0].clientX-startX},{passive:true});
 vp.addEventListener("touchend",()=>{if(!dragging)return;dragging=false;if(Math.abs(dx)>40)go(i+(dx<0?1:-1),true);start()});
})();

/* Active Exposure (Dec 13 2026): sortable Personal book table and price performance chart. Uses D.hist from data.js, which the daily build refreshes. Percent returns only. */
(function(){
 if(has("#op-tbl")){const tb=$("#op-tbl tbody");let k="wt",d=-1;
  const draw=()=>{$("#op-tbl").querySelectorAll("thead th[data-k]").forEach(h=>{const on=h.dataset.k==k;h.classList.toggle("on",on);h.setAttribute("aria-sort",on?(d<0?"descending":"ascending"):"none");h.querySelector(".ar").textContent=on?(d<0?"\u25BC":"\u25B2"):""});
   [...tb.rows].sort((a,b)=>d*(+a.dataset[k]-+b.dataset[k])).forEach(r=>tb.appendChild(r))};
  $("#op-tbl").querySelectorAll("thead th[data-k]").forEach(h=>{const go=()=>{const nk=h.dataset.k;d=nk==k?-d:-1;k=nk;draw()};h.onclick=go;h.onkeydown=e=>{if(e.key=="Enter"||e.key==" "){e.preventDefault();go()}}});
  draw()}
 if(has("#opchart")&&D&&D.hist&&D.hist.SPY){
  const SER=[["HHH","var(--ink)","",2],["SPY","#9DB8FF","",2],["UBER","var(--blue)","",2],["BOOK","var(--ink)","6 4",2.5]];
  const NM={HHH:"HHH",SPY:"SPY",UBER:"UBER",BOOK:"Personal book"},WT0={HHH:.470,SPY:.413,UBER:.117};
  let rg="1Y";
  const draw=()=>{const WT=window.BC_WT||WT0,sh=D.hist.SPY,i0=since(sh,rg),dates=sh.slice(i0).map(z=>z[0]);
   const ser=k=>{const m=new Map(D.hist[k].map(z=>[z[0],z[1]]));let last=null;const raw=dates.map(d=>{if(m.has(d))last=m.get(d);return last});const b=raw.find(v=>v!=null);return raw.map(v=>v==null?null:(v/b-1)*100)};
   const S={HHH:ser("HHH"),SPY:ser("SPY"),UBER:ser("UBER")};
   S.BOOK=dates.map((_,i)=>S.HHH[i]==null||S.SPY[i]==null||S.UBER[i]==null?null:WT.HHH*S.HHH[i]+WT.SPY*S.SPY[i]+WT.UBER*S.UBER[i]);
   const L=SER.map(([k,c,ds,w])=>({pts:S[k],color:c,dash:ds,w,label:k}));
   $("#opchart").innerHTML=axisChart(L,{W:Math.max(300,$("#opchart").clientWidth||900),H:innerWidth<640?240:320,dates,yf:v=>(v>0?"+":"")+fmt(v,0)+"%",zero:1,tip:(i,Q)=>Q.filter(s=>s.pts[i]!=null).slice().sort((a,b)=>b.pts[i]-a.pts[i]).map(s=>`<div class="tr"><b style="color:${s.label=="SPY"?"var(--ink)":s.color}">${NM[s.label]}</b><span class="num">${fp(s.pts[i],1)}</span></div>`).join("")});
   $("#opchips").innerHTML=SER.map(([k,c,ds])=>`<span class="cap num opcl"><i style="background:${c}${ds?";background:repeating-linear-gradient(90deg,"+c+" 0 5px,transparent 5px 8px)":""}"></i><b>${NM[k]}</b> ${fp(S[k][S[k].length-1],1)}</span>`).join("")+`<span class="cap num">since ${md(dates[0])} close</span>`;
   $("#opr").innerHTML=["1M","3M","YTD","1Y"].map(r=>`<button type="button" class="${r==rg?"on":""}">${r}</button>`).join("");
   $("#opr").querySelectorAll("button").forEach(b=>b.onclick=()=>{rg=b.textContent;draw()})};
  draw();window.BC_opdraw=draw;let rt;addEventListener("resize",()=>{clearTimeout(rt);rt=setTimeout(draw,150)})}
})();

/* Donut hover/tap tooltip (Dec 13 2026): custom tooltip styled like the chart tooltip, replaces native <title>. */
(function(){
 document.querySelectorAll("svg.opd").forEach(svg=>{
  const wrap=svg.parentNode;wrap.classList.add("opdw");
  let tip=null,cur=null;
  const hide=()=>{if(tip)tip.style.display="none";svg.classList.remove("hov");svg.querySelectorAll(".ops.on").forEach(e=>e.classList.remove("on"));cur=null};
  const show=(seg,x,y)=>{
   if(!tip){tip=document.createElement("div");tip.className="tip";wrap.appendChild(tip)}
   if(cur!==seg){svg.querySelectorAll(".ops.on").forEach(e=>e.classList.remove("on"));seg.classList.add("on");svg.classList.add("hov");cur=seg}
   tip.innerHTML='<div class="tr"><b>'+seg.dataset.l+'</b><span class="num">'+seg.dataset.v+'</span></div>';
   tip.style.display="block";
   const wr=wrap.getBoundingClientRect(),tw=tip.offsetWidth,th=tip.offsetHeight;
   let L=x-wr.left+12,T=y-wr.top-th-10;if(L+tw>wr.width)L=x-wr.left-tw-12;if(T<0)T=y-wr.top+14;
   tip.style.left=Math.max(0,L)+"px";tip.style.top=T+"px"};
  svg.addEventListener("pointermove",e=>{const seg=e.target.closest&&e.target.closest(".ops");if(!seg){if(e.pointerType=="mouse")hide();return}show(seg,e.clientX,e.clientY)});
  svg.addEventListener("pointerdown",e=>{const seg=e.target.closest&&e.target.closest(".ops");if(seg)show(seg,e.clientX,e.clientY);else hide()});
  svg.addEventListener("pointerleave",e=>{if(e.pointerType=="mouse")hide()});
  document.addEventListener("pointerdown",e=>{if(!svg.contains(e.target))hide()});
 });
})();


/* Trending stories carousel on Macro Market (Dec 18 2026, preview): arrows, dots, keyboard, swipe, auto-advance paused on hover/focus/hidden tab. ?slide=N or #story-N pins a slide. */
(function(){const root=document.querySelector(".tcar");if(!root)return;
 const vp=root.querySelector(".tcar-vp"),track=root.querySelector(".tcar-track"),slides=[...root.querySelectorAll(".tcar-slide")],n=slides.length;if(!track||!n)return;
 const dots=[...root.querySelectorAll(".tcar-dot")],caps=[...root.querySelectorAll(".tcar-cap")],prev=root.querySelector(".tcar-btn.prev"),next=root.querySelector(".tcar-btn.next"),live=root.querySelector(".tcar-live");
 const reduce=matchMedia("(prefers-reduced-motion: reduce)").matches,iv=parseInt(root.dataset.interval||"7000",10)||7000;
 let i=0,timer=null,hovering=false,focused=false,sx=0,sy=0,dx=0,swiping=false,moved=false;
 const q=parseInt(new URLSearchParams(location.search).get("slide")||"",10),h=(location.hash.match(/^#story-(\d+)$/)||[])[1];
 const pinned=(q>=1&&q<=n)||(+h>=1&&+h<=n);if(q>=1&&q<=n)i=q-1;else if(+h>=1&&+h<=n)i=+h-1;
 vp.tabIndex=0;
 function go(k,animate,announce){i=((k%n)+n)%n;track.style.transition=(!animate||reduce)?"none":"";track.style.transform="translateX("+(-i*100)+"%)";
  slides.forEach((s,j)=>{const on=j===i;s.setAttribute("aria-hidden",on?"false":"true");const a=s.querySelector("a");if(a)a.tabIndex=on?0:-1});
  dots.forEach((d,j)=>{d.classList.toggle("on",j===i);d.setAttribute("aria-current",j===i?"true":"false")});
  caps.forEach((c,j)=>{c.classList.toggle("on",j===i);c.hidden=j!==i});
  if(announce&&live){const t=caps[i]&&caps[i].querySelector(".tcar-h");live.textContent="Story "+(i+1)+" of "+n+(t?": "+t.textContent:"")}}
 function stop(){if(timer){clearInterval(timer);timer=null}}
 function start(){stop();if(reduce||n<2||hovering||focused||document.hidden||pinned)return;timer=setInterval(()=>go(i+1,true),iv)}
 go(i,false);start();
 root.addEventListener("mouseenter",()=>{hovering=true;stop()});
 root.addEventListener("mouseleave",()=>{hovering=false;start()});
 root.addEventListener("focusin",()=>{focused=true;stop()});
 root.addEventListener("focusout",()=>{setTimeout(()=>{if(!root.contains(document.activeElement)){focused=false;start()}},0)});
 document.addEventListener("visibilitychange",()=>{document.hidden?stop():start()});
 if(prev)prev.onclick=()=>{go(i-1,true,true);start()};
 if(next)next.onclick=()=>{go(i+1,true,true);start()};
 dots.forEach((d,j)=>d.onclick=()=>{go(j,true,true);start()});
 root.addEventListener("keydown",e=>{if(e.key==="ArrowLeft"){e.preventDefault();go(i-1,true,true);start()}else if(e.key==="ArrowRight"){e.preventDefault();go(i+1,true,true);start()}else if(e.key==="Home"){e.preventDefault();go(0,true,true)}else if(e.key==="End"){e.preventDefault();go(n-1,true,true)}});
 vp.addEventListener("touchstart",e=>{const t=e.changedTouches[0];sx=t.clientX;sy=t.clientY;dx=0;swiping=true;moved=false;stop()},{passive:true});
 vp.addEventListener("touchmove",e=>{if(!swiping)return;const t=e.changedTouches[0];dx=t.clientX-sx;if(Math.abs(dx)>8&&Math.abs(dx)>Math.abs(t.clientY-sy))moved=true},{passive:true});
 vp.addEventListener("touchend",()=>{if(!swiping)return;swiping=false;if(moved&&Math.abs(dx)>40)go(i+(dx<0?1:-1),true,true);start()});
 vp.addEventListener("touchcancel",()=>{swiping=false;start()});
 vp.addEventListener("click",e=>{if(moved){e.preventDefault();e.stopPropagation();moved=false}},true);
})();
