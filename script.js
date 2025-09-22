// ====== ระบบผู้เล่น ======
let players = JSON.parse(localStorage.getItem("players")||"{}");
let reviews = JSON.parse(localStorage.getItem("reviews")||"[]");
let history = JSON.parse(localStorage.getItem("history")||"[]");
let isAdmin=false, playerName="", score=0, trialMode=false;
const fruits=["🍎","🍌","🍊","🍒","🍇"];
const spinSound=document.getElementById("spinSound");
const winSound=document.getElementById("winSound");
const loseSound=document.getElementById("loseSound");

function setPlayerName(){
  const name=document.getElementById("playerNameInput").value.trim();
  const pwd=document.getElementById("playerPasswordInput").value;
  if(!name||!pwd){alert("กรุณากรอกชื่อและรหัสผ่าน!");return;}
  playerName=name;
  if(!players[playerName]) players[playerName]={score:0,password:pwd}; // โหมดจริงเริ่มต้น 0 แต้ม
  document.getElementById("nameSection").style.display="none";
  document.getElementById("modeSelection").style.display="block";
}

function startTrialMode(){
  trialMode=true;
  score=500; // โหมดทดลองให้ 500 แต้ม
  document.getElementById("modeSelection").style.display="none";
  document.getElementById("gameSection").style.display="block";
  updateScore();
}

function startRealMode(){
  trialMode=false;
  score=players[playerName].score; // ดึงจาก localStorage
  document.getElementById("modeSelection").style.display="none";
  document.getElementById("gameSection").style.display="block";
  updateScore();
}

function goBack(){
  document.getElementById("gameSection").style.display="none";
  document.getElementById("modeSelection").style.display="block";
  score=trialMode?500:players[playerName].score;
  updateScore();
}

function updateScore(){
  document.getElementById("score").innerHTML=`ผู้เล่น: ${playerName} | คะแนน: ${score}`;
  if(!trialMode) players[playerName].score=score;
  localStorage.setItem("players",JSON.stringify(players));
  displayHistory();
}

// ====== สล็อต ======
function spinAdvanced(){
  let bet=parseInt(document.getElementById("betPoints").value);
  if(!bet||bet>score){alert("แต้มไม่พอ"); return;}
  score-=bet; updateScore(); spinSound.play();
  let chance=trialMode?0.7:0.01;
  let result=[];
  for(let i=0;i<3;i++){
    if(Math.random()<chance) result[i]=fruits[0];
    else result[i]=fruits[Math.floor(Math.random()*fruits.length)];
  }
  const reels=[document.getElementById("reel1"),document.getElementById("reel2"),document.getElementById("reel3")];
  reels.forEach((r)=>{r.innerHTML="";});
  let step=0;
  const interval=setInterval(()=>{
    reels.forEach(r=>r.textContent=fruits[Math.floor(Math.random()*fruits.length)]);
    step++;
    if(step>15){
      clearInterval(interval);
      reels.forEach((r,i)=>r.textContent=result[i]);
      checkWin(result,bet);
    }
  },80);
}

function checkWin(result,bet){
  let resText="";
  if(result[0]===result[1]&&result[1]===result[2]){
    let winPoints=bet*10;
    score+=winPoints;
    resText=`ยินดีด้วย 🎉🎊 คุณชนะ! ได้ ${winPoints} แต้ม`;
    winSound.play();
  } else {
    resText="เสียใจด้วย 😭 คุณแพ้!";
    loseSound.play();
  }
  document.getElementById("result").innerHTML=resText;
  updateScore();
  history.push({player:playerName,result:resText,bet:bet});
  localStorage.setItem("history",JSON.stringify(history));
}

// ====== รีวิว + ถอน ======
function submitReview(){
  if(!playerName){alert("กรุณาเริ่มเกมก่อน");return;}
  const text=document.getElementById("reviewInput").value.trim();
  if(!text){alert("กรุณากรอกข้อความ"); return;}
  reviews.push({player:playerName,text:text});
  localStorage.setItem("reviews",JSON.stringify(reviews));
  document.getElementById("reviewInput").value="";
  alert("รีวิวส่งเรียบร้อย (เฉพาะแอดมินเห็น)");
}

function withdraw(){
  let w=parseInt(document.getElementById("withdrawPoints").value);
  if(!w||w>score){alert("แต้มไม่พอ");return;}
  score-=w;
  updateScore();
  alert(`ถอน ${w} แต้มเรียบร้อย`);
}

