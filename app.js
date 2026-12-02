const words=[
["Hello","سلام","hello"],
["How are you?","حالتی چطوره؟","how are you"],
["Thank you","متشکرم","thank you"],
["Please","لطفاً","please"],
["Good morning","صبح بخیر","good morning"],
["Good night","شب بخیر","good night"],
["Goodbye","خداحافظ","goodbye"],
["Sorry","متأسفم","sorry"],
["Yes","بله","yes"],
["No","نه","no"]
];

const phrases=[
["How are you?","حالت چطوره؟","هاو آر یو؟"],
["Good morning!","صبح بخیر!","گود مورنینگ"],
["Thank you very much!","خیلی ممنونم!","تنک یو وری ماج"],
["See you later!","بعداً می‌بینمت!","سی یو لیتر"],
["Have a nice day!","روز خوبی داشته باشی!","هو ا نایس دی"],
["What is your name?","اسمت چیه؟","وات ایز یور نیم؟"],
["I am learning English.","من دارم انگلیسی یاد می‌گیرم.","آی ام لرنینگ اینگلیش"]
];

const lessons=[
{tag:"درس ۱ · واژگان پایه",word:"Hello",pron:"هِلو",q:"معنی این کلمه چیست؟",options:["سلام","خداحافظ","متشکرم"],answer:"سلام"},
{tag:"درس ۲ · احوال‌پرسی",word:"Good morning",pron:"گود مورنینگ",q:"این جمله کی استفاده می‌شه؟",options:["صبح موقع سلام","شب موقع خواب","موقع خداحافظی"],answer:"صبح موقع سلام"},
{tag:"درس ۳ · ادب",word:"Thank you",pron:"تَنک یو",q:"معنی این کلمه چیست؟",options:["لطفاً","متشکرم","ببخشید"],answer:"متشکرم"}
];

function faNum(n){return Number(n).toLocaleString("fa-IR");}
function get(key,def){try{const v=localStorage.getItem(key);return v===null?def:JSON.parse(v);}catch(e){return def;}}
function set(key,val){try{localStorage.setItem(key,JSON.stringify(val));}catch(e){}}

let xp=get("bloosh_xp",120);
let lessonsDone=get("bloosh_lessonsDone",[]);
let todayCount=get("bloosh_todayCount",{date:"",count:1});
let streak=get("bloosh_streak",3);
let lastDay=get("bloosh_lastDay","");

const todayStr=new Date().toDateString();
if(todayCount.date!==todayStr){todayCount={date:todayStr,count:0};}
if(lastDay!==todayStr){
  const y=new Date();y.setDate(y.getDate()-1);
  if(lastDay===y.toDateString()){streak=streak+1;}
  else if(lastDay!==""){streak=Math.max(1,streak);}
  else{streak=Math.max(1,streak);}
  lastDay=todayStr;
  set("bloosh_lastDay",lastDay);
  set("bloosh_streak",streak);
}

function levelFromXp(x){if(x>=500)return"B1";if(x>=200)return"A2";return"A1";}
function saveAll(){set("bloosh_xp",xp);set("bloosh_lessonsDone",lessonsDone);set("bloosh_todayCount",todayCount);}

function updateUI(){
  document.getElementById("xp").textContent=faNum(xp);
  document.getElementById("streak").textContent=faNum(streak);
  document.getElementById("level").textContent=levelFromXp(xp);
  document.getElementById("progressLabel").textContent=faNum(todayCount.count)+" از "+faNum(3)+" فعالیت";
  document.getElementById("progressBar").style.width=Math.min(100,todayCount.count/3*100)+"%";
  document.getElementById("profileXp").textContent=faNum(xp);
  document.getElementById("profileStreak").textContent=faNum(streak);
  document.getElementById("profileLessons").textContent=faNum(lessonsDone.length);
  document.getElementById("profileLevel").textContent=levelFromXp(xp);
  document.getElementById("pathDone").textContent=faNum(lessonsDone.length)+" از "+faNum(lessons.length)+" درس";
}

function speak(text){
  if(!("speechSynthesis" in window)){alert("پخش گفتار در این مرورگر در دسترس نیست.");return;}
  speechSynthesis.cancel();
  const u=new SpeechSynthesisUtterance(text);u.lang="en-US";u.rate=0.82;speechSynthesis.speak(u);
}

