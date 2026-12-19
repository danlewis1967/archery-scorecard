const VERSION="v3.10 alpha “Ashcombe”", VDATE="19 December 2026";

/* ---------- test log (kept on this phone, sent nowhere) ---------- */
let LOG=[];try{LOG=JSON.parse(localStorage.getItem("asc-log")||"[]");if(!Array.isArray(LOG))LOG=[]}catch(e){LOG=[]}
function log(kind,msg){const d=new Date(),p=(n,w=2)=>String(n).padStart(w,"0");
 LOG.push(p(d.getDate())+"/"+p(d.getMonth()+1)+" "+p(d.getHours())+":"+p(d.getMinutes())+":"+p(d.getSeconds())+" "+kind+" "+String(msg).slice(0,300));
 if(LOG.length>500)LOG=LOG.slice(-500);try{localStorage.setItem("asc-log",JSON.stringify(LOG))}catch(e){}}
addEventListener("error",e=>log("ERROR",(e.message||"unknown")+" (line "+e.lineno+")"));
addEventListener("unhandledrejection",e=>log("ERROR",(e.reason&&(e.reason.name+": "+e.reason.message))||e.reason));
document.addEventListener("visibilitychange",()=>log("APP",document.visibilityState==="visible"?"back on screen":"left screen"));
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("button,label.btn,a.btn");if(b&&e.target.tagName!=="INPUT")log("TAP",b.hasAttribute("data-private")?"(personal button)":b.textContent.replace(/\s+/g," ").trim().slice(0,60))},true);
const STYLES=["American Flatbow","Barebow","Bowhunter","Compound Limited","Crossbow","Freestyle","Hunting Tackle","Longbow","Primitive","Thumb Draw","Traditional Bowhunter","Traditional Crossbow","Unlimited"];
const AGES={adult:{n:"Adult (16+)",pegs:["Red","White","Blue"],sx:["Gents","Ladies"]},
j16:{n:"Junior 14–15",pegs:["White","Blue","Blue"],sx:["Junior Boys","Junior Girls"]},
j14:{n:"Junior 12–13",pegs:["Blue","Yellow","Yellow"],sx:["Junior Boys","Junior Girls"]},
c12:{n:"Cub 9–11",pegs:["Yellow","Yellow","Yellow"],sx:["Cub Boys","Cub Girls"]},
c9:{n:"Cub under 9",pegs:["Orange","Orange","Orange"],sx:["Cub Boys","Cub Girls"]}};
const PEG={Red:["#c81e1e","#fff"],White:["#fff","#111"],Blue:["#1d4ed8","#fff"],Yellow:["#facc15","#111"],Orange:["#f97316","#111"]};
const LABEL={I:"Inner kill",K:"Kill",W:"Wound",M:"Miss"};

/* ---------- Ashcombe Valley Archers (from the club website, read 4 Dec 2026) ---------- */
const SITE="https://www.ashcombevalleyarchers.club/";
const AVA_COURSE="Running Fox / Running Hare\nMountain Lion / Turkey\nDigging Fox / Rabbit\nJumping Fox / Pheasant\nWolf / Mufflon\nGrizzly Bear / Deer\n- / Deer\nLynx / Piglet\nOcelot / Otter\nBrown Bear / Big Horn Sheep\nJackal / -\nAlligator / -\nBadger leaving set / Badger\n- / Grazing Deer\nWarthog / Kodiak with Trout\nWarthog / Piglet\nJackal / Deer\nWolf / Deer\nWolverine / Badger\nLion / Big Horn Ram";
const AVA_LINKS=[["Club website",""],["Our shooting grounds","our-course-2/"],["Find us","find-us/"],["Club rules","ava-club-rules/"],["Questions and fees","faqs/"],["Style handicaps (PDF)","wp-content/uploads/2026/05/Style-Handicap.pdf"],["Members' handicaps, June 2026 (PDF)","wp-content/uploads/2026/06/Current-Handicap-for-June.pdf"],["Club Challenge results, May 2026 (PDF)","wp-content/uploads/2026/06/AVA-Challenge-May-2026.pdf"]];
const seed=()=>({def:"ava",list:[{id:"ava",name:"Ashcombe Valley Archers",web:SITE,notes:"NFAS field club near Rixdale, Devon. 36 3D targets at unmarked distances. Visiting full NFAS members: £5 in the car park honesty box. Sign the visitors book and use the tag board.",courses:[{id:"ava-home",name:"AVA home course",lines:AVA_COURSE}]}]});
let clubs=seed();
const saveClubs=()=>put("clubs","all",clubs);
const club=id=>clubs.list.find(c=>c.id===id);
function parseCourse(lines){const out=[];lines.split("\n").map(x=>x.trim()).filter(Boolean).forEach((l,i)=>{const p=i+1,a=l.split("/").map(x=>x.trim()),real=x=>x&&x!=="-";
 if(a.length<2)out.push({peg:p,name:l});
 else if(real(a[0])&&real(a[1]))out.push({peg:p,name:a[0],role:"Predator"},{peg:p,name:a[1],role:"Prey"});
 else if(real(a[0])||real(a[1]))out.push({peg:p,name:real(a[0])?a[0]:a[1]})});return out}

/* AVA Club Challenge: 36-target style handicaps [Gents, Ladies] */
const HC={"American Flatbow":[233,331],"Barebow":[185,274],"Bowhunter":[171,252],"Compound Limited":[130,193],"Freestyle":[167,239],"Hunting Tackle":[226,287],"Longbow":[294,354],"Primitive":[349,405],"Thumb Draw":[230,328],"Traditional Bowhunter":[195,280],"Unlimited":[48,93],"Crossbow":[48,93]};
const division=v=>v>=795?"Premier":v>=730?"Division 1":v>=650?"Division 2":"Division 3";
function challenge(r){ if(r.event!=="challenge")return null; const s=stats(r),h=r.age==="adult"&&HC[r.style]?HC[r.style][r.sx]:null;
 const why=h==null?"No published handicap for this style or age group.":r.type!=="biggame"||!r.inner?"Needs Big Game with inner kills.":r.targets.length!==36?"Needs a 36-target round.":s.done<36?"Counts once all 36 targets are scored.":"";
 return{h,ok:!why,why,raw:s.total,adj:h==null?null:s.total+h}}

/* ---------- scoring ---------- */
function pts(r,a,n){ if(a==="M")return 0;
 if(r.type==="woodsman") return a==="W"?5:[30,20,10][n];
 if(a==="I") return 24; if(a==="K") return [20,14,8][n]; return [16,10,4][n]; }
const tScore=(r,t)=>t.arrows.reduce((s,a,n)=>s+pts(r,a,n),0);
const isPrey=(r,i)=>r.pairs&&r.type==="biggame"&&r.targets[i].role==="Prey"&&i>0&&r.targets[i-1].role==="Predator"&&r.targets[i-1].peg===r.targets[i].peg;
const maxArrows=(r,i)=>isPrey(r,i)?Math.min(2,3-r.targets[i-1].arrows.length):3;
function complete(r,i,arrows=r.targets[i].arrows){ if(arrows.length>=maxArrows(r,i))return true; const l=arrows[arrows.length-1];
 if(!l)return false; return r.type==="woodsman"?(l==="K"):l!=="M"; }
