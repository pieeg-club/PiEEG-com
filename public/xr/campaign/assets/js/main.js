/* PiEEG XR — "Where to use it" interactive demo (simulated signals) */
{
const $ = id => document.getElementById(id);
const CH = 8;
/* electrode positions on the 300×300 face image */
const POS = [[82,181],[74,140],[94,108],[121,96],[179,96],[206,108],[226,140],[218,181]];

/* channel activity per expression (0–1) */
const EX = {
  "Neutral":     [.06,.06,.06,.06,.06,.06,.06,.06],
  "Smile":       [1,.65,.15,.1,.1,.15,.65,1],
  "Raise brows": [.1,.3,.9,.95,.95,.9,.3,.1],
  "Furrow brow": [.1,.2,.55,1,1,.55,.2,.1],
  "Jaw open":    [.7,1,.15,.1,.1,.15,1,.7],
  "Wink left":   [.9,.85,.8,.3,.08,.06,.06,.06],
  "Wink right":  [.06,.06,.08,.3,.8,.85,.9,.9]
};
/* muscle regions that light up on the photo: [cx,cy,rx,ry] + strength per expression */
const REG = {
  cheekL:[100,196,30,20], cheekR:[200,196,30,20], front:[150,104,72,22], corr:[150,128,24,11],
  eyeL:[112,146,24,14], eyeR:[188,146,24,14], jawL:[88,226,22,26], jawR:[212,226,22,26], mouth:[150,230,34,16]
};
const RX = {
  "Neutral":{}, "Smile":{cheekL:1,cheekR:1,mouth:.5}, "Raise brows":{front:1},
  "Furrow brow":{corr:1,front:.3}, "Jaw open":{jawL:1,jawR:1,mouth:.9},
  "Wink left":{eyeL:1,cheekL:.4}, "Wink right":{eyeR:1,cheekR:.4}
};
const DESC = {
  "Neutral":"Relaxed face, low muscle activity on all channels",
  "Smile":"Zygomatic muscles lift the cheeks: Ch1 + Ch8 peak, temples follow",
  "Raise brows":"Frontalis lifts the forehead: Ch3–Ch6 peak",
  "Furrow brow":"Corrugator pulls the brows together: Ch4 + Ch5 peak",
  "Jaw open":"Masseter and temporalis engage: Ch2 + Ch7 peak",
  "Wink left":"Left eye closes: left-side channels Ch1–Ch3 fire",
  "Wink right":"Right eye closes: right-side channels Ch6–Ch8 fire"
};
/* avatar targets: smile, brow lift, furrow, jaw, left eye closed, right eye closed */
const AV = {
  "Neutral":[0,0,0,0,0,0], "Smile":[1,.2,0,.15,.25,.25], "Raise brows":[0,1,0,.1,0,0],
  "Furrow brow":[-.3,0,1,0,.2,.2], "Jaw open":[0,.2,0,1,0,0], "Wink left":[.4,0,0,0,1,0], "Wink right":[.4,0,0,0,0,1]
};
const UC = [
 {k:"face",dot:"#e8a33a",t:"Facial expressions to avatars",s:"Face Trainer, facial EMG",kick:"Facial EMG, all 8 mask channels",head:"YOUR EXPRESSION",
  d:"Every expression uses its own mix of face muscles. The eight mask channels see that pattern, and Face Trainer learns it: record a few reps of each expression and your avatar starts copying you.",
  w:["Face Trainer mini-game","ARKit blendshapes","three.js avatar"]},
 {k:"vrc",dot:"#7aa7ff",t:"Brain-reactive VRChat avatar",s:"Band powers over OSC",kick:"Frontal EEG, band powers",head:"YOUR BRAIN STATE",
  d:"PiEEG Server turns the signal into five 0–1 values, delta to gamma, and sends them to VRChat over OSC on UDP port 9000. Drive a glow, colours or animations on the avatar you already have.",
  w:["VRChat OSC Bridge","OSC Brain Regions","Any avatar parameter"]},
 {k:"webxr",dot:"#7aa7ff",t:"Neural-adaptive WebXR",s:"Right in the Quest browser",kick:"Focus and relaxation index",head:"YOUR FOCUS",
  d:"Scenes react to your state with no app to install. Focus to climb in Neural Flight, calm down and the aurora calms with you, or walk around a life-size brain in MindMap.",
  w:["Neural Flight","Northern Lights","MindMap"]},
 {k:"ctl",dot:"#e8a33a",t:"Hands-free VR controls",s:"Winks and jaw as buttons",kick:"EOG blinks + facial EMG",head:"YOUR GESTURE",
  d:"Deliberate winks and a jaw clench are big, clean signals. Map them to select, back and trigger for accessibility, or to keep your hands free.",
  w:["Unity","WebXR","Python SDK"]},
 {k:"move",dot:"#3ee08f",t:"EEG while you move",s:"BodyPress, sport and play",kick:"Frontal EEG + smartwatch, one timeline",head:"YOU IN MOTION",
  d:"BodyPress measures concentration live during sport games and training, and keeps recording on Android with your smartwatch data synced on one timeline.",
  w:["BodyPress Coach","Smartwatch HR","LSL / CSV export"]}
];
const ORDER = Object.keys(EX);
const CTL = {"Wink left":"SELECT","Wink right":"BACK","Jaw open":"TRIGGER"};

/* open on Smile, fully lit, so the demo is alive from the first second */
let cur=0, ex="Smile", w=EX.Smile.slice(), tw=w.slice(), av=AV.Smile.slice(), reg={...RX.Smile}, t=0;
let bands=[.3,.4,.5,.4,.2], focus=.5, hr=92, log=[], auto=false, autoTimer=null, fired=null;
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const lerp=(a,b,k)=>a+(b-a)*k, rn=()=>Math.random()*2-1;

/* ---------- static markup ---------- */
$("ulist").innerHTML = UC.map((u,i)=>`<button role="tab" id="u-${u.k}" aria-selected="${i==0}" aria-controls="upanel"><b><i style="background:${u.dot}"></i>${u.t}</b><small>${u.s}</small></button>`).join("");

function setExpr(e,fromUser){
  ex=e; tw=EX[e].slice();
  document.querySelectorAll("[data-ex]").forEach(b=>b.setAttribute("aria-pressed",b.dataset.ex==e));
  const n=$("exname"), d=$("exdesc"); if(n){n.textContent=e; n.classList.remove("pop"); void n.offsetWidth; n.classList.add("pop")} if(d)d.textContent=DESC[e];
  const badge=$("facebadge"); if(badge) badge.textContent = UC[cur].k=="face" ? e : badge.textContent;
  if(fromUser) stopAuto();
}
function stopAuto(){ auto=false; clearInterval(autoTimer); const b=$("autobtn"); if(b){b.setAttribute("aria-pressed","false"); b.textContent="▶ Auto demo"} }
function startAuto(){
  auto=true; clearInterval(autoTimer);
  const b=$("autobtn"); if(b){b.setAttribute("aria-pressed","true"); b.textContent="❚❚ Pause demo"}
  autoTimer=setInterval(()=>{ if(UC[cur].k!="face") return; setExpr(ORDER[(ORDER.indexOf(ex)+1)%ORDER.length]) },2200);
}

function panel(){
  const u=UC[cur];
  $("facehead").textContent=u.head;
  let h=`<div class="kick" style="--dot:${u.dot}">${u.kick}</div><h3>${u.t}</h3><p class="udesc">${u.d}</p>`;
  if(u.k=="face"){
    h+=`<div class="chips exchips">${ORDER.map(e=>`<button aria-pressed="${e==ex}" data-ex="${e}">${e}</button>`).join("")}</div>
    <div class="exrow">
      <div class="avatar" id="avatar"></div>
      <div class="exinfo"><span class="mute">Recognised</span><strong id="exname" class="exname">${ex}</strong><span id="exdesc" class="exdesc">${DESC[ex]}</span>
      <button class="autobtn" id="autobtn" aria-pressed="${auto}">${auto?"❚❚ Pause demo":"▶ Auto demo"}</button></div>
    </div>
    <canvas class="sig tall" id="cv" aria-label="Simulated signals for all 8 channels"></canvas>
    <div class="meters" id="meters">${Array.from({length:CH},(_,i)=>`<div><i></i><span>${i+1}</span></div>`).join("")}</div>`;
  } else if(u.k=="vrc"){
    h+=`<div class="bars" id="bars"></div><p class="mute">OSC address: <code>/avatar/parameters/Alpha</code> · float 0–1 · UDP 9000</p>`;
  } else if(u.k=="webxr"){
    h+=`<canvas class="sig" id="cv"></canvas><div class="bars" id="bars"></div>`;
  } else if(u.k=="move"){
    h+=`<canvas class="sig" id="cv"></canvas><div class="bars" id="bars"></div>`;
  } else {
    h+=`<div class="chips">${Object.keys(CTL).map(e=>`<button data-ctl="${e}">${e}</button>`).join("")}</div>
    <div class="actions">${Object.entries(CTL).map(([g,a])=>`<div id="act-${a}"><b>${a}</b><small>${g}</small></div>`).join("")}</div>
    <canvas class="sig" id="cv"></canvas><div class="log" id="log"></div>`;
  }
  h+=`<div class="tags"><span class="tlabel">Use it with</span>${u.w.map(x=>`<span>${x}</span>`).join("")}</div>`;
  $("upanel").innerHTML=h;
  if($("log")) $("log").innerHTML=log.join("<br>")||"Press a gesture…";
  $("facebadge").textContent = u.k=="face" ? ex : u.k=="ctl" ? "Ready" : u.k=="vrc" ? "Streaming OSC" : "Live";
}

/* ---------- face overlay ---------- */
function drawFace(){
  const u=UC[cur].k, R=RX[u=="face"||u=="ctl"?ex:"Neutral"];
  for(const k in REG){ reg[k]=lerp(reg[k]||0, R[k]||0, .15); }
  let g="";
  for(const k in REG){ const [cx,cy,rx,ry]=REG[k], v=reg[k]; if(v<.02) continue;
    g+=`<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="url(#mg)" opacity="${(v*.95).toFixed(2)}"/>`; }
  g+=POS.map((p,i)=>{
    const a=w[i], pulse = reduce?0:Math.sin(t*.25+i)*.5+.5, on=a>.45;
    const ring = on ? `<circle cx="${p[0]}" cy="${p[1]}" r="${(12+a*10+pulse*6*a).toFixed(1)}" fill="none" stroke="#3ee08f" stroke-width="2" opacity="${(.9-pulse*.6).toFixed(2)}"/>` : "";
    return `<circle cx="${p[0]}" cy="${p[1]}" r="${(9+a*12).toFixed(1)}" fill="#3ee08f" opacity="${(.08+a*.55).toFixed(2)}"/>${ring}
    <circle cx="${p[0]}" cy="${p[1]}" r="8" fill="${on?"#3ee08f":"#1b1b1b"}" stroke="${on?"#eafff4":"#e8a33a"}" stroke-width="2.5"/>
    <text class="electrode-label" x="${p[0]+(i<4?-17:17)}" y="${p[1]+4}" font-size="12" fill="#fff" text-anchor="middle">${i+1}</text>
    ${on?`<text class="electrode-label" x="${p[0]}" y="${p[1]+(i==3||i==4?-15:24)}" font-size="10" fill="#bfffe0" text-anchor="middle">${Math.round(a*100)}%</text>`:""}`;
  }).join("");
  g+=`<rect x="138" y="85" width="10" height="10" transform="rotate(45 143 90)" fill="#fff"/><rect x="154" y="85" width="10" height="10" transform="rotate(45 159 90)" fill="#fff"/><text class="electrode-label" x="150" y="74" font-size="10" fill="#eef3f5" text-anchor="middle">REF  BIAS</text>`;
  $("els").innerHTML=g;
}

/* ---------- morphing avatar ---------- */
function drawAvatar(){
  const el=$("avatar"); if(!el) return;
  const T=AV[ex]; for(let i=0;i<6;i++) av[i]=lerp(av[i],T[i],.18);
  const [sm,br,fu,jw,wl,wr]=av, by=36-br*8+fu*3, tilt=fu*5;
  const eye=(cx,c)=>c>.6?`<path d="M${cx-7} 48q7 ${3+sm*2} 14 0" stroke="#eef3f5" stroke-width="3.2" fill="none" stroke-linecap="round"/>`
    :`<ellipse cx="${cx}" cy="48" rx="6" ry="${(5.5*(1-c)).toFixed(2)}" fill="#eef3f5"/><circle cx="${cx}" cy="48" r="${(2.6*(1-c)).toFixed(2)}" fill="#0b0f12"/>`;
  const my=70, mw=16+sm*6+jw*2, curve=sm*12-fu*3, open=jw*16;
  const mouth = open>2
    ? `<path d="M${50-mw} ${my}q${mw} ${(curve+open*1.4).toFixed(1)} ${mw*2} 0q-${mw} ${(open*.25).toFixed(1)} -${mw*2} 0z" fill="#2a0f16" stroke="#eef3f5" stroke-width="3" stroke-linejoin="round"/>`
    : `<path d="M${50-mw} ${my}q${mw} ${curve.toFixed(1)} ${mw*2} 0" stroke="#eef3f5" stroke-width="3.2" fill="none" stroke-linecap="round"/>`;
  const blush = sm>.3 ? `<ellipse cx="26" cy="62" rx="7" ry="4" fill="#ff6b8a" opacity="${(sm*.5).toFixed(2)}"/><ellipse cx="74" cy="62" rx="7" ry="4" fill="#ff6b8a" opacity="${(sm*.5).toFixed(2)}"/>` : "";
  el.innerHTML=`<svg viewBox="0 0 100 100" aria-hidden="true"><ellipse cx="50" cy="${53+jw*2}" rx="42" ry="${45+jw*3}" fill="#1f2a31" stroke="#3ee08f" stroke-opacity="${(.25+Math.max(...w)*.6).toFixed(2)}" stroke-width="2.5"/>
  ${blush}<path d="M24 ${by+tilt}q9 -6 18 ${-tilt}M58 ${by}q9 -6 18 ${tilt}" stroke="#eef3f5" stroke-width="3.4" fill="none" stroke-linecap="round"/>
  ${eye(35,wl)}${eye(65,wr)}${mouth}</svg>`;
}

/* ---------- interaction ---------- */
$("ulist").addEventListener("click",e=>{const b=e.target.closest("button"); if(!b) return;
  cur=[...b.parentNode.children].indexOf(b);
  [...b.parentNode.children].forEach((x,i)=>x.setAttribute("aria-selected",i==cur));
  ex=UC[cur].k=="face"?"Smile":"Neutral"; tw=EX[ex].slice(); panel(); b.scrollIntoView({block:"nearest",inline:"nearest"});
});
$("ulist").addEventListener("keydown",e=>{
  if(!["ArrowDown","ArrowRight","ArrowUp","ArrowLeft"].includes(e.key)) return; e.preventDefault();
  const n=(cur+(e.key=="ArrowDown"||e.key=="ArrowRight"?1:UC.length-1))%UC.length;
  $("ulist").children[n].click(); $("ulist").children[n].focus();
});
$("upanel").addEventListener("click",e=>{const b=e.target.closest("button"); if(!b) return;
  if(b.dataset.ex) setExpr(b.dataset.ex,true);
  if(b.id=="autobtn") auto?stopAuto():startAuto();
  if(b.dataset.ctl){
    const g=b.dataset.ctl, a=CTL[g]; ex=g; tw=EX[g].slice(); fired=a;
    setTimeout(()=>{ex="Neutral"; tw=EX.Neutral.slice(); fired=null},900);
    log.unshift(`${new Date().toLocaleTimeString()}  ${g.toLowerCase()} → ${a}`); log=log.slice(0,5);
    $("log").innerHTML=log.join("<br>"); $("facebadge").textContent=`${g} → ${a}`;
  }
});
/* pause the auto demo when the section is off screen */
new IntersectionObserver(es=>es.forEach(en=>{ if(!en.isIntersecting) clearInterval(autoTimer); else if(auto && !reduce) startAuto(); }),{threshold:.2}).observe($("use"));

/* ---------- animation loop ---------- */
function frame(){
  t++;
  for(let i=0;i<CH;i++) w[i]=lerp(w[i],tw[i],.14);
  focus=Math.max(.05,Math.min(.95,focus+rn()*.03+(.55-focus)*.01));
  bands=bands.map((b,i)=>Math.max(.05,Math.min(.95,b+rn()*.04+([.3,.35,.55,.45,.2][i]-b)*.05)));
  hr=Math.max(70,Math.min(165,hr+rn()*1.2+(118-hr)*.01));
  drawFace(); drawAvatar();
  const u=UC[cur].k, cv=$("cv");
  if(cv){
    const W=cv.clientWidth,H=cv.clientHeight,d=devicePixelRatio||1;
    if(cv.width!=W*d){cv.width=W*d;cv.height=H*d}
    const g=cv.getContext("2d"); g.setTransform(d,0,0,d,0,0); g.clearRect(0,0,W,H); g.font="12px Inter,sans-serif";
    const emg=u=="face"||u=="ctl", chs=u=="face"?[0,1,2,3,4,5,6,7]:u=="ctl"?[0,2,5,7]:[2,5];
    chs.forEach((c,k)=>{
      const y0=(k+.5)*H/chs.length, A=H/chs.length*.46, act=emg?w[c]:.5, on=emg&&act>.45;
      g.fillStyle=on?"#3ee08f":"#7d8b95"; g.fillText("Ch"+(c+1),8,y0+4);
      g.strokeStyle=emg?(on?"#ffb547":"rgba(232,163,58,.38)"):"#3ee08f"; g.lineWidth=on?2:1.1; g.beginPath();
      for(let x=46;x<W-8;x+=2){ const ph=(x+t*4)*.11; let v;
        if(emg){ const a=.08+act*.92; v=(Math.sin(ph*(1.7+c*.13))*.3+Math.sin(ph*5.3+c)*.35+rn()*.4)*a }
        else v=Math.sin(ph*.5*(k+1))*.45*(1-focus)+Math.sin(ph*1.8)*.3*focus+rn()*.15;
        x==46?g.moveTo(x,y0+v*A):g.lineTo(x,y0+v*A) }
      g.stroke();
    });
  }
  const m=$("meters"); if(m) [...m.children].forEach((el,i)=>{ const v=Math.min(1,w[i]*(.9+Math.random()*.15)); el.firstChild.style.height=(6+v*94)+"%"; el.classList.toggle("on",w[i]>.45) });
  if(u=="ctl") for(const a of Object.values(CTL)){ const el=$("act-"+a); if(el) el.classList.toggle("fire",fired==a) }
  const bs=$("bars");
  if(bs) bs.innerHTML = u=="vrc"
    ? ["Delta","Theta","Alpha","Beta","Gamma"].map((n,i)=>`<div><span>${n}</span><i style="width:${(bands[i]*100).toFixed(1)}%"></i><em>${bands[i].toFixed(2)}</em></div>`).join("")
    : u=="move"
    ? `<div><span>Focus</span><i style="width:${focus*100}%"></i><em>${Math.round(focus*100)}%</em></div><div><span>Heart</span><i style="width:${(hr-60)/1.2}%;background:#ff6b8a"></i><em>${Math.round(hr)}</em></div>`
    : `<div><span>Focus</span><i style="width:${focus*100}%"></i><em>${Math.round(focus*100)}%</em></div><div><span>Relax</span><i style="width:${(1-focus)*100}%;background:#7aa7ff"></i><em>${Math.round((1-focus)*100)}%</em></div>`;
  setTimeout(()=>requestAnimationFrame(frame),45);
}
panel(); frame();
}
