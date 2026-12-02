const words=[["Hello","سلام","hello"],["Thank you","متشکرم","thank you"],["Please","لطفاً","please"],["Goodbye","خداحافظ","goodbye"],["Sorry","متأسفم","sorry"]];
const list=document.getElementById("wordList");
words.forEach(([en,fa,say])=>{const row=document.createElement("div");row.className="word";row.innerHTML=`<div><b>${en}</b><small>${fa}</small></div><button type="button" aria-label="پخش تلفظ">🔊</button>`;row.querySelector("button").onclick=()=>speak(en);list.appendChild(row)});
function speak(text){if(!("speechSynthesis"in window)){alert("پخش گفتار در این مرورگر در دسترس نیست.");return}speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.lang="en-US";u.rate=.82;speechSynthesis.speak(u)}
document.getElementById("speak").onclick=()=>speak("How are you?");
const modal=document.getElementById("lessonModal"),answers=document.getElementById("answers"),check=document.getElementById("checkAnswer");
let selected="";
["سلام","خداحافظ","متشکرم"].forEach(a=>{const b=document.createElement("button");b.className="answer";b.textContent=a;b.onclick=()=>{selected=a;document.querySelectorAll(".answer").forEach(x=>x.classList.toggle("selected",x===b));check.disabled=false;document.getElementById("feedback").textContent=""};answers.appendChild(b)});
document.getElementById("startLesson").onclick=()=>modal.classList.remove("hidden");
document.getElementById("closeLesson").onclick=()=>modal.classList.add("hidden");
check.onclick=()=>{const ok=selected==="سلام";document.getElementById("feedback").textContent=ok?"آفرین! پاسخ درست است 🎉":"یک بار دیگر تلاش کن.";document.getElementById("feedback").style.color=ok?"#168653":"#c47a19";if(ok){document.getElementById("xp").textContent="۱۳۰";document.getElementById("progressLabel").textContent="۲ از ۳ فعالیت";document.getElementById("progressBar").style.width="66%";check.textContent="عالی بود!"}};
document.querySelectorAll(".bottom button").forEach(b=>b.onclick=()=>{document.querySelectorAll(".bottom button").forEach(x=>x.classList.remove("active"));b.classList.add("active");const tab=b.dataset.tab;if(tab!=="home")alert("بخش "+({path:"مسیر یادگیری",words:"لغات",profile:"پروفایل"}[tab])+" در نسخه بعدی کامل می‌شود.")});
if("serviceWorker"in navigator){window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}))}
