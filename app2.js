/* ---------- Clubs and courses ---------- */
let cv={};
function clubsScreen(){const c=cv.id&&club(cv.id);
 if(cv.form==="club")return clubForm(c);if(cv.form==="course")return courseForm(c,c.courses.find(x=>x.id===cv.course));
 if(!c){const item=c=>`<button class="rnd" data-c="${c.id}"><div>${esc(c.name)}<small>${c.courses.length} course${c.courses.length===1?"":"s"}</small></div><b>▶</b></button>`;
  paint(`<h2>🏠 Home club</h2>${club(clubs.def)?item(club(clubs.def)):""}<h2>🚗 Away clubs</h2><div class="stack">${awayClubs().map(item).join("")||'<div class="card">None yet.</div>'}<button class="primary" id="add">＋ ADD A CLUB OR COURSE</button></div>`);
  app.insertAdjacentHTML("beforeend",phoneCheck());
  tap("[data-c]",b=>{cv={id:b.dataset.c};render()});tap("#add",()=>{mode="add";addState={club:"new"};render()});return}
 const web=/^https?:\/\//i.test(c.web||"");
 paint(`<button id="back">◀ ALL CLUBS</button><h2>${esc(c.name)}</h2>${c.notes?`<div class="card">${esc(c.notes)}</div>`:""}
 <h2>Courses</h2><div class="stack">${c.courses.map(x=>`<button class="rnd" data-x="${x.id}"><div>${esc(x.name)}<small>${parseCourse(x.lines).length} targets · tap to view or edit</small></div><b>✏️</b></button>`).join("")}<button id="addc">＋ ADD A COURSE</button>
 <button id="def" class="${clubs.def===c.id?"on":""}">${clubs.def===c.id?"🏠 THIS IS YOUR HOME CLUB":"MAKE THIS MY HOME CLUB (now: away)"}</button><button id="ed">✏️ EDIT CLUB</button>
 ${c.id==="ava"?AVA_LINKS.map(([n,u])=>`<a class="btn" href="${SITE+u}" target="_blank" rel="noopener">${n}</a>`).join(""):(web?`<a class="btn" href="${esc(c.web)}" target="_blank" rel="noopener">Club website</a>`:"")+(c.links||[]).filter(l=>httpOk(l[1])).map(([n,u])=>`<a class="btn" href="${esc(u)}" target="_blank" rel="noopener">${esc(n)}</a>`).join("")}
 ${c.id==="ava"?"":`<button id="rm">🗑 DELETE CLUB</button>`}</div>`);
 tap("#back",()=>{cv={};render()});tap("[data-x]",b=>{cv={id:c.id,form:"course",course:b.dataset.x};render()});
 tap("#addc",()=>{cv={id:c.id,form:"course"};render()});tap("#ed",()=>{cv={id:c.id,form:"club"};render()});
 tap("#def",async()=>{setHome(c.id);await saveClubs();render()});
 twice("#rm","TAP AGAIN TO DELETE",async()=>{clubs.list=clubs.list.filter(x=>x!==c);if(clubs.def===c.id)clubs.def="ava";form=null;cv={};await saveClubs();render()})}
