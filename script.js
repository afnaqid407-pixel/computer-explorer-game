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
function loadState(){try{return JSON.parse(localStorage.getItem("ceGameProgress"))||{xp:0,done:[]}}catch(e){return {xp:0,done:[]}}}
function saveState(){localStorage.setItem("ceGameProgress",JSON.stringify(state));updateProgress()}
function rank(){return state.xp>=800?"COMPUTER EXPERT":state.xp>=450?"TECHNICIAN":state.xp>=200?"SPECIALIST":"CADET"}
function updateProgress(){
 const done=state.done.length, pct=Math.round(done/5*100);
 $("#heroXp").textContent=state.xp;$("#heroDone").textContent=`${done}/5`;$("#heroRank").textContent=rank();
 $("#progressFill").style.width=pct+"%";$("#progressText").textContent=pct+"% COMPLETED";$("#progressXp").textContent=state.xp+" XP EARNED";$("#rankText").textContent=rank();
 Object.keys(modules).forEach(k=>{const el=$("#status-"+k);if(el){el.textContent=state.done.includes(k)?"COMPLETED ✓":"AVAILABLE";el.classList.toggle("done",state.done.includes(k));}});
}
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
const parts=[["CPU","Processor","cpu"],["RAM","Memory","ram"],["GPU","Graphics card","gpu"],["SSD","Storage drive","ssd"]];
function renderBuild(){
 $("#gameContent").innerHTML=`<p class="challenge-intro">Seret komponen dari Component Tray ke slot yang sepadan pada motherboard. Pada telefon, sentuh komponen kemudian sentuh slot sasaran.</p><div class="build-layout"><div class="component-tray"><div class="panel-label">▦ COMPONENT TRAY / DRAG COMPONENTS</div><div class="parts">${parts.map(p=>`<div class="part" draggable="true" data-part="${p[2]}"><strong>${p[0]}</strong><small>${p[1]}</small></div>`).join("")}</div><div class="feedback" id="buildFeedback">4 components remaining.</div></div><div class="board-area"><div class="panel-label">▧ MOTHERBOARD / INSTALLATION AREA</div><div class="board"><div class="board-title">MAINBOARD // MB-01</div>${parts.map(p=>`<div class="slot ${p[2]}" data-slot="${p[2]}"><span>${p[0]}<b>DROP HERE</b></span></div>`).join("")}</div></div></div>`;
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
 if(part===slot){placed[part]=true;const target=document.querySelector(`[data-slot="${slot}"]`);target.classList.add("placed");target.innerHTML=`<span>✓ ${part.toUpperCase()}<b>INSTALLED</b></span>`;const source=document.querySelector(`[data-part="${part}"]`);source.classList.add("selected");source.style.opacity=".35";source.draggable=false;source.style.pointerEvents="none";score+=25;$("#gameXp").textContent=score;$("#buildFeedback").textContent=`Correct! ${part.toUpperCase()} installed successfully.`;$("#buildFeedback").className="feedback good";if(Object.keys(placed).length===4)$("#buildFeedback").textContent="All components installed. Excellent work!";}
 else{$("#buildFeedback").textContent="Not quite. Check the component and slot labels, then try again." ;$("#buildFeedback").className="feedback bad"}
}
function checkAnswer(){
 if(current==="hardware"){if(Object.keys(placed).length<4){toast("Pasang semua 4 komponen dahulu.");return}finishMission();return}
 if(selected===null){toast("Pilih satu jawapan dahulu.");return}
 const q=modules[current].questions[qIndex],correct=selected===q[2];
 $$(".answer-option").forEach((b,i)=>{b.disabled=true;if(i===q[2])b.classList.add("correct");else if(i===selected&&!correct)b.classList.add("wrong")});
 if(correct)score+=25;
 $("#gameXp").textContent=score;$("#explanation").textContent=(correct?"BETUL! ":"BELUM TEPAT. ")+q[3];
 $("#actionBtn").textContent=qIndex===modules[current].questions.length-1?"VIEW RESULTS →":"NEXT QUESTION →";
 $("#actionBtn").onclick=nextQuestion;
}
function nextQuestion(){if(qIndex<modules[current].questions.length-1){qIndex++;renderChallenge();$("#actionBtn").onclick=checkAnswer}else finishMission()}
function finishMission(){
 clearInterval(clock);finished=true;const max=current==="hardware"?100:modules[current].questions.length*25;const earned=Math.round((score/max)*modules[current].xp);const already=state.done.includes(current);
 if(!already){state.xp+=earned;state.done.push(current);saveState()}else updateProgress();
 $("#gameStep").textContent="MISSION COMPLETE";$("#gameContent").innerHTML=`<div class="result"><div class="result-icon">✦</div><div class="eyebrow">TRAINING REPORT / ${modules[current].eyebrow.split("/")[0]}</div><h2>${score>=max*.75?"EXCELLENT WORK!":"MISSION COMPLETED"}</h2><p>${score>=max*.75?"Anda menunjukkan penguasaan yang baik. Teruskan ke misi seterusnya.":"Teruskan berlatih untuk meningkatkan penguasaan anda."}</p><div class="result-score">${score} / ${max}</div><p>XP earned: <b style="color:#55d9df">${already?0:earned} XP</b> &nbsp; • &nbsp; Masa: ${$("#timer").textContent}</p><p>${already?"Misi ini telah direkodkan sebelum ini.":"Progress anda disimpan pada peranti ini."}</p></div>`;
 $("#gameHint").textContent="Tahniah! Anda telah menamatkan misi.";$("#actionBtn").textContent="BACK TO DASHBOARD";$("#actionBtn").onclick=closeGame;
}
$("#actionBtn").onclick=checkAnswer;
$("#closeModal").addEventListener("click",closeGame);
$("#modal").addEventListener("click",e=>{if(e.target.id==="modal")closeGame()});
$$("[data-launch]").forEach(b=>b.addEventListener("click",()=>openGame(b.dataset.launch)));
$("#continueBtn").addEventListener("click",()=>{const next=Object.keys(modules).find(k=>!state.done.includes(k))||"hardware";openGame(next)});
$("#howBtn").addEventListener("click",()=>{alert("CARA BERMAIN\\n\\n1. Pilih salah satu Training Module.\\n2. Baca arahan dan selesaikan cabaran.\\n3. Dapatkan XP dengan jawapan yang betul.\\n4. Progress disimpan pada browser/peranti ini.\\n\\nNota: Progress demo disimpan menggunakan local storage.");});
updateProgress();
