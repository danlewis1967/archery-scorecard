/* ---------- help and user guide ---------- */
function guide(){const a=!!AND;return[
["🚀 Getting started",["On <b>Home</b>, tap your name card to fill in <b>My profile</b>. If you shoot two bows, set a second bow style.","Tap <b>Change style</b> to pick the colours that read best outdoors.","Check your <b>Home club</b> on the Clubs tab. Ashcombe Valley Archers is already set up.",a?"This app works without signal. Rounds are kept on this phone.":"Rounds are kept on this phone. Load the page while you still have signal."]],
["⚙️ Planning your next round",["On Home tap <b>Set up next round</b>.","Choose where you are shooting, the course, the event, your bow style and class.","Tap <b>Save for the course</b>. When you get there, tap <b>Start this round</b>.","The ready list shows whether your course, map and photo storage are sorted."]],
["🎯 Scoring a target",["The coloured badge shows which peg to shoot from for each arrow.","Tap the result of the arrow: Inner kill, Kill, Wound or Miss. A miss moves you to the next arrow. A hit finishes the target.","<b>Big Game</b> scores: inner kill 24 (first arrow only); kill 20, 14 or 8; wound 16, 10 or 4.","<b>Woodsman</b> scores: kill 30, 20 or 10; each wound 5.","<b>Predator and prey:</b> the pair shares three arrows unless you chose otherwise when setting up.","<b>Undo</b> takes back the last tap. <b>End round</b> needs two taps."]],
["📷 Photos of your arrows",["NFAS rule: only photograph after you have finished the target, and only if everyone in your group agrees.","Tap <b>Take photo of arrow</b>, then check the impact is clearly visible. You can retake, choose from your photos, delete or skip."]],
["🗺 Course map",["Save the map picture from the club's course page (press and hold it), or take a screenshot.","Tap the peg name bar while scoring, then <b>Add map</b>.","Tap <b>Mark pegs and targets</b> and tap each spot once. After that you get a zoomed view of your peg and the next one.","The dashed line only points the way. Follow the course paths."]],
["📋 Results, editing and deleting",["The <b>Results</b> tab lists your rounds. If one is in progress it opens first; tap <b>All rounds</b> for the list.","<b>Edit</b> changes the date, place, name, event, club, style and class. <b>Change target scores</b> corrects, adds or removes a score.","<b>Delete</b> asks you to confirm and cannot be undone."]],
["🧾 Paper card, PDF and email",["When you finish, you can photograph your paper scorecard. It is added to the PDF. It may show other archers' names.","Open a round, then <b>Results sheet</b>, to save a PDF or spreadsheet file.",a?"Tap <b>Email results</b>, then <b>Email with PDF attached</b>. Pick your email app and press Send.":"Tap <b>Email results</b>. Save the PDF first, then open the email and attach it yourself."]],
["🏆 Ranking",["Choose <b>AVA Club Challenge</b> and finish all 36 targets of a Big Game round with inner kills.","Adjusted score = your score + the club's style handicap. Your average is the best six from the last 12 months.","Each bow style has its own average. Tap the style at the top to switch.","These are your own figures. The club's published list is the official one."]],
["🌳 Clubs and courses",["Add as many away clubs as you like with <b>Add a new course</b> on Home.","Either paste the list of targets, one peg per line, or copy the request for Claude and paste the reply.","Write a pair as <b>Predator / Prey</b>."]],
["💾 Back up and restore",["On Home tap <b>Back up</b>. <b>Back up everything</b> includes pictures.","Keep the file somewhere off this phone. It contains your profile and photos.","<b>Choose a backup file</b> restores it. You see what is inside before anything changes."]],
["🔄 Sync with your computer",["On Home tap <b>Sync with desktop</b>. Your rounds, pictures, clubs and profile are kept in one file, <b>archery-sync.txt</b>, in a cloud drive folder (Google Drive, OneDrive or Dropbox).","<b>On a computer</b> (Chrome or Edge): choose that folder once, then tap <b>Sync now</b>. It also syncs when you open the app, if you allowed the folder.","<b>On a phone</b>: tap <b>Choose sync file</b>, pick the file from your drive, then <b>Save sync file</b> and replace the old one.","The newest change wins, for each round or picture. Deleting a round on one device deletes it on the other at the next sync.","Don't sync in the middle of a round, and don't sync on two devices at the same moment."]],
["📱 Installing and updating",a?["To update, install the new file over this app. <b>Do not uninstall first</b>, or your scores are deleted.","Make a backup before updating."]:PWA?["Open the app from its icon on your home screen. It works without signal.","It updates itself when you open it with signal. A message asks you to reload; do that between targets.","The installed app keeps its own saved rounds, separate from the same page opened in a browser tab. To move them, use <b>Back up</b> and <b>Restore</b>."]:["This is the web version. Open the same link to get the latest version.","On Android there is also an installable app, which works without signal."]],
["🛠 If something goes wrong",["<b>Photo will not save:</b> take it with your camera app too, then add it later with <b>Choose from my photos</b>.","<b>Wrong score:</b> tap Undo or Change score, or edit the round afterwards.","<b>Anything odd:</b> tap <b>Report a problem</b>, add a note, then copy or save the log.",a?"If the app closes by itself, open it again and tap <b>See report</b>.":"If the page looks stuck, close it and open the link again. Scores are saved as you go."]],
]}
const installCard=()=>{if(!PWA||standalone()||AND)return"";
 const ios=/iphone|ipad|ipod/i.test(navigator.userAgent);
 return`<div class="card"><b>📲 Put it on your phone</b><div style="margin:6px 0">${installEvt?"Installs like an app and opens without signal.":ios?"Tap the <b>Share</b> button in Safari, then <b>Add to Home Screen</b>.":"Open your browser's menu and choose <b>Install app</b> or <b>Add to Home screen</b>."}</div>${installEvt?'<button class="primary" id="inst">📲 INSTALL THE APP</button>':""}</div>`};