function clubForm(c){paint(`<button id="back">◀ CANCEL</button><h2>Club name</h2><input type="text" id="cn" value="${esc(c?.name)}">
 <h2>Website</h2><input type="url" id="cw" placeholder="https://" value="${esc(c?.web)}"><h2>Notes</h2><textarea id="co">${esc(c?.notes)}</textarea><button class="primary" id="ok" style="margin-top:12px">SAVE CLUB</button>`);
 tap("#back",()=>{cv=c?{id:c.id}:{};render()});
 tap("#ok",async()=>{const name=$("#cn").value.trim();if(!name)return warn("Please give the club a name.");let web=$("#cw").value.trim();if(web&&!/^https?:\/\//i.test(web))web="https://"+web;
  if(!c){c={id:"c"+Date.now(),courses:[]};clubs.list.push(c)}Object.assign(c,{name,web,notes:$("#co").value.trim()});form=null;cv={id:c.id};warn("");await saveClubs();render()})}
function courseForm(c,x){paint(`<button id="back">◀ CANCEL</button><h2>Course name</h2><input type="text" id="xn" value="${esc(x?.name)}">
 <h2>Quick fill: number of targets</h2><input type="number" inputmode="numeric" id="xq" min="1" max="60" placeholder="e.g. 36"><button id="fill" style="margin-top:8px">FILL THE LIST BELOW</button>
 <h2>One peg per line</h2><div class="note">Type the animal's name. For a pair type <b>Predator / Prey</b>, for example <b>Fox / Hare</b>.</div><textarea id="xl">${esc(x?.lines)}</textarea>
 <button class="primary" id="ok" style="margin-top:12px">SAVE COURSE</button>${x?`<button class="mapbtn" style="margin-top:10px">🗺 COURSE MAP</button><button id="rm" style="margin-top:10px">🗑 DELETE COURSE</button>`:""}`);
 tap(".mapbtn",()=>openMap(c.id,x.id));
 tap("#back",()=>{cv={id:c.id};warn("");render()});
 tap("#fill",()=>{const n=Math.min(60,Math.max(0,Math.floor(+$("#xq").value)));if(n)$("#xl").value=Array.from({length:n},(_,i)=>"Target "+(i+1)).join("\n")});
 tap("#ok",async()=>{const name=$("#xn").value.trim(),lines=$("#xl").value.trim(),n=parseCourse(lines).length;if(!name||!n)return warn("A course needs a name and at least one target.");if(n>60)return warn("A course can have up to 60 targets.");
  if(!x){x={id:"x"+Date.now()};c.courses.push(x)}Object.assign(x,{name,lines});form=null;cv={id:c.id};warn("");await saveClubs();render()});
 twice("#rm","TAP AGAIN TO DELETE",async()=>{c.courses=c.courses.filter(y=>y!==x);form=null;cv={id:c.id};await saveClubs();render()})}

/* ---------- test log screen ---------- */
async function report_log(){const rs=await allRounds();
 return["ARCHERY SCORECARD TEST LOG","Version "+VERSION,"Made "+new Date().toString(),"Phone/browser: "+navigator.userAgent,"Screen: "+innerWidth+" x "+innerHeight,
 "Database: "+(idb?"working":"BLOCKED "+dbWhy),"Photos: "+(photoWhy?"BLOCKED "+photoWhy:"working"),"Backup store: "+(smallStore()?"working":"BLOCKED"),"Saving files out: "+(dl?"offered":"not available"),
 ...rs.slice(0,10).map(r=>"Round "+r.date+": "+r.targets.filter(t=>t.done).length+"/"+r.targets.length+" targets, "+r.targets.filter(t=>t.photo).length+" photos, "+(r.finished?"finished":"open")),"",...(lastCrash()?["LAST CRASH",lastCrash(),""]:[]),...LOG].join("\n")}
async function logScreen(){const text=await report_log();
 paint(`<button id="back">◀ HELP</button><h2>Report a problem</h2><div class="note">The log stays on this phone until you copy or save it. It has no photos and not your name field. It does list buttons you tapped, including club and shoot names.</div>
 <textarea id="nt" style="min-height:110px" placeholder="What happened? What did you expect?"></textarea>
 <div class="stack" style="margin-top:10px"><button id="add">📝 ADD MY NOTE</button><button class="primary" id="cp">📄 COPY LOG</button><button id="sv">💾 SAVE LOG FILE</button></div>
 <textarea id="full" readonly hidden style="margin-top:10px;font-size:13px"></textarea>
 ${lastCrash()?`<h2>Last crash</h2><div class="card" style="font-size:12px;overflow-wrap:anywhere;max-height:180px;overflow:auto">${esc(lastCrash()).replace(/\n/g,"<br>")}</div>`:""}
 ${AND?`<h2>Check the crash report</h2><p style="font-size:15px;margin:0 0 6px">This closes the app on purpose. Open it again and you should see a notice. Your scores are not affected.</p><button id="boom">🧪 TEST A CRASH</button>`:""}
 ${phoneCheck()}<h2>Latest entries</h2><div class="card" style="font-size:13px;overflow-wrap:anywhere">${LOG.slice(-40).reverse().map(esc).join("<br>")||"Empty"}</div>
 <button id="clr" style="margin:12px 0">🗑 CLEAR LOG</button>`);
 tap("#back",()=>{mode="help";render()});
 tap("#add",()=>{const v=$("#nt").value.trim();if(!v)return;log("NOTE",v);render()});
 tap("#cp",async b=>{try{await navigator.clipboard.writeText(text);b.textContent="✓ COPIED: PASTE IT INTO THE CHAT"}catch(e){log("FILE","copy refused "+e.name);const f=$("#full");f.hidden=false;f.value=text;f.focus();f.select();b.textContent="Press and hold the box below to copy"}});
 tap("#sv",()=>offer("archery-log-"+today()+".txt",text));
 twice("#boom","TAP AGAIN: APP WILL CLOSE",()=>{log("APP","test crash requested");AND.testCrash()});
 twice("#clr","TAP AGAIN TO CLEAR",()=>{try{localStorage.removeItem("asc-crash")}catch(e){}LOG=[];log("APP","log cleared");render()})}

/* ---------- course map (your own copy, kept on this phone) ---------- */
let mp=null;
function openMap(hostId,courseId,peg){mp={hostId,courseId,peg,from:mode,zoom:1,key:"map:"+(courseId&&courseId!=="none"?courseId:"host-"+hostId)};mode="map";render()}
async function mapScreen(){if(mp.marking)return markScreen();const m=mp,marks=await getMarks(m.key),c=club(m.hostId),course=c&&c.courses.find(x=>x.id===m.courseId),b=await get("photos",m.key);
 const ava=m.hostId==="ava",page=ava?SITE+"our-course-2/":c&&/^https?:\/\//i.test(c.web||"")?c.web:"";
 const pegs=new Map();if(course)parseCourse(course.lines).forEach(t=>pegs.set(t.peg,[...(pegs.get(t.peg)||[]),(t.role?t.role+": ":"")+t.name]));
 const list=m.from==="shoot"&&round?pegList(round.targets):course?pegList(parseCourse(course.lines)):[];m.list=list;
 const{now,next}=around(list,m.peg),pts=now?points(marks,now,next):[],marked=list.filter(e=>marks["p"+e.peg]).length;
 const pick=label=>`<label class="btn file ${b?"":"primary"}">${label}<input type="file" accept="image/*" class="mapfile"></label>`;
 paint(`<button class="primary" id="back">◀ BACK ${m.from==="shoot"?"TO SCORING":""}</button><h2>${esc(course?course.name:c?c.name:"Course")} map</h2>
 ${m.peg?`<div class="window"><b style="font-size:24px">You are at peg ${m.peg}</b><br>${(pegs.get(m.peg)||[]).map(esc).join("<br>")}</div>`:""}
 ${b&&pts.length?`<canvas class="crop" id="crop" aria-label="Zoomed map"></canvas>${legend(now,next)}<h2>Whole map</h2>`:""}
 ${b&&list.length?`<div class="stack" style="margin-bottom:8px"><button id="mkb" class="${marked?"":"primary"}">📍 MARK PEGS AND TARGETS (${marked} of ${list.length} pegs)</button><button id="auto" class="${autoMap()?"on":""}">Zoomed map at each new peg: ${autoMap()?"ON":"OFF"}</button></div>`:""}
 ${b?`<div class="mapbox"><img id="mapimg" src="${url(b)}" alt="Course map" style="width:${m.zoom*100}%"></div>
   <div class="grid2" style="margin-top:8px"><button id="zo">➖ SMALLER</button><button id="zi">➕ BIGGER</button></div><p style="margin:6px 0;text-align:center">Slide the map with your finger to move around.</p>`
 :`<div class="note"><b>Add the map once:</b><br>1. Open the ${ava?"club's course page":"course page or your picture of the map"}.<br>2. Press and hold the map, then choose <b>Save to Photos</b> (or take a screenshot).<br>3. Come back and tap <b>Add map</b>.</div>`}
 <div class="stack" style="margin-top:8px">${page?`<a class="btn" href="${esc(page)}" target="_blank" rel="noopener">🌐 OPEN CLUB COURSE PAGE</a>`:""}${pick(b?"🖼 CHANGE MAP (clears marks)":"🖼 ADD MAP FROM MY PHOTOS")}${b?`<button id="mdel">🗑 DELETE MAP</button>`:""}</div>
 ${pegs.size?`<h2>All pegs</h2><div class="card">${[...pegs].map(([p,n])=>`<div class="pegrow ${p===m.peg?"cur":""}"><b style="min-width:36px">${p}</b><span>${n.map(esc).join("<br>")}</span></div>`).join("")}</div>`:""}`);
 tap("#back",()=>{mode=m.from;render()});
 tap("#mkb",()=>{m.marking=true;m.step=null;m.zoom=2;render()});tap("#auto",()=>{try{localStorage.setItem("asc-automap",autoMap()?"off":"on")}catch(e){}render()});
 if(b&&pts.length)drawCrop($("#crop"),b,pts);
 const z=d=>()=>{m.zoom=Math.min(5,Math.max(1,m.zoom+d));$("#mapimg").style.width=m.zoom*100+"%";log("MAP","zoom "+m.zoom)};if(b){$("#zi").onclick=z(.5);$("#zo").onclick=z(-.5)}
 app.querySelector(".mapfile").onchange=async e=>{const f=e.target.files[0];if(!f)return;const img=await shrink(f,2400);if(!img)return warn("That file could not be read as a picture.");warn("");const ok=await put("photos",m.key,img);await saveMarks(m.key,{}); /* a new picture needs new marks */log("MAP",ok?"saved "+Math.round(img.size/1024)+" KB":"NOT saved");render()};
 twice("#mdel","TAP AGAIN: DELETES MAP AND MARKS",async()=>{await del("photos",m.key);await del("clubs","marks:"+m.key);log("MAP","deleted");render()})}

/* ---------- peg positions, zoomed view and arrival screen ---------- */
const mapKey=(hostId,courseId)=>"map:"+(courseId&&courseId!=="none"?courseId:"host-"+hostId);
const getMarks=async k=>(await get("clubs","marks:"+k))||{};
const saveMarks=(k,m)=>put("clubs","marks:"+k,m);
const autoMap=()=>{try{return localStorage.getItem("asc-automap")!=="off"}catch(e){return true}};
/* every peg with its animals, from a list of targets */
function pegList(targets){const m=new Map();targets.forEach((t,i)=>{const p=t.peg||i+1;if(!m.has(p))m.set(p,[]);m.get(p).push(t.name||"Target "+(i+1))});return[...m].map(([peg,names])=>({peg,names}))}
function around(list,peg){const i=list.findIndex(x=>x.peg===peg);return i<0?{}:{now:list[i],next:list[i+1]}}
function points(marks,now,next){const out=[];const add=(e,isNext)=>{if(!e)return;const p=marks["p"+e.peg];if(p)out.push({xy:p,label:String(e.peg),peg:true,next:isNext});
 e.names.forEach((n,k)=>{const q=marks["t"+e.peg+"-"+k];if(q)out.push({xy:q,label:"🎯"+(e.names.length>1?" "+"AB"[k]:""),next:isNext,k})})};add(now,false);add(next,true);return out}
const colour=p=>p.next?(p.peg?"#1d4ed8":"#0e7490"):(p.peg?"#c81e1e":"#c2410c");
function drawCrop(cv,blob,pts){return new Promise(res=>{const u=URL.createObjectURL(blob),im=new Image();im.onerror=()=>{URL.revokeObjectURL(u);res(false)};
 im.onload=()=>{URL.revokeObjectURL(u);const W=im.width,H=im.height,xs=pts.map(p=>p.xy[0]*W),ys=pts.map(p=>p.xy[1]*H),A=1;
  let w=(Math.max(...xs)-Math.min(...xs))*1.35,h=(Math.max(...ys)-Math.min(...ys))*1.35;w=Math.max(w,h*A,W*.22);h=w/A;
  const cx=(Math.max(...xs)+Math.min(...xs))/2,cy=(Math.max(...ys)+Math.min(...ys))/2;
  const fit=(c,len,full)=>len>=full?(full-len)/2:Math.min(Math.max(0,c-len/2),full-len);const x0=fit(cx,w,W),y0=fit(cy,h,H),S=900/w;
  cv.width=900;cv.height=900;const g=cv.getContext("2d");g.fillStyle="#fff";g.fillRect(0,0,900,900);g.drawImage(im,-x0*S,-y0*S,W*S,H*S);
  const at=p=>[(p.xy[0]*W-x0)*S,(p.xy[1]*H-y0)*S];
  const a=pts.find(p=>p.peg&&!p.next),b=pts.find(p=>p.peg&&p.next);
  if(a&&b){g.strokeStyle="#111";g.lineWidth=7;g.setLineDash([22,16]);g.beginPath();g.moveTo(...at(a));g.lineTo(...at(b));g.stroke();g.setLineDash([])}
  for(const p of pts){const[x,y]=at(p),R=p.peg?36:30;g.lineWidth=7;g.strokeStyle=colour(p);g.beginPath();g.arc(x,y,R+8,0,7);g.stroke();
   /* label sits beside the spot so the map underneath stays visible */
   const txt=(p.next?"NEXT ":"")+(p.peg?"PEG "+p.label:p.label);g.font="bold 34px system-ui";const tw=g.measureText(txt).width+20;
   const lx=Math.min(Math.max(4,x-tw/2),896-tw),ly=y-R-62<4?y+R+14:y-R-62;g.fillStyle=colour(p);g.fillRect(lx,ly,tw,48);g.fillStyle="#fff";g.fillText(txt,lx+10,ly+36)}
  cv.dataset.crop=[x0,y0,w,h].map(Math.round).join(",");res(true)};im.src=u})}
const legend=(now,next)=>`<div class="card" style="margin-top:8px"><b style="color:#c81e1e">● Now: peg ${now.peg}</b><br>${now.names.map((n,k)=>(now.names.length>1?"AB"[k]+": ":"")+esc(n)).join("<br>")}${next?`<br><b style="color:#2563eb">● Next: peg ${next.peg}</b><br>${next.names.map((n,k)=>(next.names.length>1?"AB"[k]+": ":"")+esc(n)).join("<br>")}`:"<br><b>This is the last peg.</b>"}</div>`;

async function shootScreen(){const r=round,t=r.targets[r.cur],peg=t.peg||r.cur+1;
 if(!t.arrows.length&&r.seenPeg!==peg&&autoMap()){const k=mapKey(r.hostId,r.courseId),b=await get("photos",k),marks=b?await getMarks(k):{};
  if(mode!=="shoot"||round!==r)return;const{now,next}=around(pegList(r.targets),peg);
  if(b&&now&&(marks["p"+peg]||marks["t"+peg+"-0"]))return arrive(r,b,marks,now,next)}
 scoring()}
async function arrive(r,b,marks,now,next){log("MAP","arrival view, peg "+now.peg);
 paint(`<div class="head"><b>PEG ${now.peg}</b><b>Total ${stats(r).total}</b></div><canvas class="crop" id="crop" aria-label="Map around peg ${now.peg}"></canvas>
 <button class="primary" id="go" style="margin-top:8px">START SCORING ▶</button>${legend(now,next)}
 <p style="font-size:14px">The dashed line only points to the next peg. Follow the course paths.</p><button class="mapbtn">🗺 FULL MAP</button>`);
 tap("#go",async()=>{r.seenPeg=now.peg;await save(r);render()});tap(".mapbtn",()=>openMap(r.hostId,r.courseId,now.peg));
 await drawCrop($("#crop"),b,points(marks,now,next))}

/* tap each peg and target once on your own map */
async function markScreen(){const m=mp,b=await get("photos",m.key),marks=await getMarks(m.key);
 const steps=[];m.list.forEach(e=>{steps.push({id:"p"+e.peg,text:"PEG "+e.peg});e.names.forEach((n,k)=>steps.push({id:"t"+e.peg+"-"+k,text:"TARGET: "+n+" (peg "+e.peg+")"}))});
 if(m.step==null){m.step=steps.findIndex(x=>!marks[x.id]);if(m.step<0)m.step=0}
 paint(`<div class="window"><div id="mn"></div><b style="font-size:23px" id="mt"></b></div>
 <div class="mapbox" style="max-height:calc(var(--vh)*48)"><div class="mark" id="mk" style="width:${m.zoom*100}%;min-width:0"><img id="mapimg" src="${url(b)}" alt="Course map" style="width:100%"></div></div>
 <div class="grid2" style="margin-top:8px"><button id="zo">➖ SMALLER</button><button id="zi">➕ BIGGER</button><button id="prev">↩ GO BACK ONE</button><button id="skip">SKIP ▶</button></div>
 <button class="primary" id="done" style="margin-top:8px">✓ FINISHED</button><button id="here" style="margin-top:8px">JUMP TO THE NEXT UNMARKED</button>`);
 const draw=()=>{const st=steps[m.step];$("#mt").textContent=st?"Tap the "+st.text:"All done. Tap Finished.";$("#mn").textContent=st?"Step "+(m.step+1)+" of "+steps.length:"";
  const wrap=$("#mk");wrap.querySelectorAll(".dot").forEach(d=>d.remove());
  for(const x of steps){const p=marks[x.id];if(!p)continue;const d=document.createElement("span");d.className="dot";const isPeg=x.id[0]==="p";d.textContent=isPeg?x.id.slice(1):"🎯";d.style.cssText="left:"+p[0]*100+"%;top:"+p[1]*100+"%;background:"+(st&&x.id===st.id?"#c81e1e":isPeg?"#111":"#c2410c");wrap.appendChild(d)}};
 draw();
 $("#mapimg").onclick=async e=>{const st=steps[m.step];if(!st)return;const q=e.target.getBoundingClientRect();marks[st.id]=[(e.clientX-q.left)/q.width,(e.clientY-q.top)/q.height];m.step++;draw();log("MAP","marked "+st.id);await saveMarks(m.key,marks)};
 const z=d=>()=>{m.zoom=Math.min(5,Math.max(1,m.zoom+d));$("#mk").style.width=m.zoom*100+"%"};$("#zi").onclick=z(.5);$("#zo").onclick=z(-.5);
 $("#prev").onclick=()=>{m.step=Math.max(0,m.step-1);draw()};$("#skip").onclick=()=>{m.step=Math.min(steps.length,m.step+1);draw()};
 $("#here").onclick=()=>{const i=steps.findIndex(x=>!marks[x.id]);m.step=i<0?steps.length:i;draw()};
 tap("#done",()=>{m.marking=false;m.zoom=1;render()})}

/* ---------- home dashboard ---------- */
const httpOk=u=>/^https?:\/\//i.test(u||"");
const awayClubs=()=>clubs.list.filter(c=>c.id!==clubs.def);
async function home(){const sm=syncMsg;syncMsg="";const all=await allRounds(),last=all.filter(r=>r.finished).slice(0,3),p=plan&&plan.hostId?plan:null;
 const host=p&&club(p.hostId),course=p&&courseOf(p),hc=club(clubs.def);
 let ready="";if(p){const k=mapKey(p.hostId,p.courseId),b=await get("photos",k),m=b?await getMarks(k):{};
  const row=(ok,t)=>`<div>${ok?"✅":"⬜"} ${t}</div>`;ready=`<div style="margin-top:8px">${row(!!course,"Saved course chosen")}${row(!!b,"Course map saved")}${row(Object.keys(m).length>0,"Pegs marked on map")}${row(!photoWhy,"Photo storage working")}</div>`}
 if(mode!=="home")return;
 const pic=await get("photos","avatar");if(mode!=="home")return;
 paint(`<div class="card" style="text-align:center"><b style="font-size:21px">Archery Scorecard</b><br>Version ${VERSION.slice(1)} · <small>${VDATE}</small></div>
${installCard()}
${sm?`<div class="note">${esc(sm)}</div>`:""}
 <button id="prof" data-private style="justify-content:flex-start;margin-top:10px">${pic?`<img class="avatar" src="${url(pic)}" alt="">`:`<span class="avatar">🏹</span>`}<span style="text-align:left">${me.name?esc(me.name)+`<br><small style="font-weight:500">${esc(me.style)}${me.style2?" &amp; "+esc(me.style2):""} · ${AGES[ageGroup(+me.age)].n}${me.age?" · age "+esc(me.age):""}</small>`:"SET UP MY PROFILE"}</span></button>
 <div class="grid2" style="margin-top:8px"><button id="sty">🎨 CHANGE STYLE</button><button id="bk">💾 BACK UP</button></div>
 <button id="sy" style="margin-top:8px">🔄 SYNC WITH DESKTOP</button>
 ${round?`<button class="primary" id="cont" style="margin-top:10px">▶ CONTINUE ROUND (target ${round.cur+1})</button>`:""}
 <h2>Next round</h2>
 ${p?`<div class="card"><b>${esc(host?host.name:p.hostText||"Somewhere else")}</b><br>${esc(course?course.name:p.n+" targets")}<br>${esc(EVENT[p.event])} · planned ${esc(fmtDate(p.date))}<br>${esc(p.style)} · ${p.type==="woodsman"?"Woodsman":"Big Game"}${ready}</div>
  <div class="stack" style="margin-top:8px">${round?"<p style='margin:0'>Finish the current round before starting this one.</p>":`<button class="primary" id="go">START THIS ROUND ▶</button>`}<button id="cfg">⚙️ CHANGE THE PLAN</button>${course?`<button id="pmap">🗺 COURSE MAP</button>`:""}<button id="clr">✖ CLEAR THE PLAN</button></div>`
 :`<button class="primary" id="cfg">⚙️ SET UP NEXT ROUND</button>`}
 <h2>Last 3 scores</h2><div class="stack">${last.map(r=>{const st=stats(r);return`<button class="rnd" data-id="${r.id}"><div>${esc(r.host||r.place+" round")}<small>${esc(fmtDate(r.date))} · ${esc(r.style)} · ${st.done}/${r.targets.length} targets · ${esc(EVENT[r.event]||"Round")}</small></div><b style="font-size:34px">${st.total}</b></button>`}).join("")||'<div class="card">No finished rounds yet.</div>'}</div>
 <h2>Home club</h2>${hc?`<button class="rnd" data-c="${hc.id}"><div>🏠 ${esc(hc.name)}<small>${hc.courses.length} course${hc.courses.length===1?"":"s"}</small></div><b>▶</b></button>`:""}
 <h2>Away clubs</h2><div class="stack">${awayClubs().map(c=>`<button class="rnd" data-c="${c.id}"><div>🚗 ${esc(c.name)}<small>${c.courses.length} course${c.courses.length===1?"":"s"}</small></div><b>▶</b></button>`).join("")||'<div class="card">None yet.</div>'}
 <button class="primary" id="newc">＋ ADD A NEW COURSE</button></div>`);
 const configure=()=>{planning=true;form=p?{...defaults(),...p}:defaults();mode="shoot";view.plan=true;render()};
 tap("#prof",()=>{draft=null;mode="profile";render()});tap("#sty",()=>{mode="style";render()});tap("#bk",()=>{pendingRestore=null;restoreDone="";mode="backup";render()});
 wireInstall();tap("#sy",()=>{syncMsg="";mode="sync";render()});tap("#cont",()=>{mode="shoot";render()});tap("#cfg",configure);
 tap("#go",async()=>{const f={...defaults(),...p,date:today()};if(!club(f.hostId))f.hostId="other";if(!courseOf(f))f.courseId="none";await savePlan(null);await startRound(f)});
 tap("#pmap",()=>openMap(p.hostId,p.courseId));twice("#clr","TAP AGAIN TO CLEAR",async()=>{await savePlan(null);render()});
 tap("[data-id]",b=>{mode="res";view={id:+b.dataset.id,tab:"targets"};render()});
 tap("[data-c]",b=>{mode="clubs";cv={id:b.dataset.c};render()});tap("#newc",()=>{mode="add";addState={club:"new"};render()})}

/* turn pasted page text into one line per peg; the archer checks it before saving */
function tidyList(text){return text.split("\n").map(l=>l.replace(/\t+| \| |\|/g," / ").trim().replace(/^(peg\s*)?\d{1,2}\s*([.):\-]\s*|\/\s*|\s+)/i,"").replace(/^\/\s*|\s*\/$/g,"").trim()).filter(l=>l&&!/^(peg|predator|prey|target)s?(\s*\/\s*(predator|prey|target)s?)*$/i.test(l)).map(l=>l.split("/").map(x=>/^(none|n\/a)?$/i.test(x.trim())?"-":x.trim()).join(" / ")).join("\n")}
/* a "club pack" is the block Claude prepares after researching a club's website */
function readPack(text){const i=text.indexOf("{"),j=text.lastIndexOf("}");if(i<0||j<i)return null;
 try{const c=JSON.parse(text.slice(i,j+1)).club;if(!c||typeof c.name!=="string"||!c.name.trim())return null;const str=(v,n)=>typeof v==="string"?v.slice(0,n):"";
  return{name:str(c.name,80).trim(),web:httpOk(c.web)?str(c.web,300):"",notes:str(c.notes,1500),
   links:(Array.isArray(c.links)?c.links:[]).filter(l=>Array.isArray(l)&&httpOk(l[1])).slice(0,15).map(l=>[str(l[0],60)||"Link",str(l[1],300)]),
   courses:(Array.isArray(c.courses)?c.courses:[]).slice(0,10).map(x=>({name:str(x&&x.name,80)||"Course",lines:str(x&&x.lines,4000).trim()})).filter(x=>{const n=parseCourse(x.lines).length;return n>0&&n<=60})}}catch(e){return null}}