// ====== แอดมิน ======
function loginAdmin(){
  const pwd=prompt("กรุณาใส่รหัสผ่านแอดมิน:");
  if(pwd==="8888"){
    isAdmin=true;
    document.getElementById("adminPanel").style.display="block";
    displayPlayers(); displayReviews(); displayHistoryAdmin();
    alert("เข้าสู่ระบบแอดมินเรียบร้อย!");
  } else alert("รหัสผ่านไม่ถูกต้อง");
}

function displayPlayers(){
  const div=document.getElementById("playerList");
  div.innerHTML="";
  for(let n in players){
    const d=document.createElement("div");
    d.textContent=`${n} | คะแนน: ${players[n].score}`;
    div.appendChild(d);
  }
}

function displayReviews(){
  const div=document.getElementById("reviewList");
  div.innerHTML="";
  reviews.forEach((r,i)=>{
    const d=document.createElement("div");
    d.textContent=`${i+1}. ${r.player}: ${r.text}`;
    div.appendChild(d);
  });
}

function givePoints(){
  const n=document.getElementById("adminPlayerName").value;
  const p=parseInt(document.getElementById("pointsGive").value);
  if(!n||!players[n]||!p){alert("ข้อมูลไม่ถูกต้อง"); return;}
  players[n].score+=p;
  localStorage.setItem("players",JSON.stringify(players));
  displayPlayers();
  alert(`ให้ ${p} แต้มกับ ${n} เรียบร้อย`);
}

function displayHistoryAdmin(){
  const div=document.getElementById("historyListAdmin");
  div.innerHTML="";
  history.forEach((h,i)=>{
    const d=document.createElement("div");
    d.textContent=`${i+1}. ${h.player} | ${h.result} | เดิมพัน: ${h.bet}`;
    div.appendChild(d);
  });
}

function displayHistory(){
  const div=document.getElementById("historyList");
  div.innerHTML="";
  history.filter(h=>h.player===playerName).forEach((h,i)=>{
    const d=document.createElement("div");
    d.textContent=`${i+1}. ${h.result} | เดิมพัน: ${h.bet}`;
    div.appendChild(d);
  });
}// ====== ระบบผู้เล่น ======
let players = JSON.parse(localStorage.getItem("players")||"{}");
let reviews = JSON.parse(localStorage.getItem("reviews")||"[]");
let history = JSON.parse(localStorage.getItem("history")||"[]");
let isAdmin=false, playerName="", score=0, trialMode=false;
const fruits=["🍎","🍌","🍊","🍒","🍇"];
const spinSound=document.getElementById("spinSound");
const winSound=document.getElementById("winSound");
const loseSound=document.getElementById("loseSound");

// ====== ตั้งชื่อผู้เล่น ======
function setPlayerName(){
  const name=document.getElementById("playerNameInput").value.trim();
  const pwd=document.getElementById("playerPasswordInput").value;
  if(!name||!pwd){alert("กรุณากรอกชื่อและรหัสผ่าน!");return;}
  playerName=name;
  if(!players[playerName]) players[playerName]={score:0,password:pwd};
  document.getElementById("nameSection").style.display="none";
  document.getElementById("modeSelection").style.display="block";
}

// ====== เริ่มเกม ======
function startTrialMode(){
  trialMode=true;
  score=500; // โหมดทดลองให้แต้ม 500
  document.getElementById("modeSelection").style.display="none";
  document.getElementById("gameSection").style.display="block";
  updateScore();
}

function startRealMode(){
  trialMode=false;
  score = players[playerName] ? players[playerName].score : 0; // โหมดจริงเริ่ม 0 แต้ม
  if(!players[playerName]) players[playerName]={score:0,password:"local"};
  document.getElementById("modeSelection").style.display="none";
  document.getElementById("gameSection").style.display="block";
  updateScore();
}

function goBack(){
  document.getElementById("gameSection").style.display="none";
  document.getElementById("modeSelection").style.display="block";
  score = trialMode ? 500 : players[playerName].score;
  updateScore();
}

function updateScore(){
  document.getElementById("score").innerHTML=`ผู้เล่น: ${playerName} | คะแนน: ${score}`;
  if(!trialMode) players[playerName].score=score;
  localStorage.setItem("players",JSON.stringify(players));
  displayHistory();
}