const wireInstall=()=>tap("#inst",async()=>{if(!installEvt)return;installEvt.prompt();try{const c=await installEvt.userChoice;log("APP","install "+c.outcome)}catch(e){}installEvt=null;render()});
function helpScreen(){paint(`<h2>Help</h2>${installCard()}<button class="primary" id="ver">🐞 REPORT A PROBLEM</button><h2>User guide</h2><p style="margin:0 0 8px">Tap a heading to open it.</p>
 ${guide().map(([t,l])=>`<details class="card help"><summary>${t}</summary><ul>${l.map(x=>`<li>${x}</li>`).join("")}</ul></details>`).join("")}
 <p style="text-align:center">Archery Scorecard ${VERSION}<br><small>${VDATE}</small></p>`);
 wireInstall();tap("#ver",()=>{mode="log";render()})}

function render(){urls.forEach(URL.revokeObjectURL);urls=[];log("SCREEN",mode+(mode==="shoot"?(round?" target "+(round.cur+1)+" "+round.phase:" setup"):""));if(mode==="log")return logScreen();if(mode==="home")return home();if(mode==="help")return helpScreen();if(mode==="backup")return backupScreen();if(mode==="sync")return syncScreen();if(mode==="profile")return profileScreen();if(mode==="style")return styleScreen();if(mode==="add")return addScreen();if(mode==="review")return reviewScreen();if(mode==="shoot"&&planning)return setup();if(mode==="map")return mapScreen();if(mode==="res")return view.id?detail():list();if(mode==="rank")return ranking();if(mode==="clubs")return clubsScreen();if(!round)return setup();return round.phase==="photo"?photo():shootScreen()}
$("#mRank").onclick=()=>{mode="rank";render()};$("#mClubs").onclick=()=>{mode="clubs";cv={};render()};
$("#mHome").onclick=()=>{mode="home";planning=false;form=null;render()};
$("#mShoot").onclick=()=>{mode="shoot";if(planning){planning=false;form=null}render()};
$("#mRes").onclick=()=>{mode="res";view=round?{id:round.id,tab:"targets"}:{};render()};
$("#mHelp").onclick=()=>{mode="help";render()};
log("APP","start "+VERSION);
(async()=>{await startStorage();logStorage();warn(storageWarning());const c=await get("clubs","all");if(c&&c.list)clubs=c;const mm=await get("clubs","me");if(mm)me={...me,...mm};const pl=await get("clubs","plan");plan=pl&&pl.hostId?pl:null;const l=await allRounds();round=l.find(r=>!r.finished)||null;mode=round?"shoot":"home";render();autoSync()})();
/* ---------- installed Android app: the app shell provides saving, email and the Back key ---------- */
const AND=window.AndroidApp;
const b64=async d=>(await dataURL(d instanceof Blob?d:new Blob([d]))).split(",")[1]||"";
const mimeOf=n=>n.endsWith(".pdf")?"application/pdf":n.endsWith(".csv")?"text/csv":n.endsWith(".jpg")?"image/jpeg":"text/plain";
if(AND){let waiting=null;window.androidSaved=ok=>{const w=waiting;waiting=null;if(w)ok?w.yes():w.no({code:"declined"})};
 dl={save:async({filename,data})=>{const all=data instanceof Blob?data:new Blob([data]);AND.fileStart();for(let i=0;i<all.size;i+=393216)if(!AND.fileAdd(await b64(all.slice(i,i+393216))))throw{code:"no_space"};
  return new Promise((yes,no)=>{waiting={yes,no};AND.fileSave(filename,mimeOf(filename))})}};
 window.androidBack=()=>{const b=$("#back");if(b){b.click();return true}if(mode!=="home"){mode="home";view={};render();return true}return false};
 log("APP","installed Android app");
 const t=AND.crashReport();if(t){try{localStorage.setItem("asc-crash",t.slice(0,8000))}catch(e){}AND.crashSeen();log("CRASH",t.split("\n").slice(0,3).join(" | "));
  const d=document.createElement("div");d.id="crash";d.className="note err";d.innerHTML='<b>The app closed unexpectedly last time.</b><div class="grid2" style="margin-top:8px"><button id="cr1">SEE REPORT</button><button id="cr2">DISMISS</button></div>';
  document.getElementById("warn").before(d);document.getElementById("cr1").onclick=()=>{d.remove();mode="log";render()};document.getElementById("cr2").onclick=()=>d.remove()}}