const request=u=>"In my Archery Scorecard project, research this club website the same way you did Ashcombe Valley Archers: "+(u||"[paste web address]")+"\nGive me a club pack I can paste into the app (JSON with club name, web, notes, links and courses).";
let addState={club:"new"};
function addScreen(){const a=addState,old=a.club!=="new"&&club(a.club);
 paint(`<button id="back">◀ BACK</button><h2>Which club?</h2><div class="stack"><button data-p="new" class="${a.club==="new"?"on":""}">＋ A new club</button>${clubs.list.map(c=>`<button data-p="${c.id}" class="${a.club===c.id?"on":""}">${esc(c.name)}</button>`).join("")}</div>
 ${old?`<button class="primary" id="manual" style="margin-top:12px">ADD A COURSE TO THIS CLUB ▶</button>`:`
 <h2>Club web address</h2><input type="url" id="au" placeholder="https://" value="${esc(a.web)}">
 <h2>Choose a way</h2>
 <div class="card"><b>A. Ask Claude to research it</b> (like Ashcombe)<br>1. Copy the request.<br>2. Paste it into the project chat.<br>3. Paste Claude's reply in the box below.</div>
 <button id="req" style="margin-top:8px">📄 COPY REQUEST FOR CLAUDE</button><textarea id="rq" readonly hidden style="min-height:110px;margin-top:8px"></textarea>
 <div class="card" style="margin-top:12px"><b>B. Do it yourself</b><br>Open the web page, copy the list of targets, and paste it below. One peg per line.</div>
 <button id="open" style="margin-top:8px">🌐 OPEN THE WEB PAGE</button>
 <h2>Club name (for way B)</h2><input type="text" id="an" value="${esc(a.name)}">
 <h2>Paste here</h2><textarea id="ap" placeholder="Claude's reply, or the target list">${esc(a.text)}</textarea>
 <button class="primary" id="proc" style="margin-top:12px">CHECK WHAT I PASTED ▶</button>`}`);
 const keep=()=>{if($("#au"))Object.assign(a,{web:$("#au").value.trim(),name:$("#an").value,text:$("#ap").value})};
 const url2=()=>{let u=(a.web||"").trim();return u&&!httpOk(u)?"https://"+u:u};
 tap("#back",()=>{mode="home";render()});tap("[data-p]",b=>{keep();a.club=b.dataset.p;render()});
 tap("#manual",()=>{mode="clubs";cv={id:a.club,form:"course"};render()});
 tap("#req",async b=>{keep();const t=request(url2());try{await navigator.clipboard.writeText(t);b.textContent="✓ COPIED"}catch(e){const f=$("#rq");f.hidden=false;f.value=t;f.focus();f.select();b.textContent="Press and hold the box to copy"}});
 const o=$("#open");if(o)o.onclick=()=>{keep();const u=url2();if(!u)return warn("Type the web address first.");const l=document.createElement("a");l.href=u;l.target="_blank";l.rel="noopener";document.body.appendChild(l);l.click();l.remove()};
 tap("#proc",()=>{keep();const text=(a.text||"").trim();if(!text)return warn("Paste something into the box first.");let pack=readPack(text);
  if(!pack){if(text.startsWith("{")||text.startsWith("```"))return warn("That club pack could not be read. Copy the whole reply and try again.");
   if(!(a.name||"").trim())return warn("Give the club a name.");const lines=tidyList(text),n=parseCourse(lines).length;if(!n||n>60)return warn("I found "+n+" targets. A course needs 1 to 60.");
   pack={name:a.name.trim(),web:url2(),notes:"",links:[],courses:[{name:a.name.trim()+" course",lines}]}}
  warn("");a.pack=pack;mode="review";render()})}
