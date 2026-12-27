const $ = (s)=>document.querySelector(s);
const $$ = (s)=>[...document.querySelectorAll(s)];
const modules = {
 hardware:{title:"BUILD YOUR FIRST COMPUTER",eyebrow:"MISSION 01 / HARDWARE SPECIALIST",xp:300,type:"build"},
 devices:{title:"IDENTIFY THE DEVICES",eyebrow:"MISSION 02 / DEVICE EXPERT",xp:150,questions:[
  ["Peranti manakah digunakan untuk memasukkan teks ke dalam komputer?",["Monitor","Keyboard","Speaker","Projector"],1,"Keyboard ialah peranti input yang membolehkan pengguna menaip data."],
  ["Antara berikut, yang manakah peranti output?",["Mouse","Scanner","Monitor","Microphone"],2,"Monitor memaparkan maklumat daripada komputer kepada pengguna."],
  ["Apakah fungsi scanner?",["Mencetak dokumen","Mengimbas dokumen atau imej","Mengeluarkan bunyi","Menyimpan tenaga"],1,"Scanner menukar dokumen fizikal kepada bentuk digital."],
  ["Speaker dikategorikan sebagai peranti...",["Input","Output","Storage","Processing"],1,"Speaker menghasilkan output audio daripada komputer."]
 ]},
 software:{title:"SOFTWARE EXPLORER",eyebrow:"MISSION 03 / SOFTWARE EXPLORER",xp:150,questions:[
  ["Yang manakah contoh sistem operasi?",["Microsoft Word","Windows 11","Adobe Photoshop","Google Chrome"],1,"Windows ialah sistem operasi yang mengurus perkakasan dan perisian komputer."],
  ["Apakah kategori Microsoft Word?",["System software","Application software","Firmware","Driver sahaja"],1,"Microsoft Word ialah aplikasi untuk pemprosesan dokumen."],
  ["Apakah fungsi utility software?",["Mengurus dan menyelenggara sistem","Menghasilkan bekalan elektrik","Memaparkan imej sahaja","Menggantikan CPU"],0,"Utility software membantu melindungi, mengoptimumkan dan menyelenggara sistem."],
  ["Perisian manakah digunakan untuk melayari web?",["Calculator","Web browser","File compressor","Paint sahaja"],1,"Web browser membolehkan pengguna mengakses laman web."]
 ]},
 storage:{title:"STORAGE MASTER",eyebrow:"MISSION 04 / DATA STORAGE",xp:150,questions:[
  ["RAM menyimpan data secara...",["Kekal tanpa kuasa","Sementara semasa komputer beroperasi","Dalam bentuk cetakan","Di internet sahaja"],1,"RAM ialah memori sementara (volatile); kandungannya hilang apabila kuasa terputus."],
  ["Antara berikut, yang manakah storan sekunder?",["Register","Cache","SSD","RAM"],2,"SSD ialah peranti storan sekunder yang menyimpan data secara kekal."],
  ["Apakah kelebihan utama SSD berbanding HDD biasa?",["Tiada kapasiti","Tiada komponen elektronik","Kelajuan capaian data lebih pantas","Perlu pita magnetik"],2,"SSD menggunakan memori flash dan lazimnya lebih pantas daripada HDD mekanikal."],
  ["Unit manakah lebih besar?",["KB","MB","GB","Byte"],2,"Secara umum, GB lebih besar daripada MB, KB dan Byte."]
 ]},
 maintenance:{title:"PC DOCTOR: TROUBLESHOOTING",eyebrow:"MISSION 05 / COMPUTER TECHNICIAN",xp:200,questions:[
  ["Komputer langsung tidak dapat dihidupkan. Apakah perkara asas yang perlu diperiksa dahulu?",["Tukar wallpaper","Periksa kabel kuasa dan suis","Padam semua fail","Tukar monitor dahulu"],1,"Mulakan dengan pemeriksaan bekalan kuasa, kabel dan suis sebelum tindakan lain."],
  ["Komputer menjadi terlalu panas. Apakah tindakan yang sesuai?",["Tutup semua ventilasi","Bersihkan habuk pada kipas dan ventilasi","Letakkan komputer di bawah kain","Tambah aplikasi"],1,"Habuk boleh menghalang aliran udara. Pastikan sistem penyejukan berfungsi."],
  ["Apakah amalan keselamatan sebelum membuka casing PC?",["Biarkan kuasa hidup","Cabut bekalan kuasa dan kurangkan risiko statik","Sentuh pin komponen dengan basah","Tarik kabel secara kasar"],1,"Matikan dan cabut kuasa serta gunakan langkah perlindungan ESD yang sesuai."],
  ["Komputer perlahan selepas banyak aplikasi dibuka. Apakah tindakan awal yang munasabah?",["Buka lebih banyak aplikasi","Semak aplikasi berjalan dan penggunaan sumber","Cabut CPU","Padam sistem operasi"],1,"Semak Task Manager atau alat pemantauan sistem untuk mengenal pasti penggunaan sumber."]
 ]}
};
let state=loadState(), current=null, qIndex=0, score=0, selected=null, placed={}, seconds=0, clock=null, finished=false;
function loadState(){
 try{const saved=JSON.parse(localStorage.getItem("ceGameProgress"));if(saved&&Array.isArray(saved.done))return {xp:Number(saved.xp)||0,done:[...new Set(saved.done.filter(k=>modules[k]))],achievements:[...new Set((Array.isArray(saved.achievements)?saved.achievements:[]).filter(k=>modules[k]))]};}
 catch(e){}
 return {xp:0,done:[],achievements:[]};
}
function saveState(){localStorage.setItem("ceGameProgress",JSON.stringify(state));updateProgress()}
function rank(){return state.xp>=800?"COMPUTER EXPERT":state.xp>=450?"TECHNICIAN":state.xp>=200?"SPECIALIST":"CADET"}
const achievementInfo={
 hardware:{icon:"🧩",name:"HARDWARE BUILDER",desc:"Pasang CPU, RAM, GPU dan SSD pada kedudukan yang betul."},
 devices:{icon:"⌨️",name:"DEVICE IDENTIFIER",desc:"Kenal pasti peranti input dan output."},
 software:{icon:"💿",name:"SOFTWARE EXPLORER",desc:"Bezakan sistem operasi, aplikasi dan utility software."},
 storage:{icon:"💾",name:"STORAGE SPECIALIST",desc:"Buktikan pengetahuan tentang RAM, SSD dan storan data."},
 maintenance:{icon:"🛠️",name:"PC TECHNICIAN",desc:"Selesaikan cabaran troubleshooting dan keselamatan PC."}
};
function renderAchievements(){
 const grid=$("#achievementGrid");if(!grid)return;
 grid.innerHTML=Object.keys(achievementInfo).map(key=>{const a=achievementInfo[key],unlocked=(state.achievements||[]).includes(key);return `<article class="achievement-card ${unlocked?"unlocked":"locked"}"><div class="achievement-icon">${unlocked?a.icon:"🔒"}</div><div class="achievement-copy"><span>${unlocked?"ACHIEVEMENT UNLOCKED":"NOT YET UNLOCKED"}</span><h3>${a.name}</h3><p>${a.desc}</p></div><b class="achievement-mark">${unlocked?"✓":"LOCKED"}</b></article>`}).join("");
 const allDone=Object.keys(modules).every(k=>(state.achievements||[]).includes(k));
 $("#achievementCount").textContent=`${(state.achievements||[]).length} / 5 UNLOCKED`;
 $("#masterAchievement").classList.toggle("unlocked",allDone);$("#masterAchievement").classList.toggle("locked",!allDone);
 $("#masterStatus").textContent=allDone?"ACHIEVED ✓":"LOCKED";
}
function updateProgress(){
 const done=state.done.length, pct=Math.round(done/5*100);
 $("#heroXp").textContent=state.xp;$("#heroDone").textContent=`${done}/5`;$("#heroRank").textContent=rank();
 $("#progressFill").style.width=pct+"%";$("#progressText").textContent=pct+"% COMPLETED";$("#progressXp").textContent=state.xp+" XP EARNED";$("#rankText").textContent=rank();
 Object.keys(modules).forEach(k=>{const el=$("#status-"+k);if(el){el.textContent=state.done.includes(k)?"COMPLETED ✓":"AVAILABLE";el.classList.toggle("done",state.done.includes(k));}});
 renderAchievements();
}
function resetProgress(){
 if(!confirm("Reset semua progress? XP, rekod misi dan achievement akan dipadam pada browser ini."))return;
 state={xp:0,done:[],achievements:[]};localStorage.removeItem("ceGameProgress");updateProgress();toast("Progress telah direset. Anda boleh mula semula!");
}
$("#resetProgressBtn")?.addEventListener("click",resetProgress);
function toast(msg){const t=$("#toast");t.textContent=msg;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2200)}
function openGame(key){
 current=key;qIndex=0;score=0;selected=null;placed={};seconds=0;finished=false;$("#actionBtn").onclick=checkAnswer;
 $("#modal").classList.remove("hidden");$("#modalEyebrow").textContent=modules[key].eyebrow;$("#modalTitle").textContent=modules[key].title;$("#gameXp").textContent="0";$("#actionBtn").textContent=key==="hardware"?"CHECK BUILD →":"CHECK ANSWER →";$("#gameHint").textContent="Selesaikan cabaran untuk memperoleh XP.";
 clearInterval(clock);clock=setInterval(()=>{seconds++;$("#timer").textContent=String(Math.floor(seconds/60)).padStart(2,"0")+":"+String(seconds%60).padStart(2,"0")},1000);
 renderChallenge();
}
function closeGame(){clearInterval(clock);$("#modal").classList.add("hidden")}
function renderChallenge(){
 const m=modules[current];$("#gameStep").textContent=current==="hardware"?"BUILD CHALLENGE":"QUESTION "+(qIndex+1)+" OF "+m.questions.length;
 $("#gameXp").textContent=score;
 if(current==="hardware"){renderBuild();return}
 const q=m.questions[qIndex];selected=null;
 $("#gameContent").innerHTML=`<p class="challenge-intro">Baca soalan dengan teliti dan pilih satu jawapan yang paling tepat.</p><div class="eyebrow">KNOWLEDGE CHECK / ${String(qIndex+1).padStart(2,"0")}</div><div class="quiz-question">${q[0]}</div><div class="answer-list">${q[1].map((a,i)=>`<button class="answer-option" data-answer="${i}">${String.fromCharCode(65+i)}. &nbsp; ${a}</button>`).join("")}</div><div class="explanation" id="explanation"></div>`;
 $$(".answer-option").forEach(b=>b.addEventListener("click",()=>{$$(".answer-option").forEach(x=>x.classList.remove("chosen"));b.classList.add("chosen");selected=Number(b.dataset.answer)}));
 $("#actionBtn").textContent=qIndex===m.questions.length-1?"FINISH MISSION →":"CHECK ANSWER →";$("#actionBtn").onclick=checkAnswer;
}
// Real component photographs hosted on Wikimedia Commons (direct file URLs).
const parts=[
 ["CPU","Processor","cpu","https://upload.wikimedia.org/wikipedia/commons/7/7a/Processor.JPG"],
 ["RAM","Memory","ram","https://upload.wikimedia.org/wikipedia/commons/6/6c/RAM_Module_%28SDRAM-DDR4%29.jpg"],
 ["GPU","Graphics card + cooling fan","gpu","https://upload.wikimedia.org/wikipedia/commons/1/13/EVGA_GeForce_GTX_1050_Superclocked%2C_front.jpg"],
 ["SSD","Storage drive","ssd","https://upload.wikimedia.org/wikipedia/commons/5/51/Assortment_solid-state_computer-storage_mediums.jpg"]
];
function renderBuild(){
 $("#gameContent").innerHTML=`<p class="challenge-intro">Seret foto komponen sebenar dari Component Tray ke slot yang sepadan pada motherboard. Pada telefon, sentuh komponen kemudian sentuh slot sasaran.</p><div class="build-layout"><div class="component-tray"><div class="panel-label">▦ COMPONENT TRAY / DRAG COMPONENTS</div><div class="parts">${parts.map(p=>`<div class="part photo-part" draggable="true" data-part="${p[2]}"><img src="${p[3]}" alt="Foto ${p[1]}" loading="lazy"><div class="part-caption"><strong>${p[0]}</strong><small>${p[1]}</small></div></div>`).join("")}</div><div class="feedback" id="buildFeedback">4 components remaining.</div><p class="component-note"><b>Nota GPU:</b> Kad grafik biasanya mempunyai kipas atau sistem penyejukan terbina. Kipas menyejukkan GPU ketika beroperasi.</p></div><div class="board-area"><div class="panel-label">▧ MOTHERBOARD / INSTALLATION AREA</div><div class="board board-photo"><img class="motherboard-photo" src="https://upload.wikimedia.org/wikipedia/commons/c/c2/Placa_base_ordenador.jpg" alt="Pandangan atas motherboard Gigabyte GA-8I945GMF; soket CPU, slot RAM dan slot pengembangan kelihatan jelas" loading="lazy"><div class="board-title">MAINBOARD // TOP VIEW</div>${parts.map(p=>`<div class="slot ${p[2]}" data-slot="${p[2]}"><span>${p[0]}<b>${p[2]==="ssd"?"SATA PORT":"DROP HERE"}</b></span></div>`).join("")}</div><p class="photo-credit">Foto: Zugaitz / Wikimedia Commons, CC BY-SA 4.0. SSD dipasang melalui sambungan SATA pada papan ini.</p></div></div>`;
 $$(".part").forEach(el=>{
  el.addEventListener("dragstart",e=>e.dataTransfer.setData("text/plain",el.dataset.part));
  el.addEventListener("click",()=>{$$(".part").forEach(x=>x.classList.remove("selected"));el.classList.add("selected");selected=el.dataset.part;$("#buildFeedback").textContent=`${el.dataset.part.toUpperCase()} selected — choose its matching slot.`});
 });
 $$(".slot").forEach(el=>{
  el.addEventListener("dragover",e=>e.preventDefault());
  el.addEventListener("drop",e=>{e.preventDefault();placePart(e.dataTransfer.getData("text/plain"),el.dataset.slot)});
  el.addEventListener("click",()=>{if(selected)placePart(selected,el.dataset.slot)});
 });
}
function placePart(part,slot){
 if(!part)return;
 if(part===slot){AudioEngine.play("correct");placed[part]=true;const target=document.querySelector(`[data-slot="${slot}"]`);target.classList.add("placed");target.innerHTML=`<span>✓ ${part.toUpperCase()}<b>INSTALLED</b></span>`;const source=document.querySelector(`[data-part="${part}"]`);source.classList.add("selected");source.style.opacity=".35";source.draggable=false;source.style.pointerEvents="none";score+=25;$("#gameXp").textContent=score;$("#buildFeedback").textContent=`Correct! ${part.toUpperCase()} installed successfully.`;$("#buildFeedback").className="feedback good";if(Object.keys(placed).length===4)$("#buildFeedback").textContent="All components installed. Excellent work!";}
 else{AudioEngine.play("wrong");$("#buildFeedback").textContent="Not quite. Check the component and slot labels, then try again." ;$("#buildFeedback").className="feedback bad"}
}
function checkAnswer(){
 if(current==="hardware"){if(Object.keys(placed).length<4){toast("Pasang semua 4 komponen dahulu.");return}finishMission();return}
 if(selected===null){toast("Pilih satu jawapan dahulu.");return}
 const q=modules[current].questions[qIndex],correct=selected===q[2];
 $$(".answer-option").forEach((b,i)=>{b.disabled=true;if(i===q[2])b.classList.add("correct");else if(i===selected&&!correct)b.classList.add("wrong")});
 if(correct){score+=25;AudioEngine.play("correct")}else{AudioEngine.play("wrong")}
 $("#gameXp").textContent=score;$("#explanation").textContent=(correct?"BETUL! ":"BELUM TEPAT. ")+q[3];
 $("#actionBtn").textContent=qIndex===modules[current].questions.length-1?"VIEW RESULTS →":"NEXT QUESTION →";
 $("#actionBtn").onclick=nextQuestion;
}
function nextQuestion(){if(qIndex<modules[current].questions.length-1){qIndex++;renderChallenge();$("#actionBtn").onclick=checkAnswer}else finishMission()}
function finishMission(){
 clearInterval(clock);AudioEngine.play("complete");finished=true;const max=current==="hardware"?100:modules[current].questions.length*25;const earned=Math.round((score/max)*modules[current].xp);const already=state.done.includes(current);
 if(!already){state.xp+=earned;state.done.push(current);}
 const badgeUnlocked=score===max;
 if(badgeUnlocked&&!state.achievements.includes(current))state.achievements.push(current);
 saveState();
 const allBadges=Object.keys(modules).every(k=>state.achievements.includes(k));
 $("#gameStep").textContent="MISSION COMPLETE";$("#gameContent").innerHTML=`<div class="result"><div class="result-icon">${badgeUnlocked?"✦":"↻"}</div><div class="eyebrow">TRAINING REPORT / ${modules[current].eyebrow.split("/")[0]}</div><h2>${score>=max*.75?"EXCELLENT WORK!":"MISSION COMPLETED"}</h2><p>${badgeUnlocked?"Perfect! Semua jawapan betul. Achievement misi ini telah dibuka.":"Misi selesai. Untuk membuka achievement, ulang misi dan jawab semua soalan dengan betul."}</p><div class="result-score">${score} / ${max}</div><p>XP earned: <b style="color:#55d9df">${already?0:earned} XP</b> &nbsp; • &nbsp; Masa: ${$("#timer").textContent}</p><p>${already?"Rekod misi anda telah disimpan.":"Progress anda disimpan pada peranti ini."}</p>${badgeUnlocked?`<div class="unlocked-result">🏅 ACHIEVEMENT UNLOCKED: ${achievementInfo[current].name}</div>`:""}${allBadges?`<div class="unlocked-result master-result">🏆 ALL ACHIEVEMENTS UNLOCKED — COMPUTER EXPLORER MASTER!</div>`:""}</div>`;
 $("#gameHint").textContent="Tahniah! Anda telah menamatkan misi.";$("#actionBtn").textContent="BACK TO DASHBOARD";$("#actionBtn").onclick=closeGame;
}
$("#actionBtn").onclick=checkAnswer;
$("#closeModal").addEventListener("click",closeGame);
$("#modal").addEventListener("click",e=>{if(e.target.id==="modal")closeGame()});
$$("[data-launch]").forEach(b=>b.addEventListener("click",()=>openGame(b.dataset.launch)));
$("#continueBtn").addEventListener("click",()=>{const next=Object.keys(modules).find(k=>!state.done.includes(k))||"hardware";openGame(next)});
$("#howBtn").addEventListener("click",()=>{alert("CARA BERMAIN\\n\\n1. Pilih salah satu Training Module.\\n2. Baca arahan dan selesaikan cabaran.\\n3. Dapatkan XP dengan jawapan yang betul.\\n4. Progress disimpan pada browser/peranti ini.\\n\\nNota: Progress demo disimpan menggunakan local storage.");});