function stats(r){ const s={total:0,spots:0,kills:0,wounds:0,misses:0,done:0,photos:0};
 r.targets.forEach(t=>{ if(!t.done)return; s.done++; s.total+=tScore(r,t); if(t.photo)s.photos++;
  t.arrows.forEach(a=>{if(a==="I")s.spots++; if(a==="K")s.kills++; if(a==="W")s.wounds++;});
  if(t.arrows.every(a=>a==="M"))s.misses++; /* includes prey with no arrows left */ }); return s; }
function describe(r,t){ if(r.type==="woodsman"){const c=t.arrows.filter(a=>a!=="M").length;return c+" for "+tScore(r,t);}
 if(!t.arrows.length)return"No arrows left"; const i=t.arrows.findIndex(a=>a!=="M"); return i<0?"Missed":LABEL[t.arrows[i]]+", arrow "+(i+1); }

/* ---------- storage (this phone only) ---------- */
let idb=null,dbWhy="",photoWhy=""; const mem={rounds:new Map(),photos:new Map(),clubs:new Map()};
function openDB(){return new Promise(res=>{try{const q=indexedDB.open("archery-scorecard",2);
 q.onupgradeneeded=()=>{["rounds","photos","clubs"].forEach(n=>{if(!q.result.objectStoreNames.contains(n))q.result.createObjectStore(n)})};
 q.onsuccess=()=>{q.result.onversionchange=()=>q.result.close();res(q.result)};
 q.onerror=()=>{dbWhy=q.error?q.error.name:"error";res(null)};q.onblocked=()=>{dbWhy="another copy of the app is open; close it and reopen";res(null)};
 setTimeout(()=>{dbWhy=dbWhy||"no answer from the browser";res(null)},4000)}catch(e){dbWhy=e.name;res(null)}})}
function tx(store,mode,fn){return new Promise((res,rej)=>{const t=idb.transaction(store,mode),q=fn(t.objectStore(store));t.oncomplete=()=>res(q.result);t.onerror=t.onabort=()=>rej(t.error||q.error)})}
function warn(m){if(m)log("WARNING",m.replace(/<[^>]*>/g,""));document.getElementById("warn").innerHTML=m?'<div class="note err">'+m+'</div>':""}
/* photos are stored as raw bytes: some phone browsers refuse to store picture objects */
const pack=async(s,v)=>s==="photos"?{buf:await v.arrayBuffer(),type:v.type||"image/jpeg"}:v;
const unpack=v=>v&&v.buf?new Blob([v.buf],{type:v.type}):v;
/* if the database is blocked, scores and clubs still go into the browser's small store */
function backup(s){if(s==="photos")return false;try{localStorage.setItem("asc-b-"+s,JSON.stringify([...mem[s]]));return true}catch(e){return false}}
function restore(s){try{return new Map(JSON.parse(localStorage.getItem("asc-b-"+s)||"[]"))}catch(e){return new Map()}}
async function put(s,k,v){const ok=await putRaw(s,k,v);if(ok)touch(s,k);return ok}
async function putRaw(s,k,v){mem[s].set(k,v);let why=dbWhy||"unavailable";
 if(idb)try{const p=await pack(s,v);await tx(s,"readwrite",o=>o.put(p,k));return true}catch(e){why=e&&e.name||"error";log("STORE","save to "+s+" failed: "+why+" "+(e&&e.message||""))}
 if(backup(s)){log("STORE",s+" kept in backup store ("+why+")");return true}
 warn(s==="photos"?"This photo could NOT be saved on this phone (blocked: "+esc(why)+"). It will be lost when you close the app. Take it with your camera app as well.":"Could not save on this phone (blocked: "+esc(why)+"). Keep your paper card.");return false}
async function get(s,k){if(mem[s].has(k))return mem[s].get(k);if(idb)try{return unpack(await tx(s,"readonly",o=>o.get(k)))}catch(e){}}
async function del(s,k){await delRaw(s,k);tomb(s,k)}
async function delRaw(s,k){mem[s].delete(k);if(idb)try{await tx(s,"readwrite",o=>o.delete(k))}catch(e){}backup(s)}
async function startStorage(){idb=await openDB();
 if(!idb){mem.rounds=restore("rounds");mem.clubs=restore("clubs");photoWhy=dbWhy;return}
 try{await tx("photos","readwrite",o=>o.put({buf:new ArrayBuffer(2048),type:"test"},"test"));await tx("photos","readwrite",o=>o.delete("test"))}catch(e){photoWhy=e&&e.name||"error"}
 for(const s of ["rounds","clubs"])for(const [k,v] of restore(s)){try{await tx(s,"readwrite",o=>o.put(v,k));localStorage.removeItem("asc-b-"+s)}catch(e){}}}
const logStorage=()=>log("STORE","database "+(idb?"working":"BLOCKED "+dbWhy)+", photos "+(photoWhy?"BLOCKED "+photoWhy:"working")+", backup "+(smallStore()?"working":"BLOCKED"));
const storageWarning=()=>photoWhy?"PHOTOS CANNOT BE KEPT in this view (blocked: "+esc(photoWhy)+"). Open the app in Safari or Chrome, or take photos with your camera app.":"";
function smallStore(){try{localStorage.setItem("asc-t","1");localStorage.removeItem("asc-t");return true}catch(e){return false}}
const phoneCheck=()=>`<h2>Phone check</h2><div class="card">Photo storage: <b>${photoWhy?"BLOCKED ("+esc(photoWhy)+")":"working"}</b><br>Score database: <b>${idb?"working":"BLOCKED ("+esc(dbWhy)+")"}</b><br>Backup score store: <b>${smallStore()?"working":"BLOCKED"}</b><br>Saving files out: <b>${dl?"offered":"not available in this view"}</b><br><small>${VERSION} · ${VDATE}</small></div>`;
async function allRounds(){let l=[...mem.rounds.values()];if(idb)try{l=await tx("rounds","readonly",o=>o.getAll())}catch(e){}return l.sort((a,b)=>b.id-a.id)}
const save=r=>put("rounds",r.id,r);

/* ---------- helpers ---------- */
const $=s=>document.querySelector(s), app=$("#app");
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
let mode="shoot",round=null,view={},shownAt=0,urls=[];
function url(b){const u=URL.createObjectURL(b);urls.push(u);return u}
function paint(html){app.innerHTML=html;shownAt=Date.now();
 [["mHome","home"],["mShoot","shoot"],["mRes","res"],["mRank","rank"],["mClubs","clubs"],["mHelp","help"]].forEach(([i,m])=>$("#"+i).className=mode===m||(m==="help"&&mode==="log")?"on":"");setY(0)}
function tap(sel,fn){app.querySelectorAll(sel).forEach(b=>b.onclick=()=>{ if(Date.now()-shownAt<350)return; /* stops cold-finger double taps */
 try{navigator.vibrate&&navigator.vibrate(40)}catch(e){} fn(b)})}