function reviewScreen(){const p=addState.pack;
 paint(`<button id="back">◀ BACK</button><h2>Check before saving</h2><div class="card"><b>${esc(p.name)}</b><br>${esc(p.web)}<br>${esc(p.notes)}<br>${p.links.length} link${p.links.length===1?"":"s"}</div>
 ${p.courses.map((x,k)=>`<h2>${esc(x.name)} (${parseCourse(x.lines).length} targets)</h2><textarea data-l="${k}">${esc(x.lines)}</textarea>`).join("")||'<div class="note">No course list in this pack. You can add one later.</div>'}
 <p style="font-size:15px">Compare with the club's page. Pairs are written <b>Predator / Prey</b>.</p>
 <div class="stack"><button class="primary" id="sa">SAVE AS AWAY CLUB</button><button id="sh">SAVE AS MY HOME CLUB</button></div>`);
 app.querySelectorAll("[data-l]").forEach(e=>e.oninput=()=>p.courses[+e.dataset.l].lines=e.value);
 tap("#back",()=>{mode="add";render()});
 const keep=async isHome=>{if(p.courses.some(x=>{const n=parseCourse(x.lines).length;return!n||n>60}))return warn("Each course needs 1 to 60 targets.");
  let c=clubs.list.find(c=>c.name.toLowerCase()===p.name.toLowerCase());const t=Date.now();
  if(!c){c={id:"c"+t,name:p.name,web:p.web,notes:p.notes,links:p.links,courses:[]};clubs.list.push(c)}else{if(p.web)c.web=p.web;if(p.notes)c.notes=p.notes;if(p.links.length)c.links=p.links}
  p.courses.forEach((x,k)=>c.courses.push({id:"x"+t+"-"+k,name:x.name,lines:x.lines.trim()}));
  if(isHome)setHome(c.id);form=null;addState={club:"new"};log("CLUB","imported, "+p.courses.length+" course(s)");warn("");await saveClubs();mode="clubs";cv={id:c.id};render()};
 tap("#sa",()=>keep(false));tap("#sh",()=>keep(true))}