// ====== สล็อต ======
function spinAdvanced(){
  let bet=parseInt(document.getElementById("betPoints").value);
  if(!bet||bet>score){alert("แต้มไม่พอ"); return;}
  score-=bet; updateScore(); spinSound.play();
  
  let chance=trialMode?0.7:0.01; // โอกาสชนะ
  let result=[];
  for(let i=0;i<3;i++){
    if(Math.random()<chance) result[i]=fruits[0];
    else result[i]=fruits[Math.floor(Math.random()*fruits.length)];
  }

  const reels=[document.getElementById("reel1"),document.getElementById("reel2"),document.getElementById("reel3")];
  reels.forEach(r=>{r.innerHTML="";});
  
  let step=0;
  const interval=setInterval(()=>{
    reels.forEach(r=>r.textContent=fruits[Math.floor(Math.random()*fruits.length)]);
    step++; 
    if(step>15){
      clearInterval(interval); 
      reels.forEach((r,i)=>r.textContent=result[i]); 
      checkWin(result,bet);
    }
  },80);
}

function checkWin(result,bet){
  let resText="";
  if(result[0]===result[1]&&result[1]===result[2]){
    let winPoints=bet*10;
    score+=winPoints;
    resText=`🎉 ชนะ! ได้ ${winPoints} แต้ม`;
    winSound.play();
  } else {
    resText="😢 แพ้!";
    loseSound.play();
  }
  document.getElementById("result").innerHTML=resText; 
  updateScore();
  history.push({player:playerName,result:resText,bet:bet});
  localStorage.setItem("history",JSON.stringify(history));
}

// ====== รีวิว ======
function submitReview(){
  if(!playerName){alert("กรุณาเริ่มเกมก่อน");return;}
  const text=document.getElementById("reviewInput").value.trim();
  if(!text){alert("กรุณากรอกข้อความ"); return;}
  reviews.push({player:playerName,text:text});
  localStorage.setItem("reviews",JSON.stringify(reviews));
  document.getElementById("reviewInput").value="";
  alert("รีวิวส่งเรียบร้อย (เฉพาะแอดมินเห็น)");
}

// ====== ถอนแต้ม ======
function withdraw(){
  let w = parseInt(document.getElementById("withdrawPoints").value);
  if(!w || w>score){alert("แต้มไม่พอ"); return;}
  score -= w;
  updateScore();
  alert(`ถอน ${w} แต้มเรียบร้อย`);
}

// ====== แอดมิน ======
function loginAdmin(){
  const pwd=prompt("กรุณาใส่รหัสผ่านแอดมิน:");
  if(pwd==="8888"){
    isAdmin=true;
    document.getElementById("adminPanel").style.display="block";
    displayPlayers();
    displayReviews();
    displayHistoryAdmin();
    alert("เข้าสู่ระบบแอดมินเรียบร้อย!");
  } else alert("รหัสผ่านไม่ถูกต้อง");
}

function displayPlayers(){
  const div=document.getElementById("playerList");
  div.innerHTML="";
  for(let n in players){
    const d=document.createElement("div");
    d.textContent=`${n} | คะแนน: ${players[n].score}`;
    div.appendChild(d);
  }
}

function displayReviews(){
  const div=document.getElementById("reviewList");
  div.innerHTML="";
  reviews.forEach((r,i)=>{
    const d=document.createElement("div");
    d.textContent=`${i+1}. ${r.player}: ${r.text}`;
    div.appendChild(d);
  });
}

function givePoints(){
  const n=document.getElementById("adminPlayerName").value;
  const p=parseInt(document.getElementById("pointsGive").value);
  if(!n||!players[n]||!p){alert("ข้อมูลไม่ถูกต้อง"); return;}
  players[n].score+=p;
  localStorage.setItem("players",JSON.stringify(players));
  displayPlayers();
  alert(`ให้ ${p} แต้มกับ ${n} เรียบร้อย`);
}

function displayHistoryAdmin(){
  const div=document.getElementById("historyListAdmin");
  div.innerHTML="";
  history.forEach((h,i)=>{
    const d=document.createElement("div");
    d.textContent=`${i+1}. ${h.player} | ${h.result} | เดิมพัน: ${h.bet}`;
    div.appendChild(d);
  });
}

function displayHistory(){
  const div=document.getElementById("historyList");
  div.innerHTML="";
  history.filter(h=>h.player===playerName).forEach((h,i)=>{
    const d=document.createElement("div");
    d.textContent=`${i+1}. ${h.result} | เดิมพัน: ${h.bet}`;
    div.appendChild(d);
  });
}