const lastCrash=()=>{try{return localStorage.getItem("asc-crash")||""}catch(e){return""}};
async function emailAttached(r,to,btn){const old=btn.innerHTML;btn.textContent="MAKING PDF…";btn.disabled=true;
 try{const x=await b64(await makePDF(r,false));AND.email(to,"Archery results: "+((r.name||me.name)?(r.name||me.name)+" ":"")+stats(r).total+", "+fmtDate(r.date),message(r),fname(r)+".pdf",x);log("MAIL","email with attachment opened")}
 catch(e){log("MAIL","failed "+e.message);warn("The email could not be prepared. Send me the log.")}
 btn.innerHTML=old;btn.disabled=false}
/* ---------- hosted web version: save through the phone's share sheet, or as a normal download ---------- */
if(!AND&&!(window.claude&&claude.use)){
 dl={save:async({filename,data})=>{const type=mimeOf(filename),blob=data instanceof Blob?data:new Blob([data],{type}),file=new File([blob],filename,{type});
  if(matchMedia("(pointer:coarse)").matches&&navigator.canShare&&navigator.canShare({files:[file]})){
   try{await navigator.share({files:[file],title:filename});return}catch(e){if(e&&e.name==="AbortError")throw{code:"declined"}}}
  const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=filename;document.body.appendChild(a);a.click();
  setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},4000)}};
 log("APP","saving files out: share sheet or download")}
/* ---------- installable web app (PWA): only switched on when the hosted page has its manifest ---------- */
const PWA=!!document.querySelector("link[rel=manifest]");
const standalone=()=>matchMedia("(display-mode: standalone)").matches||navigator.standalone===true;
let installEvt=null;
function updateBanner(){if($("#upd"))return;const d=document.createElement("div");d.id="upd";d.className="note";
 d.innerHTML='<b>A new version is ready.</b> Finish your target first, then reload.<button id="upg" style="margin-top:8px">RELOAD NOW</button>';
 $("#warn").before(d);$("#upg").onclick=()=>location.reload()}
if(PWA){
 addEventListener("beforeinstallprompt",e=>{e.preventDefault();installEvt=e;if(mode==="home"||mode==="help")render()});
 addEventListener("appinstalled",()=>{installEvt=null;log("APP","installed to the home screen");if(mode==="home"||mode==="help")render()});
 if("serviceWorker" in navigator){const had=!!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener("controllerchange",()=>{if(had)updateBanner()});
  navigator.serviceWorker.register("sw.js").then(()=>log("APP","offline copy ready")).catch(e=>log("APP","offline copy failed: "+e.message))}
 try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(e){}}
if(window.claude&&claude.use)claude.use("downloads").then(d=>{dl=d;log("APP","saving files out "+(d?"offered":"not available"))}).catch(e=>log("APP","saving files out error "+(e&&e.message)));
