/* Live market data (Dec 14 2026). Polls quotes.json, which a scheduled job (update_quotes.py) refreshes every few minutes during
   US market hours, and updates prices, day change, weights, upside, the performance chart, the sector heatmap and the snapshot tiles in place.
   If quotes.json is missing, old or fails to load, the page keeps the data.js values. */
(function(){
const D=window.BC_DATA;if(!D||!D.hist)return;
const BOOK={HHH:760,UBER:225,SPY:68},ET="America/New_York",doc=document,q1=s=>doc.querySelector(s),qa=s=>[...doc.querySelectorAll(s)];
const tET=d=>new Date(d).toLocaleTimeString("en-US",{timeZone:ET,hour:"numeric",minute:"2-digit"})+" ET";
const mdS=s=>new Date(s+"T12:00:00").toLocaleDateString("en-US",{month:"short",day:"numeric"});
const mdL=s=>new Date(s+"T12:00:00").toLocaleDateString("en-US",{month:"short",day:"numeric",year:"numeric"});
const wdL=s=>new Date(s+"T12:00:00").toLocaleDateString("en-US",{weekday:"long"});
const f2=v=>v.toLocaleString("en-US",{minimumFractionDigits:2,maximumFractionDigits:2});
const sg=(v,d=1)=>(v>=0?"+":"-")+Math.abs(v).toFixed(d)+"%";
const H=t=>D.hist[t],lastP=t=>{const h=H(t);return h&&h.length?h[h.length-1][1]:null},prevP=t=>{const h=H(t);return h&&h.length>1?h[h.length-2][1]:null};
const todayET=()=>new Date().toLocaleDateString("en-CA",{timeZone:ET});
let Q=null;
function flash(el,dir){el.classList.remove("lv-up","lv-dn");void el.offsetWidth;el.classList.add(dir>0?"lv-up":"lv-dn");setTimeout(()=>el.classList.remove("lv-up","lv-dn"),1700)}
/* set text or html; flash when the number behind it changed since the last update */
function put(el,num,txt,html){if(!el)return;const o=el.dataset.lvn;el.dataset.lvn=num;if(html!=null){if(el.innerHTML!==html)el.innerHTML=html}else if(el.textContent!==txt)el.textContent=txt;if(o!==undefined&&Math.abs(+o-num)>1e-9)flash(el,num-(+o))}
/* status: live during the session, otherwise the last close */
function status(){if(Q&&Q.market==="open")return{live:true,label:"Price",cap:"Updated "+tET(Q.asof),short:"Live prices · updated "+tET(Q.asof)};
 const s=(Q&&Q.session)||D.lastbar;return{live:false,label:mdS(s)+" close",cap:"Weights at the "+mdL(s)+" close.",close:s,short:"Closes as of "+mdS(s)+(Q?" · updated "+tET(Q.asof):"")}}
/* merge quotes into the daily history: today's bar is replaced on every poll */
function merge(){if(!Q||!Q.q)return;for(const[t,v]of Object.entries(Q.q)){const h=H(t);if(!h||!v||!(v.p>0)||!v.d)continue;const L=h[h.length-1];
  if(L[0]===v.d)L[1]=v.p;else if(v.d>L[0])h.push([v.d,v.p])}
 if(Q.session&&Q.session>D.lastbar&&Q.market!=="open")D.lastbar=Q.session}
function chgOf(t){const v=Q&&Q.q&&Q.q[t];if(v&&v.d===H(t)?.at(-1)?.[0]&&v.chg!=null)return v.chg;const p=lastP(t),b=prevP(t);return p&&b?(p/b-1)*100:null}
function donutPaths(parts,size,r,w){const cx=size/2,cy=size/2,ro=r+w/2,ri=r-w/2,tot=parts.reduce((a,p)=>a+p.v,0);let a=-Math.PI/2,out="";const pt=(rad,ang)=>[cx+rad*Math.cos(ang),cy+rad*Math.sin(ang)];
 for(const p of parts){const b=a+2*Math.PI*p.v/tot,big=(b-a)>Math.PI?1:0,[x0,y0]=pt(ro,a),[x1,y1]=pt(ro,b),[x2,y2]=pt(ri,b),[x3,y3]=pt(ri,a),F=n=>n.toFixed(3);
  out+='<path class="ops" d="M'+F(x0)+" "+F(y0)+" A"+F(ro)+" "+F(ro)+" 0 "+big+" 1 "+F(x1)+" "+F(y1)+" L"+F(x2)+" "+F(y2)+" A"+F(ri)+" "+F(ri)+" 0 "+big+" 0 "+F(x3)+" "+F(y3)+' Z" fill="'+p.col+'" fill-opacity="'+p.op+'" data-l="'+p.n+'" data-v="'+p.v.toFixed(1)+'%"></path>';a=b}return out}
function activeExposure(){if(!q1("#op-book"))return;const st=status(),px={},val={};let tot=0;
 for(const t in BOOK){px[t]=lastP(t);if(px[t]==null)return;val[t]=BOOK[t]*px[t];tot+=val[t]}
 const wt={};for(const t in BOOK)wt[t]=val[t]/tot*100;window.BC_WT=Object.fromEntries(Object.entries(wt).map(([t,v])=>[t,v/100]));
 /* logos in the Holding column, once */
 if(typeof lg==="function")qa("#op-tbl tbody tr[data-t]").forEach(tr=>{const c=tr.querySelector(".opth");if(c&&!c.querySelector(".lg"))c.insertAdjacentHTML("afterbegin",lg(tr.dataset.t,"xs"))});
 for(const t in BOOK){const p=px[t],w=wt[t];
  put(q1('[data-lp="'+t+'"]'),p,"$"+f2(p));
  const c=chgOf(t),ce=q1('[data-lc="'+t+'"]');if(ce&&c!=null)put(ce,c,null,'<span class="'+(c>=0?"up":"dn")+'">'+sg(c,2)+"</span>");
  const le=q1('[data-ll="'+t+'"]');if(le)le.textContent=st.label;
  put(q1('[data-lw="'+t+'"]'),+w.toFixed(1),w.toFixed(1)+"%");
  const tr=q1('#op-tbl tr[data-t="'+t+'"]');if(tr){tr.dataset.wt=w.toFixed(3);put(tr.querySelector('[data-lwt]'),+w.toFixed(1),w.toFixed(1)+"%")}
  const ue=q1('[data-lu="'+t+'"]');if(ue){const u=(+ue.dataset.tg/p-1)*100;ue.className=u>=0?"up":"dn";put(ue,+u.toFixed(1),sg(u))}
  const tb=q1('[data-lt="'+t+'"]');if(tb){const rows=[...tb.querySelectorAll(".opr")],mx=Math.max(p,...rows.map(r=>+r.dataset.tg))*1.08;
   rows.forEach(r=>{const tg=+r.dataset.tg,z=r.querySelector(".opz"),f=r.querySelector(".opf");if(z)z.style.left=(p/mx*100).toFixed(1)+"%";if(f)f.style.width=(tg/mx*100).toFixed(1)+"%";
    const u=(tg/p-1)*100;put(r.querySelector("[data-lr]"),+u.toFixed(1),"("+sg(u)+")")})}
  const tc=q1('[data-ltc="'+t+'"]');if(tc){const cp=tc.querySelector("[data-lcp]"),mu=tc.querySelector("[data-lmu]");if(cp)cp.textContent="$"+f2(p)+(st.live?" price":" close");if(mu){const u=(+mu.dataset.tg/p-1)*100;put(mu,+u.toFixed(1),sg(u))}}}
 const cap=q1("#op-bkcap");if(cap)cap.textContent=st.live?"Weights at live prices. "+st.cap+".":st.cap;
 const order=Object.keys(BOOK).sort((a,b)=>wt[b]-wt[a]),wx=q1("#op-wtxt");if(wx)wx.textContent=order.map(t=>t+" "+wt[t].toFixed(1)+"%").join(", ");
 /* book donut and legend */
 const svg=q1("#op-book svg.opd");if(svg){const ps=[...svg.querySelectorAll("path.ops")];if(ps.length){const parts=ps.map(e=>({n:e.dataset.l,v:wt[e.dataset.l]||0,col:e.getAttribute("fill"),op:e.getAttribute("fill-opacity")}));
  const vb=svg.viewBox.baseVal,size=vb&&vb.width||150;const html=donutPaths(parts,size,56,22);ps.forEach(e=>e.remove());svg.insertAdjacentHTML("afterbegin",html)}}
 qa("#op-book .opl li").forEach(li=>{const n=li.querySelector(".opn")?.textContent,b=li.querySelector("b.num");if(n in wt&&b)put(b,+wt[n].toFixed(1),wt[n].toFixed(1)+"%")});
 if(window.BC_opdraw)window.BC_opdraw()}
function watchlist(){if(typeof P==="undefined"||typeof perf!=="function")return;for(const t of D.tickers){if(!P[t])continue;const n=perf(t);Object.assign(P[t],n);if(window.BC_livePrice&&n.price)window.BC_livePrice(t,n.price)}}
function snapTiles(){qa(".sct[data-sym]").forEach(b=>{const s=(D.snap||[]).find(z=>z.sym==b.dataset.sym),h=H(b.dataset.sym);if(!s||!h||h.length<2)return;const v=h.at(-1)[1],p=h.at(-2)[1],ch=(v/p-1)*100;
  put(b.querySelector(".v"),v,s.pre+(typeof fmt==="function"?fmt(v,s.dec):f2(v))+s.suf);const c=b.querySelector(".chg");if(c&&s.sym!=="^TNX")c.innerHTML='<span class="'+(ch>=0?"up":"dn")+'">'+sg(ch,2)+"</span>"})}
function sectors(){const S=D.sectors;if(!S||!S.items||!Q||!Q.q||!window.BC_sect)return;let n=0;for(const it of S.items){const v=Q.q[it.t];if(v&&v.chg!=null&&v.d>=S.session){it.chg=+v.chg.toFixed(2);it.close=v.p;it.date=v.d;n++}}
 if(!n)return;const st=status();S.asof=st.live?"Live, updated "+tET(Q.asof):wdL(Q.session)+"'s close, "+mdL(Q.session);const old=Object.fromEntries(qa("#sect .stx").map(e=>[e.querySelector(".stx-t")?.textContent,e.querySelector(".stx-v")?.textContent]));
 window.BC_sect();qa("#sect .stx").forEach(e=>{const t=e.querySelector(".stx-t")?.textContent,v=e.querySelector(".stx-v");if(old[t]!=null&&old[t]!==v.textContent)flash(v,parseFloat(v.textContent)-parseFloat(old[t]))})}
function header(){const a=q1("#asof");if(a&&Q)a.textContent=status().short}
function applyAll(){activeExposure();watchlist();snapTiles();sectors();header()}
let timer=null,busy=false;
function schedule(){clearTimeout(timer);const open=Q&&(Q.market==="open"||Q.market==="pre");timer=setTimeout(poll,open?60e3:15*60e3)}
async function poll(){if(busy)return;if(doc.hidden){schedule();return}busy=true;
 try{const r=await fetch((window.BC_QUOTES_URL||"quotes.json")+"?t="+Date.now(),{cache:"no-store"});if(r.ok){const j=await r.json();
   const age=(Date.now()-new Date(j.asof).getTime())/864e5;
   if(j&&j.q&&age<4&&(!D.lastbar||j.session>=D.lastbar)&&(!Q||j.asof!==Q.asof)){Q=j;merge();applyAll()}}}
 catch(e){/* keep data.js values */}
 finally{busy=false;schedule()}}
window.BC_live={poll,apply:applyAll,get quotes(){return Q}};
if(!q1("#op-book,#wl,#sect,#snap,#bars"))return;
activeExposure();
poll();
doc.addEventListener("visibilitychange",()=>{if(!doc.hidden)poll()});
})();