function twice(sel,label,fn){app.querySelectorAll(sel).forEach(b=>{let armed=0;b.onclick=()=>{if(armed){fn()}else{armed=1;const o=b.innerHTML;b.textContent=label;b.classList.add("err");setTimeout(()=>{armed=0;b.innerHTML=o;b.classList.remove("err")},3500)}}})}
const fmtDate=d=>{const x=new Date(d+"T12:00");return isNaN(x)?d:x.toLocaleDateString("en-GB",{day:"numeric",month:"long",year:"numeric"})};
const today=()=>{const d=new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")};
const tname=t=>t.name?"Peg "+t.peg+" · "+(t.role?t.role+": ":"")+t.name:"";
const pegBadge=p=>`<span class="peg" style="background:${PEG[p][0]};color:${PEG[p][1]}">${p.toUpperCase()} PEG</span>`;

/* ---------- setup ---------- */
let form=null,planning=false,plan=null;
const savePlan=async p=>{plan=p;await put("clubs","plan",p||{})};
const courseOf=f=>club(f.hostId)?.courses.find(c=>c.id===f.courseId);
async function startRound(f){const host=club(f.hostId),course=courseOf(f),list=course?parseCourse(course.lines):null;
 const meta=list&&list.length?list:Array.from({length:f.n},()=>({}));
 round={...f,id:Date.now(),host:host?host.name:f.hostText,club:club(f.clubId)?.name||"",courseName:list?course.name:"",cur:0,phase:"score",finished:false,
  targets:meta.map(m=>({...m,arrows:[],done:false,photo:false}))};
 form=null;planning=false;mode="shoot";try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(e){}await save(round);render()}
function defaults(){let f={name:"",style:"Longbow",age:"adult",sx:0,type:"biggame",inner:true,n:36,place:"Field",event:"practice",pairs:true,hostText:""};
 try{Object.assign(f,JSON.parse(localStorage.getItem("asc-profile")||"{}"))}catch(e){}
 if(f.clubId!=="none"&&!club(f.clubId))f.clubId=clubs.def;
 if(f.clubId==null)f.clubId=clubs.def;f.hostId=club(clubs.def)?clubs.def:"other";f.courseId=(club(f.hostId)?.courses[0]||{}).id||"none";f.date=today();return f}
function setup(){form=form||defaults();const f=form;
 const ch=(k,v,l)=>`<button data-k="${k}" data-v="${esc(v)}" class="${String(f[k])===String(v)?"on":""}">${esc(l)}</button>`;
 const host=club(f.hostId),course=host&&host.courses.find(c=>c.id===f.courseId),list=course?parseCourse(course.lines):null,hasPairs=list&&list.some(t=>t.role);
 paint(`<div class="card" style="text-align:center;margin-bottom:8px"><b style="font-size:21px">Archery Scorecard</b><br>Version ${VERSION.slice(1)}<br><small>${VDATE}</small></div><button class="primary" id="start">${planning?"💾 SAVE FOR THE COURSE":"START ROUND ▶"}</button>
 <p style="text-align:center;margin:6px 0">${planning?"Set up your next round, then save it.":"Check the choices below, then start."}</p>
 <h2>Shooting at</h2><div class="stack">${clubs.list.map(c=>ch("hostId",c.id,c.name)).join("")}${ch("hostId","other","Somewhere else")}</div>
 ${f.hostId==="other"?`<h2>Place or shoot name</h2><input type="text" id="hostText" value="${esc(f.hostText)}">`:""}
 ${host?`<h2>Course</h2><div class="stack">${host.courses.map(c=>ch("courseId",c.id,c.name+" ("+parseCourse(c.lines).length+" targets)")).join("")}${ch("courseId","none","No saved course")}</div>`:""}
 ${host?`<button class="mapbtn" style="margin-top:10px">🗺 COURSE MAP</button>`:""}
 ${hasPairs&&f.type==="biggame"?`<h2>Predator / Prey pegs</h2><div class="stack">${ch("pairs",true,"Pair shares 3 arrows (NFAS)")}${ch("pairs",false,"3 arrows at each animal")}</div>`:""}
 ${list?"":`<h2>Number of targets</h2><div class="step"><button data-n="-1" aria-label="fewer">−</button><b>${f.n}</b><button data-n="1" aria-label="more">+</button></div>
 <div class="grid2" style="margin-top:8px">${[20,28,36,40].map(n=>ch("n",n,n)).join("")}</div>`}
 <h2>Event</h2><div class="stack">${ch("event","practice","Practice")}${ch("event","challenge","AVA Club Challenge")}${ch("event","open","Open Shoot")}</div>
 <h2>${planning?"Planned date":"Date"}</h2><input type="date" id="date" value="${esc(f.date)}">
 <h2>Archer name</h2><input type="text" id="name" autocomplete="name" value="${esc(f.name)}">
 <h2>Your club</h2><div class="stack">${clubs.list.map(c=>ch("clubId",c.id,c.name)).join("")}${ch("clubId","none","Independent")}</div>
 <h2>Where</h2><div class="grid2">${ch("place","Field","🌲 Field")}${ch("place","Range","🎯 Range")}</div>
 <h2>Round</h2><div class="grid2">${ch("type","biggame","Big Game")}${ch("type","woodsman","Woodsman")}</div>
 ${f.type==="biggame"?`<h2>Inner kills used?</h2><div class="grid2">${ch("inner",true,"Yes")}${ch("inner",false,"No")}</div>`:""}
 <h2>Shooting style</h2>${myBows().length>1?`<p style="margin:0 0 6px;font-size:15px">★ marks your bows. Check the right one is picked.</p>`:""}<div class="grid2">${[...myBows(),...STYLES.filter(x=>!myBows().includes(x))].map(s=>ch("style",s,(myBows().includes(s)?"★ ":"")+s)).join("")}</div>
 <h2>Age group</h2><div class="grid2">${Object.entries(AGES).map(([k,a])=>ch("age",k,a.n)).join("")}</div>
 <h2>Class</h2><div class="grid2">${AGES[f.age].sx.map((s,i)=>ch("sx",i,s)).join("")}</div>`);
 ["name","hostText","date"].forEach(i=>{const e=$("#"+i);if(e)e.oninput=()=>f[i]=e.value});
 const redraw=()=>{const y=getY();setup();shownAt=0;setY(y)};
 app.querySelectorAll("[data-k]").forEach(b=>b.onclick=()=>{const k=b.dataset.k,v=b.dataset.v;f[k]=(k==="inner"||k==="pairs")?v==="true":(k==="n"||k==="sx")?+v:v;
  if(k==="hostId")f.courseId=(club(v)?.courses[0]||{}).id||"none";redraw()});
 app.querySelectorAll("[data-n]").forEach(b=>b.onclick=()=>{f.n=Math.min(60,Math.max(1,f.n+ +b.dataset.n));redraw()});
 tap(".mapbtn",()=>openMap(f.hostId,f.courseId));
 app.insertAdjacentHTML("beforeend",`<button class="primary" id="start2" style="margin-top:16px">${planning?"💾 SAVE FOR THE COURSE":"START ROUND ▶"}</button>`);
 tap("#start,#start2",async()=>{try{localStorage.setItem("asc-profile",JSON.stringify(f))}catch(e){}
  if(planning){await savePlan({...f});log("PLAN","saved");form=null;planning=false;mode="home";return render()}
  await startRound(f)})}

/* ---------- shooting ---------- */
function scoring(){const r=round,t=r.targets[r.cur],n=t.arrows.length,s=stats(r),pegs=AGES[r.age].pegs;
 const max=maxArrows(r,r.cur),prey=isPrey(r,r.cur);
 const choices=r.type==="woodsman"?["K","W","M"]:(r.inner&&n===0?["I","K","W","M"]:["K","W","M"]);
 const check=r.cur>0&&r.cur%5===0&&n===0?`<div class="note">✅ ${r.cur} targets done. Check scores with your group now: <b>${s.total}</b></div>`:"";
 paint(`<div class="head"><b>TARGET ${r.cur+1} <small>of ${r.targets.length}</small></b><b>Total ${s.total}</b></div>${check}
 <button class="mapbtn mapline">🗺 ${t.name?esc(tname(t)):"COURSE MAP"}</button>${prey&&n===0?`<div style="text-align:center;font-size:16px">Prey: ${max} arrow${max>1?"s":""}, start at the first peg</div>`:""}
 <div class="window live">${pegBadge(pegs[n])}<span style="font-size:22px;font-weight:800;margin-left:12px">Arrow ${n+1} of ${max}</span>
 <div class="big" aria-live="polite">${tScore(r,t)}</div>
 <div class="dots">${[0,1,2].slice(0,max).map(i=>`<span class="${i===n?"cur":""}">${t.arrows[i]?LABEL[t.arrows[i]]+" "+pts(r,t.arrows[i],i):"Arrow "+(i+1)}</span>`).join("")}</div></div>
 <div class="stack score">${choices.map(a=>`<button class="${a.toLowerCase()}" data-a="${a}"><span>${LABEL[a].toUpperCase()}</span><b>${pts(r,a,n)}</b></button>`).join("")}</div>
 <div class="foot"><button id="undo" ${n===0&&r.cur===0?"disabled":""}>↩ UNDO</button><button id="end">🏁 END ROUND</button></div>`);
 tap(".mapbtn",()=>openMap(r.hostId,r.courseId,t.peg));
 tap("[data-a]",async b=>{t.arrows.push(b.dataset.a);if(complete(r,r.cur))r.phase="photo";await save(r);render()});
 tap("#undo",async()=>{if(t.arrows.length)t.arrows.pop();else{r.cur--;while(r.cur>0&&!r.targets[r.cur].arrows.length){r.targets[r.cur].done=false;r.cur--}r.targets[r.cur].done=false;r.phase="photo"}await save(r);render()});
 twice("#end","TAP AGAIN TO END",()=>finish(r))}
async function finish(r){r.finished=true;await save(r);round=null;mode="res";view={id:r.id,tab:"targets",paper:!r.card};render()}

function shrink(file,max=1600){return new Promise((res)=>{const u=URL.createObjectURL(file),im=new Image();
 im.onload=()=>{const k=Math.min(1,max/Math.max(im.width,im.height)),c=document.createElement("canvas");c.width=im.width*k;c.height=im.height*k;
  const g=c.getContext("2d");g.fillStyle="#fff";g.fillRect(0,0,c.width,c.height);g.drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);c.toBlob(b=>res(b||file),"image/jpeg",.82)};
 im.onerror=()=>{URL.revokeObjectURL(u);res(null)};im.src=u})}