function setHome(id){clubs.def=id;form=null;try{const p=JSON.parse(localStorage.getItem("asc-profile")||"{}");p.clubId=id;localStorage.setItem("asc-profile",JSON.stringify(p))}catch(e){}}

/* ---------- look and feel ---------- */
const THEMES=[["blaze","Sunlight","White, black and hi-vis orange. Strongest in bright light."],["night","Night Vision","Black with bright yellow. Easy on the eyes in dull woods."],["ocean","Ocean","Blue, with big rounded buttons."],["classic","Classic Forest","The original green and beige."]];
const theme=()=>{try{const t=localStorage.getItem("asc-theme");if(THEMES.some(x=>x[0]===t))return t}catch(e){}return"blaze"};
function applyTheme(t){if(t==="classic"&&matchMedia("(prefers-color-scheme:dark)").matches)delete document.documentElement.dataset.theme;else document.documentElement.dataset.theme=t;
 const m=document.querySelector("meta[name=theme-color]");if(m)m.content=getComputedStyle(document.documentElement).getPropertyValue("--bg").trim()||"#ffffff"}
applyTheme(theme());
function styleScreen(){paint(`<button id="back">◀ BACK</button><h2>Choose a style</h2><div class="stack">${THEMES.map(([id,n,d])=>`<div class="swatch" data-theme="${id}">${n}${theme()===id?" ✓ IN USE":""}<br><small style="font-weight:500">${d}</small><div class="mini"><span class="i">24</span><span class="k">20</span><span class="w">16</span><span class="m">0</span></div><button class="primary" data-th="${id}">USE ${n.toUpperCase()}</button></div>`).join("")}</div>`);
 tap("#back",()=>{mode="home";render()});tap("[data-th]",b=>{try{localStorage.setItem("asc-theme",b.dataset.th)}catch(e){warn("This phone would not remember the style.")}applyTheme(b.dataset.th);log("STYLE",b.dataset.th);mode="home";render()})}

/* ---------- my profile (kept on this phone only) ---------- */
let me={name:"",age:"",sx:0,style:"Longbow",style2:"",sendTo:""},draft=null;
const myBows=()=>me.name||me.style2?[me.style,me.style2].filter(Boolean):[];
const ageGroup=a=>!a?"adult":a>=16?"adult":a>=14?"j16":a>=12?"j14":a>=9?"c12":"c9";
async function profileScreen(){draft=draft||{...me};const d=draft,pic=await get("photos","avatar");if(mode!=="profile")return;const g=ageGroup(+d.age);
 const ch=(k,v,l)=>`<button data-f="${k}" data-v="${esc(v)}" class="${String(d[k])===String(v)?"on":""}">${esc(l)}</button>`;
 paint(`<button id="back">◀ BACK</button><h2>My profile</h2>
 ${pic?`<img class="avatar big" src="${url(pic)}" alt="My picture">`:`<div class="avatar big">🏹</div>`}
 <div class="stack" style="margin-top:10px"><label class="btn file">📷 TAKE A PHOTO<input type="file" accept="image/*" capture="user" class="av"></label><label class="btn file">🖼 CHOOSE A PHOTO OR IMAGE<input type="file" accept="image/*" class="av"></label>${pic?`<button id="avdel">🗑 REMOVE PICTURE</button>`:""}</div>
 <h2>Name</h2><input type="text" id="pn" autocomplete="name" value="${esc(d.name)}">
 <h2>Age</h2><input type="number" id="pa" inputmode="numeric" min="4" max="110" value="${esc(d.age)}"><div class="note" id="pg">Age group: ${AGES[g].n}</div>
 <h2>Class</h2><div class="grid2">${AGES[g].sx.map((x,i)=>ch("sx",i,x)).join("")}</div>
 <h2>My bow style</h2><div class="grid2">${STYLES.map(x=>ch("style",x,x)).join("")}</div>
 <h2>Second bow style (if you shoot two)</h2><div class="grid2">${ch("style2","","None")}${STYLES.map(x=>ch("style2",x,x)).join("")}</div>
 <h2>Usually email results to</h2><input type="email" id="pe" placeholder="name@example.com" value="${esc(d.sendTo)}">
 <p style="font-size:15px">Your profile stays on this phone. Your home club is set on the Clubs tab.</p>
 <button class="primary" id="ps">💾 SAVE PROFILE</button>`);
 $("#pn").oninput=e=>d.name=e.target.value;$("#pe").oninput=e=>d.sendTo=e.target.value.trim();
 $("#pa").oninput=e=>{d.age=e.target.value;const g=ageGroup(+d.age);$("#pg").textContent="Age group: "+AGES[g].n;app.querySelectorAll('[data-f="sx"]').forEach((b,i)=>b.textContent=AGES[g].sx[i])};
 app.querySelectorAll("[data-f]").forEach(b=>b.onclick=()=>{d[b.dataset.f]=b.dataset.f==="sx"?+b.dataset.v:b.dataset.v;app.querySelectorAll(`[data-f="${b.dataset.f}"]`).forEach(x=>x.className=x===b?"on":"")});
 app.querySelectorAll(".av").forEach(c=>c.onchange=async()=>{const f=c.files[0];if(!f)return;const img=await shrink(f,600);if(!img)return warn("That picture could not be read.");warn("");await put("photos","avatar",img);render()});
 twice("#avdel","TAP AGAIN TO REMOVE",async()=>{await del("photos","avatar");render()});
 tap("#back",()=>{draft=null;mode="home";render()});
 tap("#ps",async()=>{const a=+d.age;if(d.age!==""&&!(a>=4&&a<=110))return warn("Please enter an age from 4 to 110, or leave it empty.");me={...d,name:d.name.trim(),style2:d.style2===d.style?"":d.style2||""};draft=null;await put("clubs","me",me);
  try{const p=JSON.parse(localStorage.getItem("asc-profile")||"{}");Object.assign(p,{name:me.name,style:me.style,sx:me.sx,age:ageGroup(+me.age),clubId:clubs.def});localStorage.setItem("asc-profile",JSON.stringify(p))}catch(e){}
  form=null;warn("");log("PROFILE","saved");mode="home";render()})}