// Audio engine: energetic, upbeat electronic game loop generated locally with Web Audio API.
const AudioEngine=(()=>{
 let ctx=null,master=null,bgmGain=null,sfxGain=null,musicTimer=null,enabled=false,step=0;
 const bpm=124, tickMs=60000/bpm/4;
 const lead=[659.25,783.99,987.77,783.99,587.33,698.46,880,698.46,
             659.25,783.99,1046.5,987.77,783.99,698.46,587.33,523.25];
 const bass=[110,110,146.83,146.83,98,98,130.81,130.81];
 function init(){
  if(ctx)return;
  const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
  ctx=new AC();master=ctx.createGain();bgmGain=ctx.createGain();sfxGain=ctx.createGain();
  bgmGain.connect(master);sfxGain.connect(master);master.connect(ctx.destination);
  master.gain.value=.92;
 }
 function envelope(freq,duration,volume,wave="sine",destination=sfxGain,when=0){
  if(!ctx||!enabled)return;
  const t=ctx.currentTime+when,o=ctx.createOscillator(),g=ctx.createGain();
  o.type=wave;o.frequency.setValueAtTime(freq,t);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(.001,volume),t+.012);
  g.gain.exponentialRampToValueAtTime(.0001,t+duration);
  o.connect(g);g.connect(destination);o.start(t);o.stop(t+duration+.03);
 }
 function noise(volume,duration,when=0,filterFreq=7000){
  if(!ctx||!enabled)return;
  const length=Math.max(1,Math.floor(ctx.sampleRate*duration)),buffer=ctx.createBuffer(1,length,ctx.sampleRate),data=buffer.getChannelData(0);
  for(let i=0;i<length;i++)data[i]=(Math.random()*2-1)*(1-i/length);
  const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain(),t=ctx.currentTime+when;
  src.buffer=buffer;filter.type="highpass";filter.frequency.value=filterFreq;
  gain.gain.setValueAtTime(volume,t);gain.gain.exponentialRampToValueAtTime(.0001,t+duration);
  src.connect(filter);filter.connect(gain);gain.connect(bgmGain);src.start(t);src.stop(t+duration);
 }
 function musicStep(){
  if(!enabled||!ctx)return;
  const n=step%16,bar=Math.floor(step/16)%4,t=ctx.currentTime;
  // Four-on-the-floor kick and crisp offbeat percussion.
  if(n%4===0){
   const o=ctx.createOscillator(),g=ctx.createGain();o.type="sine";
   o.frequency.setValueAtTime(125,t);o.frequency.exponentialRampToValueAtTime(43,t+.13);
   g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.34,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+.19);
   o.connect(g);g.connect(bgmGain);o.start(t);o.stop(t+.2);
  }
  if(n===4||n===12)noise(.10,.11,0,1800);
  if(n%2===0)noise(.035,.045,0,8500);
  // Pulsing bass on each beat.
  if(n%4===0)envelope(bass[(n/2+bar*2)%bass.length],.22,.19,"sawtooth",bgmGain);
  // Bright, catchy arpeggio.
  if(n%2===0)envelope(lead[(n/2+bar*2)%lead.length],.16,.075,"triangle",bgmGain);
  // Soft chord pad at the beginning of each bar.
  if(n===0){
   const chords=[[261.63,329.63,392],[220,261.63,329.63],[174.61,220,261.63],[196,246.94,293.66]];
   chords[bar].forEach((f,i)=>envelope(f,.72,.035,"sawtooth",bgmGain,i*.012));
  }
  step++;
 }
 function startMusic(){if(musicTimer)return;musicTimer=setInterval(musicStep,tickMs);}
 function setVolumes(){
  if(!ctx)return;
  bgmGain.gain.value=(Number(document.querySelector("#bgmVolume")?.value||78)/100)*.92;
  sfxGain.gain.value=Number(document.querySelector("#sfxVolume")?.value||70)/100;
 }
 async function toggle(){
  init();if(!ctx)return;enabled=!enabled;
  if(enabled){await ctx.resume();setVolumes();startMusic();play("on");}
  const b=document.querySelector("#audioToggle");b.textContent=enabled?"♫ MUSIC + SFX: ON":"♫ MUSIC + SFX: OFF";
  b.setAttribute("aria-pressed",String(enabled));b.classList.toggle("audio-on",enabled);
 }
 function play(k){
  if(!enabled||!ctx)return;
  if(k==="correct"){envelope(659,.13,.23);envelope(880,.18,.20,"sine",sfxGain,.1);}
  else if(k==="wrong"){envelope(190,.2,.14,"sawtooth");envelope(145,.23,.11,"sawtooth",sfxGain,.1);}
  else if(k==="click")envelope(520,.045,.055,"square");
  else if(k==="complete")[523,659,784,1046].forEach((f,i)=>envelope(f,.28,.17,"sine",sfxGain,i*.13));
  else if(k==="on"){envelope(440,.09,.09);envelope(660,.12,.09,"sine",sfxGain,.1);}
 }
 document.addEventListener("click",e=>{if(e.target.closest("button")&&e.target.id!=="audioToggle")play("click");});
 return {toggle,play,setVolumes};
})();
document.querySelector("#audioToggle")?.addEventListener("click",AudioEngine.toggle);
document.querySelector("#bgmVolume")?.addEventListener("input",AudioEngine.setVolumes);
document.querySelector("#sfxVolume")?.addEventListener("input",AudioEngine.setVolumes);

updateProgress();