const pkey=(r,i)=>r.id+":"+i;
const camInput=(label,cls)=>`<label class="btn file ${cls}">${label}<input type="file" accept="image/*" capture="environment" class="cam"></label>`;
const pickInput=()=>`<label class="btn file">🖼 CHOOSE FROM MY PHOTOS<input type="file" accept="image/*" class="cam"></label>`;
function onCam(r,i,then){app.querySelectorAll(".cam").forEach(c=>c.onchange=async()=>{const f=c.files[0];if(!f){log("PHOTO","no file chosen");return}log("PHOTO","received "+(f.type||"unknown type")+", "+Math.round(f.size/1024)+" KB, target "+(i+1));const b=await shrink(f);log("PHOTO",b?"resized to "+Math.round(b.size/1024)+" KB":"could not read picture");
 if(!b){warn("That file could not be read as a photo. Please try again.");return}warn("");const ok=await put("photos",pkey(r,i),b);log("PHOTO",ok?"saved":"NOT saved");r.targets[i].photo=true;await save(r);then()})}

async function photo(){const r=round,i=r.cur,t=r.targets[i],b=t.photo?await get("photos",pkey(r,i)):null,last=i===r.targets.length-1;
 const next=last?"FINISH ROUND 🏁":"NEXT TARGET ▶";
 paint(`<div class="head"><b>TARGET ${i+1} <small>of ${r.targets.length}</small></b><b>Total ${stats(r).total+(t.done?0:tScore(r,t))}</b></div>
 <div class="window"><div class="big">${tScore(r,t)}</div><div style="font-weight:800;font-size:22px">${describe(r,t)} ✓ recorded</div><div>${esc(tname(t))}</div></div>
 ${b?`<img class="preview" src="${url(b)}" alt="Photo of target ${i+1}">
   <h2 style="text-align:center">Is the arrow impact clearly visible?</h2>
   <div class="stack"><button class="primary" id="go">YES: SAVE &amp; ${next}</button>${camInput("📷 NO: RETAKE","")}${pickInput()}${delBtn}</div>`
  :`<div class="note"><b>NFAS photo rule:</b> only photograph after you have finished this target, and only if <b>everyone in your group agrees</b>.</div>
   <div class="stack">${camInput("📷 TAKE PHOTO OF ARROW","primary")}<p style="margin:0;text-align:center">Get close enough to show where the arrow hit.</p>${pickInput()}
   <button id="skip">NO PHOTO: ${next}</button></div>`}
 <div class="foot three"><button id="fix">✏️ CHANGE SCORE</button><button class="mapbtn">🗺 MAP</button><button id="end">🏁 END ROUND</button></div>`);
 tap(".mapbtn",()=>openMap(r.hostId,r.courseId,t.peg));
 onCam(r,i,render);onDelete(r,i,render);
 const advance=async()=>{t.done=true;let j=i+1;
  while(j<r.targets.length&&maxArrows(r,j)<=0){r.targets[j].arrows=[];r.targets[j].done=true;j++} /* prey with no arrows left */
  if(j>=r.targets.length)return finish(r);r.cur=j;const nx=r.targets[j];r.phase=nx.done||complete(r,j)?"photo":"score";await save(r);render()};
 tap("#go",advance);tap("#skip",advance);
 tap("#fix",async()=>{t.arrows.pop();t.done=false;r.phase="score";await save(r);render()});
 twice("#end","TAP AGAIN TO END",()=>{t.done=true;finish(r)})}