/* ---------- paper scorecard photo ---------- */
async function paperScreen(r){const b=r.card?await get("photos",pkey(r,"card")):null;
 const pick=(label,cam,cls)=>`<label class="btn file ${cls}">${label}<input type="file" accept="image/*" ${cam?'capture="environment"':""} class="pc"></label>`;
 paint(`<h2>Paper scorecard · total ${stats(r).total}</h2>
 ${b?`<img class="preview" src="${url(b)}" alt="Paper scorecard"><h2 style="text-align:center">Can you read all of it?</h2><div class="stack"><button class="primary" id="pok">YES: KEEP IT ▶</button>${pick("📷 NO: TAKE AGAIN",true,"")}${pick("🖼 CHOOSE FROM MY PHOTOS",false,"")}<button id="pdel">🗑 DELETE THIS PICTURE</button></div>`
 :`<div class="note">If you have a paper scorecard, add a picture of it. Lay it flat, fill the screen and avoid shadows.</div><div class="stack">${pick("📷 PHOTOGRAPH PAPER CARD",true,"primary")}${pick("🖼 CHOOSE FROM MY PHOTOS",false,"")}<button id="pok">NO PAPER CARD: SKIP ▶</button></div>`}`);
 const done=()=>{delete view.paper;render()};tap("#pok",done);
 app.querySelectorAll(".pc").forEach(c=>c.onchange=async()=>{const f=c.files[0];if(!f)return;const img=await shrink(f,2400);if(!img)return warn("That file could not be read as a photo.");warn("");const ok=await put("photos",pkey(r,"card"),img);r.card=true;await save(r);log("CARD",ok?"paper card saved":"paper card NOT saved");render()});
 twice("#pdel","TAP AGAIN TO DELETE",async()=>{await del("photos",pkey(r,"card"));r.card=false;await save(r);log("CARD","paper card deleted");render()})}

/* ---------- share by email ---------- */
function message(r){const s=stats(r),c=challenge(r);return["Archery round results","","Name: "+(r.name||me.name||"-"),"Date: "+fmtDate(r.date),"Location: "+(r.host||r.place)+(r.courseName?", "+r.courseName:"")+" ("+r.place+")",
 "Club: "+(r.club||"Independent"),"Event: "+(EVENT[r.event]||"Round"),"Class: "+cls(r),"Round: "+roundName(r),"",
 "Total score: "+s.total,"Targets scored: "+s.done+" of "+r.targets.length,"Spots: "+s.spots+"   Kills: "+s.kills+"   Wounds: "+s.wounds+"   Missed: "+s.misses,
 ...(c&&c.ok?["AVA Club Challenge adjusted score: "+c.adj]:[]),"",r.card?"A photo of the paper scorecard is included in the scorecard PDF.":"No paper scorecard photo for this round."].join("\n")}
async function mailScreen(r){const text=message(r),b=r.card?await get("photos",pkey(r,"card")):null;
 const href=to=>"mailto:"+encodeURIComponent(to).replace(/%40/g,"@").replace(/%2C/g,",")+"?subject="+encodeURIComponent("Archery results: "+((r.name||me.name)?(r.name||me.name)+" ":"")+stats(r).total+", "+fmtDate(r.date))+"&body="+encodeURIComponent(text.replace(/\n/g,"\r\n"));
 paint(`<button id="back">◀ BACK</button><h2>Email these results</h2>
 ${b?`<div class="card" style="display:flex;gap:10px;align-items:center"><img src="${url(b)}" alt="" style="width:64px;height:64px;object-fit:cover;border-radius:8px"><b>✅ Paper scorecard goes in the PDF</b></div>`:`<div class="note">No paper scorecard picture yet.</div><button id="addpc">📷 ADD PAPER SCORECARD</button>`}
 <h2>Send to</h2><input type="email" id="to" placeholder="name@example.com" value="${esc(me.sendTo)}">
 ${AND?`<div class="note">The scorecard PDF is attached for you. Pick your email app, then press Send.</div>`:`<div class="note"><b>The picture does not attach by itself.</b> Save the PDF first, then attach it to your email.</div>`}
 <div class="stack">${AND?`<button class="primary" id="ma">✉️ EMAIL WITH PDF ATTACHED</button><button id="mp">🖨 SAVE PDF</button>`:`<button class="primary" id="mp">1. SAVE PDF TO ATTACH</button><a class="btn primary" id="ml" target="_blank" rel="noopener" href="${esc(href(me.sendTo))}">2. ✉️ OPEN EMAIL</a>`}${b?`<button id="mj">💾 SAVE PAPER CARD PICTURE</button>`:""}<button id="mc">📄 COPY MESSAGE</button></div>
 <textarea id="mt" readonly style="margin-top:10px;min-height:330px;font-size:15px">${esc(text)}</textarea>`);
 if(!AND){$("#to").oninput=e=>$("#ml").href=href(e.target.value.trim());
 $("#ml").onclick=()=>log("MAIL","open email tapped")}
 tap("#ma",x=>emailAttached(r,$("#to").value.trim(),x));
 tap("#back",()=>{delete view.mail;render()});tap("#addpc",()=>{view.paper=true;render()});
 tap("#mp",x=>savePDF(r,false,x));tap("#mj",()=>offer("paper-scorecard-"+r.date+".jpg",b));
 tap("#mc",async x=>{try{await navigator.clipboard.writeText(text);x.textContent="✓ COPIED"}catch(e){const f=$("#mt");f.focus();f.select();x.textContent="Press and hold the text below to copy"}})}

/* ---------- back up and restore ---------- */
const LOCAL=["asc-theme","asc-profile","asc-official","asc-automap"];
let pendingRestore=null,restoreDone="";
async function keysOf(s){const k=new Set(mem[s].keys());if(idb)try{(await tx(s,"readonly",o=>o.getAllKeys())).forEach(x=>k.add(x))}catch(e){}return[...k]}
async function makeBackup(photos){const parts=[],add=o=>parts.push(JSON.stringify(o)+"\n");let n=0;
 add({app:"archery-scorecard",format:1,version:VERSION,made:new Date().toISOString(),photos});
 for(const s of photos?["rounds","clubs","photos"]:["rounds","clubs"])for(const k of await keysOf(s)){const v=await get(s,k);if(v==null||k==="test")continue;
  if(s==="photos")add({s,k,type:v.type||"image/jpeg",d:(await dataURL(v)).split(",")[1]||""});else add({s,k,v});n++}
 if(!(await keysOf("clubs")).includes("all")){add({s:"clubs",k:"all",v:clubs});n++}
 for(const k of LOCAL){let v=null;try{v=localStorage.getItem(k)}catch(e){}if(v!=null){add({s:"local",k,v});n++}}
 add({end:true,n});return new Blob(parts,{type:"text/plain"})}
async function*fileLines(f){if(!f.stream){yield*(await f.text()).split("\n");return}
 const rd=f.stream().getReader(),dec=new TextDecoder();let hold=[];
 for(;;){const{done,value}=await rd.read();let t=done?dec.decode():dec.decode(value,{stream:true}),i;
  while((i=t.indexOf("\n"))>=0){hold.push(t.slice(0,i));yield hold.join("");hold=[];t=t.slice(i+1)}
  if(t)hold.push(t);if(done)break}
 if(hold.length)yield hold.join("")}
const idOk=x=>typeof x==="string"&&/^[\w.-]+$/.test(x),obj=x=>x&&typeof x==="object"&&!Array.isArray(x);
function entryOk(e){if(e.s==="local")return LOCAL.includes(e.k)&&typeof e.v==="string";
 if(e.s==="photos")return typeof e.k==="string"&&/^image\/[\w+.-]+$/.test(e.type)&&/^[A-Za-z0-9+\/=]*$/.test(e.d);
 if(e.s==="rounds"){const v=e.v;return obj(v)&&Number.isFinite(v.id)&&v.id===e.k&&Object.hasOwn(AGES,v.age)&&(v.sx===0||v.sx===1)&&typeof v.date==="string"&&Array.isArray(v.targets)&&v.targets.length>0&&v.targets.length<=60&&Number.isInteger(v.cur)&&v.cur>=0&&v.cur<v.targets.length&&v.targets.every(t=>obj(t)&&(t.peg==null||Number.isInteger(t.peg))&&Array.isArray(t.arrows)&&t.arrows.length<=3&&t.arrows.every(a=>["I","K","W","M"].includes(a)))}
 if(e.s==="clubs"){if(!obj(e.v))return false;if(e.k==="all")return Array.isArray(e.v.list)&&e.v.list.every(c=>obj(c)&&idOk(c.id)&&typeof c.name==="string"&&Array.isArray(c.courses)&&c.courses.every(q=>obj(q)&&idOk(q.id)&&typeof q.name==="string"&&typeof q.lines==="string"));
  return e.k==="plan"||e.k==="me"||(typeof e.k==="string"&&e.k.startsWith("marks:"))}
 return false}