function renderWords(){
  const list=document.getElementById("wordList");list.innerHTML="";
  words.slice(0,5).forEach(([en,fa])=>{
    const row=document.createElement("div");row.className="word";
    row.innerHTML="<div><b>"+en+"</b><small>"+fa+"</small></div><button type='button'>🔊</button>";
    row.querySelector("button").onclick=()=>speak(en);list.appendChild(row);
  });
  const all=document.getElementById("allWordList");all.innerHTML="";
  function draw(filter){
    all.innerHTML="";
    words.filter(([en,fa])=>!filter||en.toLowerCase().includes(filter.toLowerCase())||fa.includes(filter)).forEach(([en,fa])=>{
      const row=document.createElement("div");row.className="word";
      row.innerHTML="<div><b>"+en+"</b><small>"+fa+"</small></div><button type='button'>🔊</button>";
      row.querySelector("button").onclick=()=>{speak(en);bumpProgress();};
      all.appendChild(row);
    });
  }
  draw("");
  document.getElementById("search").oninput=(e)=>draw(e.target.value);
}

function renderPhrase(){
  const d=new Date().getDay();
  const p=phrases[d%phrases.length];
  document.getElementById("phraseEn").textContent=p[0];
  document.getElementById("phraseFa").textContent=p[1];
  document.getElementById("phrasePron").textContent="تلفظ تقریبی: "+p[2];
}

function renderPath(){
  const box=document.getElementById("pathList");box.innerHTML="";
  lessons.forEach((L,i)=>{
    const done=lessonsDone.includes(i);
    const row=document.createElement("div");row.className="path-row";
    row.innerHTML="<div class='path-num'>"+faNum(i+1)+"</div><div style='flex:1'><b style='font-size:13px'>"+L.tag+"</b><div class='muted'>"+L.word+" · "+(done?"تکمیل شد ✅":"۱۰ امتیاز")+"</div></div><button class='small-btn'>"+(done?"مرور":"شروع")+"</button>";
    row.querySelector("button").onclick=()=>openLesson(i);
    box.appendChild(row);
  });
}

function bumpProgress(){
  if(todayCount.count<3){todayCount.count++;saveAll();updateUI();}
}

const modal=document.getElementById("lessonModal");
const answersBox=document.getElementById("answers");
const checkBtn=document.getElementById("checkAnswer");
let currentLesson=0;let selected="";

function openLesson(i){
  currentLesson=i;selected="";checkBtn.disabled=true;checkBtn.textContent="بررسی پاسخ";
  const L=lessons[i];
  document.getElementById("lessonTag").textContent=L.tag;
  document.getElementById("lessonQ").textContent=L.q;
  document.getElementById("lessonWord").textContent=L.word;
  document.getElementById("lessonPron").textContent="تلفظ: "+L.pron;
  document.getElementById("feedback").textContent="";
  answersBox.innerHTML="";
  L.options.forEach(a=>{
    const b=document.createElement("button");b.className="answer";b.textContent=a;
    b.onclick=()=>{selected=a;document.querySelectorAll(".answer").forEach(x=>x.classList.toggle("selected",x===b));checkBtn.disabled=false;document.getElementById("feedback").textContent="";};
    answersBox.appendChild(b);
  });
  modal.classList.remove("hidden");
  speak(L.word);
}

document.querySelectorAll("[data-lesson]").forEach(b=>b.onclick=()=>openLesson(Number(b.dataset.lesson)));
document.getElementById("closeLesson").onclick=()=>modal.classList.add("hidden");
checkBtn.onclick=()=>{
  const L=lessons[currentLesson];
  const ok=selected===L.answer;
  const fb=document.getElementById("feedback");
  if(ok){
    fb.textContent="آفرین! پاسخ درست است 🎉";fb.style.color="#168653";
    if(!lessonsDone.includes(currentLesson)){
      lessonsDone.push(currentLesson);xp+=10;bumpProgress();saveAll();updateUI();renderPath();
    }else{
      saveAll();updateUI();
    }
    checkBtn.textContent="عالی بود!";
  }else{
    fb.textContent="یک بار دیگر تلاش کن.";fb.style.color="#c47a19";
  }
};

document.getElementById("speak").onclick=()=>{speak(document.getElementById("phraseEn").textContent);bumpProgress();};

document.querySelectorAll(".bottom button").forEach(b=>b.onclick=()=>{
  document.querySelectorAll(".bottom button").forEach(x=>x.classList.remove("active"));b.classList.add("active");
  const tab=b.dataset.tab;
  ["home","path","words","profile"].forEach(t=>document.getElementById("page-"+t).classList.add("hidden"));
  document.getElementById("page-"+tab).classList.remove("hidden");
  window.scrollTo(0,0);
});

document.getElementById("resetBtn").onclick=()=>{
  if(confirm("از اول شروع کنیم؟")){
    xp=120;lessonsDone=[];todayCount={date:todayStr,count:0};saveAll();updateUI();renderPath();
  }
};

renderWords();renderPhrase();renderPath();updateUI();

if("serviceWorker" in navigator){window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));}