/* deleting needs two taps, so a cold finger cannot lose a photo */
const delBtn=`<button class="delphoto">🗑 DELETE PHOTO</button>`;
function onDelete(r,i,then){twice(".delphoto","TAP AGAIN TO DELETE PHOTO",async()=>{await del("photos",pkey(r,i));r.targets[i].photo=false;await save(r);log("PHOTO","deleted, target "+(i+1));then()})}

/* ---------- results ---------- */
async function list(){const l=await allRounds();if(mode!=="res")return;
 paint(`<h2>Your rounds</h2><div class="stack" style="gap:18px">${l.length?l.map(r=>{const s=stats(r);return`<div class="stack" style="gap:6px"><button class="rnd" data-id="${r.id}"><div>${esc(r.host||r.place+" round")}<small>${esc(fmtDate(r.date))} · ${esc(r.style)} · ${s.done}/${r.targets.length} targets${r.finished?"":" · in progress"}</small></div><b style="font-size:34px">${s.total}</b></button><div class="grid2"><button data-ed="${r.id}">✏️ EDIT</button><button data-rm="${r.id}">🗑 DELETE</button></div></div>`}).join(""):"<p>No rounds yet. Tap SHOOT to start one.</p>"}</div>`);
 tap("[data-id]",b=>{view={id:+b.dataset.id,tab:"targets"};render()});
 tap("[data-ed]",b=>{view={id:+b.dataset.ed,tab:"targets",edit:true,fromList:true};render()});
 tap("[data-rm]",b=>{view={id:+b.dataset.rm,tab:"targets",ask:true,fromList:true};render()})}

/* ---------- edit or delete a past round ---------- */
/* if the round being changed is the one still being shot, keep the shooting screen in step */
function sync(r){if(round&&round.id===r.id){r.phase=complete(r,r.cur)?"photo":"score";round=r}}
function leave(key){delete view[key];delete view.draft;if(view.fromList)view={};render()}
async function removeRound(r){for(let i=0;i<r.targets.length;i++)await del("photos",pkey(r,i));await del("photos",pkey(r,"card"));await del("rounds",r.id);if(round&&round.id===r.id)round=null;log("ROUND","deleted");view={};render()}
function askDelete(r){const s=stats(r);
 paint(`<h2>Delete this round?</h2><div class="window"><b style="font-size:22px">${esc(r.host||r.place+" round")}</b><div>${esc(fmtDate(r.date))} · ${s.done}/${r.targets.length} targets</div><div class="big">${s.total}</div></div>
 <div class="note">This removes the scores, target photos and paper scorecard picture from this phone. <b>It cannot be undone.</b></div>
 <div class="stack" style="margin-top:12px"><button class="primary" id="keep">◀ NO, KEEP IT</button><button id="pdf">🖨 SAVE A PDF COPY FIRST</button><button id="yes" style="margin-top:16px;background:var(--bad);border-color:var(--bad);color:#fff">🗑 YES, DELETE FOR GOOD</button></div>`);
 tap("#keep",()=>leave("ask"));tap("#pdf",b=>savePDF(r,true,b));tap("#yes",()=>removeRound(r))}
function editRound(r){const d=view.draft=view.draft||{date:r.date,name:r.name||"",host:r.host||"",event:r.event||"practice",club:r.club||"",place:r.place,style:r.style,age:r.age,sx:r.sx};
 const ch=(k,v,l)=>`<button data-k="${k}" data-v="${esc(v)}" class="${String(d[k])===String(v)?"on":""}">${esc(l)}</button>`;
 const names=clubs.list.map(c=>c.name);if(d.club&&!names.includes(d.club))names.push(d.club);if(r.club&&!names.includes(r.club))names.push(r.club);
 paint(`<button id="back">◀ CANCEL</button><h2>Edit round · total ${stats(r).total}</h2>
 <div class="stack"><button class="primary" id="sv">💾 SAVE CHANGES</button><button id="sc">🎯 CHANGE TARGET SCORES</button></div>
 <h2>Date</h2><input type="date" id="date" value="${esc(d.date)}">
 <h2>Place or shoot name</h2><input type="text" id="host" value="${esc(d.host)}">
 <h2>Archer name</h2><input type="text" id="name" value="${esc(d.name)}">
 <h2>Event</h2><div class="stack">${ch("event","practice","Practice")}${ch("event","challenge","AVA Club Challenge")}${ch("event","open","Open Shoot")}</div>
 <h2>Your club</h2><div class="stack">${names.map(n=>ch("club",n,n)).join("")}${ch("club","","Independent")}</div>
 <h2>Where</h2><div class="grid2">${ch("place","Field","🌲 Field")}${ch("place","Range","🎯 Range")}</div>
 <h2>Shooting style</h2><div class="grid2">${STYLES.map(x=>ch("style",x,x)).join("")}</div>
 <h2>Age group</h2><div class="grid2">${Object.entries(AGES).map(([k,a])=>ch("age",k,a.n)).join("")}</div>
 <h2>Class</h2><div class="grid2">${AGES[d.age].sx.map((x,i)=>ch("sx",i,x)).join("")}</div>
 <p style="font-size:15px">Big Game or Woodsman cannot be changed afterwards, because the arrows score differently.</p>
 <div class="stack"><button class="primary" id="sv2">💾 SAVE CHANGES</button><button id="del">🗑 DELETE ROUND</button></div>`);
 ["date","host","name"].forEach(i=>$("#"+i).oninput=e=>d[i]=e.target.value);
 app.querySelectorAll("[data-k]").forEach(b=>b.onclick=()=>{const k=b.dataset.k;d[k]=k==="sx"?+b.dataset.v:b.dataset.v;app.querySelectorAll(`[data-k="${k}"]`).forEach(x=>x.className=x===b?"on":"");
  if(k==="age")app.querySelectorAll('[data-k="sx"]').forEach((x,i)=>x.textContent=AGES[d.age].sx[i])});
 const keep=async()=>{if(!d.date){warn("Please choose a date.");return false}Object.assign(r,d,{host:d.host.trim(),name:d.name.trim()});warn("");await save(r);sync(r);log("ROUND","details edited");return true};
 tap("#back",()=>leave("edit"));
 tap("#sv,#sv2",async()=>{if(await keep())leave("edit")});
 tap("#sc",async()=>{if(!await keep())return;delete view.edit;delete view.draft;delete view.fromList;view.scores=true;render()});
 tap("#del",()=>{delete view.edit;delete view.draft;view.ask=true;render()})}
function scoreList(r){paint(`<button class="primary" id="back">✔ DONE</button><h2>Change scores · total ${stats(r).total}</h2><p style="margin:0 0 8px">Tap a target. Each change is saved straight away.</p>
 <div class="stack">${r.targets.map((t,i)=>`<button class="rnd" data-t="${i}"><div>Target ${i+1}${t.name?" · "+esc(t.name):""}<small>${t.done?esc(describe(r,t)):"not scored"}</small></div><b style="font-size:30px">${t.done?tScore(r,t):"–"}</b></button>`).join("")}</div>`);
 tap("#back",()=>{delete view.scores;render()});tap("[data-t]",b=>{view.t=+b.dataset.t;render()})}