/* reads the whole file once to make sure it is complete and sensible, before anything is changed */
async function checkBackup(f){let head=null,end=null,n=0;const c={rounds:0,photos:0,clubs:0};
 for await(const l of fileLines(f)){if(!l.trim())continue;const e=JSON.parse(l);
  if(!head){if(e.app!=="archery-scorecard"||e.format!==1)throw Error("not a backup");head=e;continue}
  if(e.end){end=e;continue}if(end||!entryOk(e))throw Error("bad entry");n++;
  if(e.s==="rounds")c.rounds++;if(e.s==="photos")c.photos++;if(e.k==="all"&&e.s==="clubs")c.clubs=e.v.list.length}
 if(!end||end.n!==n)throw Error("incomplete");return{head,c}}
const fromB64=(d,type)=>{const t=atob(d),a=new Uint8Array(t.length);for(let i=0;i<t.length;i++)a[i]=t.charCodeAt(i);return new Blob([a],{type})};
async function doRestore(f){let failed=0,first=true;
 for await(const l of fileLines(f)){if(!l.trim())continue;const e=JSON.parse(l);if(first){first=false;continue}if(e.end)continue;
  if(e.s==="local"){try{localStorage.setItem(e.k,e.v)}catch(x){failed++}continue}
  let v=e.s==="photos"?fromB64(e.d,e.type):e.v;
  if(e.s==="clubs"&&e.k==="all"){const m=new Map(clubs.list.map(c=>[c.id,c]));v.list.forEach(c=>m.set(c.id,c));v={def:v.list.some(c=>c.id===v.def)?v.def:clubs.def,list:[...m.values()]};clubs=v}
  if(!await put(e.s,e.k,v))failed++}
 const mm=await get("clubs","me");if(mm)me={...me,...mm};const pl=await get("clubs","plan");plan=pl&&pl.hostId?pl:null;
 round=(await allRounds()).find(x=>!x.finished)||null;form=null;planning=false;applyTheme(theme());return failed}
/* ---------- sync with another device (for example a desktop): the newest change wins ---------- */
const SYNCFILE="archery-sync.txt",KEEP=90*864e5,hasFolderApi=!!window.showDirectoryPicker;
let SM=null,applying=false,syncMsg="";
function syncMeta(){if(!SM){try{SM=JSON.parse(localStorage.getItem("asc-sync")||"null")}catch(e){}if(!obj(SM)||!obj(SM.mod)||!obj(SM.del))SM={mod:{},del:{},last:""}}return SM}
const saveMeta=()=>{try{localStorage.setItem("asc-sync",JSON.stringify(syncMeta()))}catch(e){}};
const SYNCED=(s,k)=>s==="rounds"||s==="photos"||(s==="clubs"&&(k==="all"||k==="me"||String(k).startsWith("marks:")));
function touch(s,k){if(applying||!SYNCED(s,k))return;const m=syncMeta(),id=s+":"+k;m.mod[id]=Date.now();delete m.del[id];saveMeta()}
function tomb(s,k){if(applying||!SYNCED(s,k)||k==="all"||k==="me")return;const m=syncMeta(),id=s+":"+k;m.del[id]=Date.now();delete m.mod[id];saveMeta()}
/* the file that is shared between devices: one line per item, with the time it last changed */
async function syncBundle(withPhotos){const m=syncMeta(),parts=[],add=o=>parts.push(JSON.stringify(o)+"\n");let n=0;
 add({app:"archery-scorecard",format:2,kind:"sync",version:VERSION,made:new Date().toISOString(),photos:withPhotos});
 for(const s of withPhotos?["rounds","clubs","photos"]:["rounds","clubs"])for(const k of await keysOf(s)){if(!SYNCED(s,k)||k==="test")continue;const v=await get(s,k);if(v==null)continue;const mod=m.mod[s+":"+k]||0;
  if(s==="photos")add({s,k,mod,type:v.type||"image/jpeg",d:(await dataURL(v)).split(",")[1]||""});else add({s,k,mod,v});n++}
 for(const[id,mod]of Object.entries(m.del)){if(Date.now()-mod>KEEP)continue;const i=id.indexOf(":");add({s:id.slice(0,i),k:id.slice(i+1),del:true,mod});n++}
 add({end:true,n});return new Blob(parts,{type:"text/plain"})}
/* reads the whole file first so a damaged or foreign file never changes anything */
async function checkSync(f){let head=null,end=null,n=0;
 for await(const l of fileLines(f)){if(!l.trim())continue;const e=JSON.parse(l);
  if(!head){if(e.app!=="archery-scorecard"||e.format!==2||e.kind!=="sync")throw Error("not a sync file");head=e;continue}
  if(e.end){end=e;continue}if(end||!Number.isFinite(e.mod))throw Error("bad entry");
  if(e.del){if(!["rounds","photos","clubs"].includes(e.s)||!SYNCED(e.s,e.k)||typeof e.k!=="string")throw Error("bad entry")}
  else if(!SYNCED(e.s,e.k)||!entryOk(e))throw Error("bad entry");n++}
 if(!end||end.n!==n)throw Error("incomplete");return head}
async function syncApply(f){const m=syncMeta(),sum={added:0,updated:0,removed:0,photos:0};let first=true;applying=true;
 try{for await(const l of fileLines(f)){if(!l.trim())continue;const e=JSON.parse(l);if(first){first=false;continue}if(e.end)continue;
  const s=e.s,k=s==="rounds"&&e.del?Number(e.k):e.k,id=s+":"+k,lm=m.mod[id]||0,ld=m.del[id]||0;
  if(e.del){if(e.mod>lm&&e.mod>ld){if(await get(s,k)!=null){await delRaw(s,k);sum.removed++}m.del[id]=e.mod;delete m.mod[id]}continue}
  if(s==="clubs"&&k==="all"){const newer=e.mod>lm,mp=new Map(clubs.list.map(c=>[c.id,c]));e.v.list.forEach(c=>{if(newer||!mp.has(c.id))mp.set(c.id,c)});
   const list=[...mp.values()],def=list.some(c=>c.id===(newer?e.v.def:clubs.def))?(newer?e.v.def:clubs.def):list[0].id;clubs={def,list};await putRaw("clubs","all",clubs);m.mod[id]=Math.max(lm,e.mod);continue}
  if(e.mod<=lm||e.mod<=ld)continue;
  const had=await get(s,k)!=null,v=s==="photos"?fromB64(e.d,e.type):e.v;
  if(!await putRaw(s,k,v))throw Error("could not store");m.mod[id]=e.mod;delete m.del[id];
  if(s==="photos")sum.photos++;else if(had)sum.updated++;else sum.added++}}
 finally{applying=false;saveMeta()}
 const mm=await get("clubs","me");if(mm)me={...me,...mm};
 round=(await allRounds()).find(x=>!x.finished)||null;return sum}