const cls=r=>r.style+" – "+AGES[r.age].sx[r.sx]+(r.age==="adult"?"":" ("+AGES[r.age].n+")");
const EVENT={practice:"Practice",challenge:"Club Challenge",open:"Open Shoot"};
const title=r=>(r.host||"Club name")+" – "+(EVENT[r.event]||(r.place==="Range"?"Practice":"Open Shoot"))+" – "+fmtDate(r.date);
function line(r){const s=stats(r);return (r.name||"Archer")+", "+(r.club||"Independent")+" "+s.total+(s.spots?" "+s.spots+(s.spots===1?" spot":" spots"):"")}
const sheetText=r=>title(r)+"\n\n"+cls(r)+"\n"+line(r);
function table(r){let run=0;return`<table><tr><th>Target</th><th>1st</th><th>2nd</th><th>3rd</th><th>Score</th><th>Total</th></tr>${r.targets.map((t,i)=>{if(!t.done)return"";const v=tScore(r,t);run+=v;return`<tr${t.photo?` data-t="${i}" style="cursor:pointer;background:#e8f2ea"`:""}><td>${t.photo?"📷 ":""}${i+1}${t.name?"<br><small>"+esc(t.name)+"</small>":""}</td>${[0,1,2].map(n=>`<td>${t.arrows[n]?t.arrows[n]+" "+pts(r,t.arrows[n],n):""}</td>`).join("")}<td><b>${v}</b></td><td>${run}</td></tr>`}).join("")}</table>`}
function csv(r){const q=v=>{let s=String(v);if(/^[=+\-@]/.test(s))s="'"+s;return'"'+s.replace(/"/g,'""')+'"'};let run=0;
 const rows=[["Shoot",title(r)],["Archer",r.name],["Club",r.club||"Independent"],["Class",cls(r)],["Round",r.type==="woodsman"?"Woodsman":"Big Game"],[],["Target","Peg","Animal","Arrow 1","Arrow 2","Arrow 3","Score","Running total"]];
 r.targets.forEach((t,i)=>{if(!t.done)return;run+=tScore(r,t);rows.push([i+1,t.peg||"",t.name||"",...[0,1,2].map(n=>t.arrows[n]?LABEL[t.arrows[n]]:""),tScore(r,t),run])});
 const s=stats(r);rows.push([],["Total",s.total],["Spots (inner kills)",s.spots],["Kills",s.kills],["Wounds",s.wounds],["Targets missed",s.misses]);
 return"﻿"+rows.map(x=>x.map(q).join(",")).join("\r\n")}
const dataURL=b=>new Promise(res=>{const f=new FileReader();f.onload=()=>res(f.result);f.readAsDataURL(b)});
/* ---------- printable score card / PDF ---------- */
const plain=v=>String(v??"").replace(/[‐-―]/g,"-").replace(/[‘’]/g,"'").replace(/[“”]/g,'"').replace(/[^\x20-\x7E\xA0-\xFF]/g,"?");
const roundName=r=>(r.type==="woodsman"?"Woodsman":"Big Game"+(r.inner?" (inner kills)":""));
const cell=(r,t,n)=>t.arrows[n]?LABEL[t.arrows[n]].replace("Inner kill","Inner")+" "+pts(r,t.arrows[n],n):"";
function cardRows(r){let run=0;return r.targets.map((t,i)=>{const v=tScore(r,t);if(t.done)run+=v;
 return[String(i+1),t.name?"P"+t.peg+" "+t.name:"",...[0,1,2].map(n=>t.done?cell(r,t,n):""),t.done?String(v):"",t.done?String(run):""]})}
function summary(r){const s=stats(r),c=challenge(r);return["Total "+s.total+"     Targets scored "+s.done+" of "+r.targets.length,
 "Spots "+s.spots+"     Kills "+s.kills+"     Wounds "+s.wounds+"     Targets missed "+s.misses,
 ...(c&&c.h!=null?["AVA Club Challenge: "+c.raw+" + style handicap "+c.h+" = adjusted "+c.adj+(c.ok?"":" (does not count: "+c.why+")")]:[])]}
async function makePDF(r,withPhotos){const d=new window.jspdf.jsPDF({unit:"mm",format:"a4"});
 const text=(v,x,y,size,bold,opt)=>{d.setFont("helvetica",bold?"bold":"normal");d.setFontSize(size);d.text(plain(v),x,y,opt)};
 const cols=[["No.",10],["Peg and animal",50],["1st arrow",27],["2nd arrow",27],["3rd arrow",27],["Score",19],["Total",22]];
 const fit=(v,w)=>{let t=plain(v);d.setFontSize(8.5);while(t&&d.getTextWidth(t)>w-2)t=t.slice(0,-1);return t};
 const row=(vals,y,h,bold)=>{let x=14;vals.forEach((v,k)=>{const w=cols[k][1];d.rect(x,y,w,h);text(fit(v,w),k===1?x+1:x+w/2,y+h/2+1.2,8.5,bold||k>4,k===1?undefined:{align:"center"});x+=w})};
 text(title(r),14,15,13,true);
 text("Archer: "+(r.name||"____________________")+"     Club: "+(r.club||"Independent"),14,22,10);
 text("Class: "+cls(r)+"     Round: "+roundName(r)+(r.courseName?"     Course: "+r.courseName:""),14,27,9);
 let y=31;d.setLineWidth(.2);row(cols.map(c=>c[0]),y,6,true);y+=6;
 for(const v of cardRows(r)){if(y>270){d.addPage();y=14;row(cols.map(c=>c[0]),y,6,true);y+=6}row(v,y,5.6);y+=5.6}
 if(y>250){d.addPage();y=14}
 y+=6;summary(r).forEach((l,k)=>{text(l,14,y,k?9.5:12,!k);y+=5.5});
 y+=6;text("Archer: ______________   Scorer: ______________   Shoot organiser: ______________   Date: ________",14,y,9);
 text("Personal record made with Archery Scorecard "+VERSION,14,291,7);
 let count=0;if(withPhotos)for(let i=0;i<r.targets.length;i++){const t=r.targets[i];if(!t.done||!t.photo)continue;const b=await get("photos",pkey(r,i));if(!b)continue;
  const k=count%6;if(!k)d.addPage();const x=14+(k%2)*93,py=14+Math.floor(k/2)*92,u=await dataURL(b),p=d.getImageProperties(u),sc=Math.min(89/p.width,80/p.height);
  d.addImage(u,"JPEG",x,py,p.width*sc,p.height*sc);text(fit("Target "+(i+1)+(t.name?" "+t.name:"")+": "+describe(r,t)+" ("+tScore(r,t)+")",89),x,py+85,8.5);count++}
 if(r.card){const b=await get("photos",pkey(r,"card"));if(b){d.addPage();text("Paper scorecard - "+title(r),14,14,11,true);const u=await dataURL(b),p=d.getImageProperties(u),sc=Math.min(182/p.width,262/p.height);d.addImage(u,"JPEG",14,20,p.width*sc,p.height*sc)}else log("PDF","paper card picture missing")}
 log("PDF","made, "+d.getNumberOfPages()+" pages, "+count+" photos");return d.output("blob")}
async function savePDF(r,withPhotos,btn){if(!window.jspdf){log("PDF","maker did not load");return warn("The PDF maker did not load. Check your signal and reload, or use VIEW CARD and take a screenshot.")}
 const old=btn.innerHTML;btn.textContent="MAKING PDF…";btn.disabled=true;
 try{const blob=await makePDF(r,withPhotos);await offer(fname(r)+(withPhotos?"-with-photos":"")+".pdf",blob)}
 catch(e){log("PDF","failed "+e.name+": "+e.message);warn("The PDF could not be made. Use VIEW CARD and take a screenshot, and send me the log.")}
 btn.innerHTML=old;btn.disabled=false}
function cardView(r){paint(`<button id="back">◀ BACK</button><div class="sheet" style="margin-top:10px;padding:8px"><b>${esc(title(r))}</b><br>${esc(r.name||"Archer")} · ${esc(r.club||"Independent")}<br>${esc(cls(r))} · ${esc(roundName(r))}
 <table style="font-size:11px;margin:8px 0"><tr><th>No.</th><th>Animal</th><th>1st</th><th>2nd</th><th>3rd</th><th>Score</th><th>Total</th></tr>${cardRows(r).map(v=>`<tr>${v.map(x=>`<td style="padding:2px">${esc(x)}</td>`).join("")}</tr>`).join("")}</table>${summary(r).map(esc).join("<br>")}</div>`);
 tap("#back",()=>{delete view.card;render()})}

let dl=null;
async function offer(name,data){if(!dl){warn("Saving files is not available in this view. Try opening the page in your phone's web browser.");return}
 try{await dl.save({filename:name,data});log("FILE","saved out "+name)}catch(e){log("FILE","save out failed "+name+": "+(e&&e.code));if(e&&e.code!=="declined")warn("The file was not saved ("+esc(e.code||"error")+"). Try again, or open the page in your phone's web browser.")}}
const fname=r=>"scorecard-"+r.date;

async function detail(){const r=await get("rounds",view.id);if(!r){view={};return list()}const s=stats(r);
 if(view.paper)return paperScreen(r);if(view.mail)return mailScreen(r);
 if(view.t!=null)return one(r,view.t);
 if(view.ask)return askDelete(r);if(view.edit)return editRound(r);if(view.scores)return scoreList(r);
 if(view.card)return cardView(r);
 let body="";
 if(view.tab==="targets"){let rows="";for(let i=0;i<r.targets.length;i++){const t=r.targets[i];if(!t.done)continue;const b=t.photo?await get("photos",pkey(r,i)):null;
   rows+=`<button class="row" data-t="${i}">${b?`<img src="${url(b)}" alt="">`:`<span class="nop">no photo</span>`}<span>Target ${i+1}${t.name?" · "+esc(t.name):""}<small>${describe(r,t)}</small></span><span class="pts">${tScore(r,t)}</span></button>`}
  body=`<div class="stack">${rows||"<p>No targets completed yet.</p>"}</div>`}
 else body=`${chCard(r)}<div class="sheet"><b>${esc(title(r))}</b><p style="margin:12px 0 4px"><b>${esc(cls(r))}</b></p>${esc(line(r))}</div>
  <p style="font-size:15px">Laid out like open-shoot results published on nfas.net. Highest score is listed first in each class.</p>
  <button id="copy">📄 COPY RESULT</button><h2>Score card</h2><p style="font-size:15px;margin:0 0 6px">Tap a 📷 row to see, replace or delete its photo.</p><div class="scroll">${table(r)}</div>
  <div class="stack" style="margin-top:12px"><button id="csv">💾 SAVE SCORES (spreadsheet)</button><button id="pdf" class="primary">🖨 SCORECARD PDF</button><button id="pdfp">🖼 PDF WITH PHOTOS</button><button id="vc">👁 VIEW CARD ON SCREEN</button><div class="note">To print: save the PDF, open it on your phone, tap <b>Share</b>, then <b>Print</b>.</div></div>`;
 paint(`<button id="back">◀ ALL ROUNDS</button><h2>${esc(r.host||r.place+" round")} · ${esc(fmtDate(r.date))}</h2>
 <div class="tiles">${[["Score",s.total],["Spots",s.spots],["Kills",s.kills],["Wounds",s.wounds],["Missed",s.misses],["Per target",s.done?(s.total/s.done).toFixed(1):"0"]].map(([a,b])=>`<div class="tile"><b>${b}</b><span>${a}</span></div>`).join("")}</div>
 ${r.finished&&s.done>=r.targets.length?"":`<button class="primary" id="resume" style="margin-top:10px">▶ RESUME ROUND</button>`}
 <div class="stack" style="margin-top:10px"><button id="ed">✏️ EDIT ROUND</button><button id="paper">🧾 PAPER SCORECARD ${r.card?"✅":"(add picture)"}</button><button id="mail">✉️ EMAIL RESULTS</button></div>
 <div class="grid2" style="margin:12px 0"><button data-tab="targets" class="${view.tab==="targets"?"on":""}">Targets &amp; photos</button><button data-tab="sheet" class="${view.tab==="sheet"?"on":""}">Results sheet</button></div>${body}
 <button id="del" style="margin-top:16px">🗑 DELETE ROUND</button>`);
 tap("#ed",()=>{view.edit=true;render()});
 tap("#paper",()=>{view.paper=true;render()});tap("#mail",()=>{view.mail=true;render()});
 tap("#back",()=>{view={};render()});tap("[data-tab]",b=>{view.tab=b.dataset.tab;render()});
 tap("[data-t]",b=>{view.t=+b.dataset.t;render()});
 tap("#resume",async()=>{r.finished=false;const i=r.targets.findIndex(t=>!t.done);if(i>=0)r.cur=i;r.phase=complete(r,r.cur)?"photo":"score";await save(r);round=r;mode="shoot";render()});
 tap("#copy",async b=>{try{await navigator.clipboard.writeText(sheetText(r));b.textContent="✓ COPIED"}catch(e){b.textContent="Press and hold the text above to copy"}});
 tap("#csv",()=>offer(fname(r)+".csv",csv(r)));
 tap("#pdf",b=>savePDF(r,false,b));tap("#pdfp",b=>savePDF(r,true,b));tap("#vc",()=>{view.card=true;render()});
 tap("#del",()=>{view.ask=true;render()})}

async function one(r,i){const t=r.targets[i],b=t.photo?await get("photos",pkey(r,i)):null;
 paint(`<button id="back">◀ BACK</button><div class="window"><b style="font-size:24px">Target ${i+1}</b><div>${esc(tname(t))}</div><div class="big">${tScore(r,t)}</div>${describe(r,t)}</div>
 ${b?`<img class="preview" src="${url(b)}" alt="Photo of target ${i+1}">`:`<div class="note">No photo saved for this target.</div>`}
 <div class="stack" style="margin-top:10px">${b?`<button id="dlp" class="primary">💾 SAVE PHOTO TO PHONE</button>`:""}${camInput(b?"📷 REPLACE PHOTO":"📷 ADD PHOTO","")}${pickInput()}${b?delBtn:""}<button id="edit">✏️ ${t.done?"CORRECT THIS SCORE":"ADD A SCORE"}</button>${t.done?`<button id="unscore">✖ REMOVE THIS SCORE</button>`:""}</div>`);
 twice("#unscore","TAP AGAIN TO REMOVE SCORE",async()=>{t.arrows=[];t.done=false;const j=i+1;if(j<r.targets.length&&isPrey(r,j)){const p=r.targets[j];p.arrows=p.arrows.slice(0,maxArrows(r,j));if(p.done&&(!p.arrows.length||!complete(r,j))){p.arrows=[];p.done=false}}await save(r);sync(r);log("ROUND","score removed");render()});
 tap("#back",()=>{delete view.t;render()});onCam(r,i,()=>{if(round&&round.id===r.id)round=r;render()});
 onDelete(r,i,()=>{if(round&&round.id===r.id)round=r;render()});
 tap("#dlp",()=>offer("target-"+(i+1)+"-"+tScore(r,t)+"pts-"+r.date+".jpg",b));
 tap("#edit",()=>maxArrows(r,i)>0?edit(r,i,[]):warn("The predator used all three arrows, so there is no prey score to correct."))}
function edit(r,i,arrows){const n=arrows.length,c=r.type==="woodsman"?["K","W","M"]:(r.inner&&n===0?["I","K","W","M"]:["K","W","M"]);
 paint(`<button id="back">◀ CANCEL</button><div class="window"><b style="font-size:24px">Correct target ${i+1}</b><div>${esc(tname(r.targets[i]))}</div><div style="margin-top:8px">${pegBadge(AGES[r.age].pegs[n])}</div><b>Arrow ${n+1} of ${maxArrows(r,i)}</b><div class="big">${tScore(r,{arrows})}</div></div>
 <div class="stack score">${c.map(a=>`<button class="${a.toLowerCase()}" data-a="${a}"><span>${LABEL[a].toUpperCase()}</span><b>${pts(r,a,n)}</b></button>`).join("")}</div>`);
 tap("#back",render);tap("[data-a]",async x=>{const a=[...arrows,x.dataset.a];if(!complete(r,i,a))return edit(r,i,a);r.targets[i].arrows=a;r.targets[i].done=true;
  /* correcting a predator can change how many arrows the prey had */
  let redo=false;const j=i+1;if(j<r.targets.length&&isPrey(r,j)){const p=r.targets[j];p.arrows=p.arrows.slice(0,Math.max(0,maxArrows(r,j)));if(p.done&&!complete(r,j))redo=true;}
  await save(r);sync(r);if(redo){view.t=j;warn("Now check the prey score on the same peg.");return edit(r,j,[])}warn("");render()})}

/* ---------- Club Challenge ---------- */
function chCard(r){const c=challenge(r);if(!c)return"";return`<div class="card" style="margin-bottom:10px"><b>AVA Club Challenge</b><br>${c.h==null?"":`Score ${c.raw} + style handicap ${c.h} = <b>adjusted ${c.adj}</b><br>`}${c.ok?"Counts towards your handicap average.":esc(c.why)}</div>`}
/* each bow style has its own handicap, so each gets its own average */
let rankStyle="";
function officials(){let v="";try{v=localStorage.getItem("asc-official")||""}catch(e){}if(!v)return{};try{const o=JSON.parse(v);if(o&&typeof o==="object")return o}catch(e){}return{[me.style]:v}}
async function ranking(){const since=new Date();since.setFullYear(since.getFullYear()-1);
 const every=(await allRounds()).filter(r=>r.event==="challenge"),usable=every.map(r=>({r,c:challenge(r)})).filter(x=>x.c.ok&&new Date(x.r.date+"T12:00")>=since);
 const styles=[...new Set([...myBows(),...usable.map(x=>x.r.style)])];
 const style=styles.includes(rankStyle)?rankStyle:styles[0]||me.style;
 const good=usable.filter(x=>x.r.style===style).sort((a,b)=>b.c.adj-a.c.adj);
 const best=good.slice(0,6),avg=best.length?Math.min(864,Math.round(best.reduce((s,x)=>s+x.c.adj,0)/best.length)):null;
 const official=officials()[style]||"";
 paint(`<h2>Ashcombe Club Challenge</h2>${styles.length>1?`<div class="grid2" style="margin-bottom:8px">${styles.map(x=>`<button data-rs="${esc(x)}" class="${x===style?"on":""}">${esc(x)}</button>`).join("")}</div>`:""}
 <div class="window"><b>${esc(style)}: ${best.length>=6?"handicap average":"provisional average"}</b><div class="big">${avg??"–"}</div><b style="font-size:24px">${avg==null?"No counting rounds yet":division(avg)}</b><div>${best.length} of best 6 rounds, last 12 months</div></div>
 <p style="font-size:15px">Worked out from rounds on this phone only. The club's published list is the official one.</p>
 <h2>Official ${esc(style)} average (type it in)</h2><input type="number" inputmode="numeric" id="off" min="0" max="864" value="${esc(official)}"><div class="note" id="offd"></div>
 <h2>Your counting rounds</h2><div class="stack">${good.map((x,k)=>`<button class="rnd" data-id="${x.r.id}"><div>${k<6?"★ ":""}${esc(fmtDate(x.r.date))}<small>${x.c.raw} + ${x.c.h} · ${esc(x.r.style)}</small></div><b style="font-size:30px">${x.c.adj}</b></button>`).join("")||"<p>Choose “AVA Club Challenge” when you start a 36-target round.</p>"}</div>
 <h2>Divisions</h2><div class="card">Premier: 795 and above<br>Division 1: 730 to 794<br>Division 2: 650 to 729<br>Division 3: below 650<br><small>Premier archers: results note “use wasp peg for scoring”. Check what this means on the day.</small></div>
 <h2>Style handicaps (36 targets)</h2><table><tr><th>Style</th><th>Gents</th><th>Ladies</th></tr>${Object.entries(HC).map(([k,v])=>`<tr><td>${k}</td><td>${v[0]}</td><td>${v[1]}</td></tr>`).join("")}</table>
 <h2>Published by the club</h2><div class="stack">${AVA_LINKS.slice(5).map(([n,u])=>`<a class="btn" href="${SITE+u}" target="_blank" rel="noopener">${n}</a>`).join("")}</div>`);
 const o=$("#off"),show=()=>{const v=+o.value;$("#offd").textContent=o.value&&v>=0?"That is "+division(Math.min(864,v)):"Enter your figure from the club list to see your division."};show();
 o.oninput=()=>{try{localStorage.setItem("asc-official",JSON.stringify({...officials(),[style]:o.value}))}catch(e){}show()};
 tap("[data-rs]",x=>{rankStyle=x.dataset.rs;render()});
 tap("[data-id]",b=>{mode="res";view={id:+b.dataset.id,tab:"sheet"};render()})}