const markSynced=()=>{syncMeta().last=new Date().toISOString();saveMeta()};
const syncText=m=>(m.added+m.updated+m.removed+m.photos)?"Sync finished: "+m.added+" new, "+m.updated+" changed, "+m.removed+" removed"+(m.photos?", "+m.photos+" picture(s)":"")+".":"Sync finished. Nothing new from the other device.";
const photosOn=()=>{try{return localStorage.getItem("asc-sync-photos")!=="off"}catch(e){return true}};
/* a chosen folder on a computer (Chrome or Edge): the browser remembers it between visits */
const hdb=()=>new Promise((res,rej)=>{const q=indexedDB.open("archery-sync",1);q.onupgradeneeded=()=>q.result.createObjectStore("h");q.onsuccess=()=>res(q.result);q.onerror=()=>rej(q.error)});
async function hget(){try{const d=await hdb();return await new Promise(r=>{const q=d.transaction("h").objectStore("h").get("dir");q.onsuccess=()=>r(q.result||null);q.onerror=()=>r(null)})}catch(e){return null}}
async function hput(h){const d=await hdb();return new Promise((res,rej)=>{const t=d.transaction("h","readwrite");t.objectStore("h").put(h,"dir");t.oncomplete=res;t.onerror=()=>rej(t.error)})}
let pickFolder=()=>showDirectoryPicker({id:"archery-sync",mode:"readwrite"});
async function folderSync(h,withPhotos,ask){
 if(await h.queryPermission({mode:"readwrite"})!=="granted"&&(!ask||await h.requestPermission({mode:"readwrite"})!=="granted"))throw Error("permission");
 let f=null;try{f=await(await h.getFileHandle(SYNCFILE)).getFile()}catch(e){if(e.name!=="NotFoundError")throw e}
 let sum={added:0,updated:0,removed:0,photos:0};
 if(f){await checkSync(f);sum=await syncApply(f);
  if(f.size<3e7){const w=await(await h.getFileHandle("archery-sync-previous.txt",{create:true})).createWritable();await w.write(f);await w.close()}}
 const w=await(await h.getFileHandle(SYNCFILE,{create:true})).createWritable();await w.write(await syncBundle(withPhotos));await w.close();markSynced();return sum}
async function autoSync(){if(!hasFolderApi)return;try{const h=await hget();if(!h||round)return;
 if(await h.queryPermission({mode:"readwrite"})!=="granted")return;
 const m=await folderSync(h,photosOn(),false);log("SYNC","automatic: "+syncText(m));syncMsg=syncText(m);if(mode==="home"||mode==="res")render()}catch(e){log("SYNC","automatic sync skipped: "+(e&&e.message))}}
async function syncScreen(){const h=hasFolderApi?await hget():null;if(mode!=="sync")return;
 const last=syncMeta().last,on=photosOn();
 paint(`<button id="back">◀ HOME</button><h2>Sync with another device</h2>${syncMsg?`<div class="note">${esc(syncMsg)}</div>`:""}
 <div class="card">Last sync: <b>${last?esc(new Date(last).toLocaleString("en-GB")):"never"}</b><br><small>The newest change wins. Don't sync in the middle of a round.</small></div>
 <button id="ph" style="margin-top:8px">${on?"✅":"⬜"} INCLUDE PICTURES</button>
 ${hasFolderApi?`<h2>Computer: synced folder</h2><div class="card">Pick a folder that your cloud drive keeps up to date (Google Drive, OneDrive or Dropbox).${h?" Folder: <b>"+esc(h.name)+"</b>":""}</div><div class="stack" style="margin-top:8px">${h?'<button class="primary" id="fs">🔄 SYNC NOW</button><button id="fc">📁 CHANGE FOLDER</button>':'<button class="primary" id="fc">📁 CHOOSE SYNC FOLDER</button>'}</div>`:""}
 <h2>Phone or tablet: sync file</h2><div class="card">1. Choose the sync file from your cloud drive. 2. Save the updated file back and replace the old one. If there is no file yet, just do step 2.</div>
 <div class="stack" style="margin-top:8px"><label class="btn file">📂 1. CHOOSE SYNC FILE<input type="file" accept=".txt,text/plain" id="sf"></label><button id="sv">💾 2. SAVE SYNC FILE</button></div>`);
 tap("#back",()=>{mode="home";render()});
 tap("#ph",()=>{try{localStorage.setItem("asc-sync-photos",on?"off":"on")}catch(e){}render()});
 tap("#fc",async()=>{try{await hput(await pickFolder());syncMsg=""}catch(e){if(!e||e.name!=="AbortError")warn("That folder could not be used ("+esc(e&&e.message||"error")+").")}render()});
 tap("#fs",async b=>{b.textContent="SYNCING… PLEASE WAIT";b.disabled=true;warn("");
  try{const m=await folderSync(h,on,true);syncMsg=syncText(m);log("SYNC","folder: "+syncText(m))}
  catch(e){syncMsg="";log("SYNC","folder sync failed: "+(e&&e.message));warn(e&&e.message==="permission"?"Permission to use the folder was not given.":"The sync did not finish ("+esc(e&&e.message||"error")+"). Nothing was overwritten.")}render()});
 const sf=$("#sf");if(sf)sf.onchange=async e=>{const f=e.target.files[0];if(!f)return;warn("");
  try{await checkSync(f);const m=await syncApply(f);syncMsg=syncText(m)+" Now save the file back (step 2).";log("SYNC","file: "+syncText(m))}
  catch(x){syncMsg="";log("SYNC","file refused: "+(x&&x.message));warn("That is not a complete sync file from this app. Nothing was changed.")}render()};
 tap("#sv",async b=>{b.textContent="PREPARING…";b.disabled=true;try{await offer(SYNCFILE,await syncBundle(on));markSynced()}catch(x){warn("The file could not be prepared.")}render()})}
function backupScreen(){let last="";try{last=localStorage.getItem("asc-lastbackup")||""}catch(e){}
 const p=pendingRestore;
 if(p){paint(`<h2>Restore this backup?</h2><div class="card"><b>Made ${esc(new Date(p.head.made).toLocaleString("en-GB"))}</b><br>App ${esc(p.head.version)}<br>${p.c.rounds} round(s)<br>${p.c.photos} picture(s)${p.head.photos?"":" (scores-only backup)"}<br>${p.c.clubs} club(s)</div>
  <div class="note">Rounds, clubs and profile in the backup <b>replace</b> the same ones on this phone. Anything else on this phone stays.</div>
  <div class="stack" style="margin-top:10px"><button class="primary" id="yes">♻️ YES, RESTORE</button><button id="no">✖ CANCEL</button></div>`);
  tap("#no",()=>{pendingRestore=null;render()});
  tap("#yes",async b=>{b.textContent="RESTORING… PLEASE WAIT";b.disabled=true;try{const failed=await doRestore(p.file);pendingRestore=null;restoreDone=failed?failed+" item(s) could not be saved on this phone.":"Restore finished: "+p.c.rounds+" round(s), "+p.c.photos+" picture(s).";log("BACKUP","restored, "+failed+" failed")}
   catch(e){pendingRestore=null;restoreDone="The restore stopped part way. Try again with the same file.";log("BACKUP","restore failed "+e.message)}render()});return}
 paint(`<button id="back">◀ HOME</button><h2>Back up</h2>${restoreDone?`<div class="note">${esc(restoreDone)}</div>`:""}
 <div class="card">Last backup made: <b>${last?esc(fmtDate(last)):"never"}</b></div>
 <div class="stack" style="margin-top:8px"><button class="primary" id="all">💾 BACK UP EVERYTHING</button><button id="small">💾 SCORES AND SETTINGS ONLY (small)</button></div>
 <div class="note">Keep the file somewhere other than this phone, such as Google Drive or an email to yourself. It contains your profile and pictures, so don't share it.</div>
 <h2>Restore</h2><label class="btn file">♻️ CHOOSE A BACKUP FILE<input type="file" accept=".txt,text/plain" id="rf"></label>`);
 tap("#back",()=>{restoreDone="";mode="home";render()});
 const go=async(photos,b)=>{b.textContent="PREPARING… PLEASE WAIT";b.disabled=true;warn("");
  try{if(!dl)await offer("x","");else{const blob=await makeBackup(photos);await dl.save({filename:"archery-backup-"+(photos?"":"scores-")+today()+".txt",data:blob});try{localStorage.setItem("asc-lastbackup",today())}catch(e){}log("BACKUP","saved "+Math.round(blob.size/1024)+" KB");restoreDone="Backup saved."}}
  catch(e){log("BACKUP","failed "+(e&&(e.code||e.message)));if(!e||e.code!=="declined")warn("The backup was not saved ("+esc(e&&(e.code||e.message)||"error")+"). Try the small backup.")}
  if(mode==="backup")render()};
 tap("#all",b=>go(true,b));tap("#small",b=>go(false,b));
 $("#rf").onchange=async e=>{const f=e.target.files[0];if(!f)return;restoreDone="";warn("");try{pendingRestore={file:f,...await checkBackup(f)}}catch(x){log("BACKUP","file refused "+x.message);warn("That file is not a complete Archery Scorecard backup. Nothing was changed.")}render()}}

