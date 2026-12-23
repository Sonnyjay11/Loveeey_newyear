const pages=[...document.querySelectorAll(".page")];
const count=document.getElementById("chapterCount"),fill=document.getElementById("progressFill");
const prev=document.getElementById("prevPage"),next=document.getElementById("nextPage");
const audio=document.getElementById("bgMusic"),soundToggle=document.getElementById("soundToggle");
const soundLabel=document.getElementById("soundLabel"),soundIcon=document.getElementById("soundIcon");
const hint=document.getElementById("musicHint");
let current=0, musicStarted=false, musicWanted=true;
function showHint(){hint.classList.add("show");setTimeout(()=>hint.classList.remove("show"),2800)}
function startMusic(){
  if(!musicWanted)return;
  audio.volume=.42;
  const play=audio.play();
  if(play&&play.then){play.then(()=>{musicStarted=true;updateSound()}).catch(()=>{showHint();});}
}
function updateSound(){soundLabel.textContent=audio.paused?"SOUND OFF":"SOUND ON";soundIcon.textContent=audio.paused?"♫":"♪"}
function go(index){
  const target=Math.max(0,Math.min(pages.length-1,index));
  if(target===current)return;
  pages[current].classList.remove("active");
  current=target;pages[current].classList.add("active");pages[current].scrollTop=0;
  count.textContent=String(current+1).padStart(2,"0")+" / "+String(pages.length).padStart(2,"0");
  fill.style.width=((current+1)/pages.length*100)+"%";
  prev.disabled=current===0;next.disabled=current===pages.length-1;
  if(!musicStarted && current>0)startMusic();
}
document.querySelectorAll(".next").forEach(b=>b.addEventListener("click",()=>go(current+1)));
next.addEventListener("click",()=>go(current+1));prev.addEventListener("click",()=>go(current-1));
document.getElementById("restart").addEventListener("click",()=>go(0));
soundToggle.addEventListener("click",()=>{
  if(audio.paused){musicWanted=true;startMusic()}else{audio.pause();musicWanted=false;updateSound()}
});
audio.addEventListener("play",updateSound);audio.addEventListener("pause",updateSound);
document.addEventListener("keydown",e=>{if(e.key==="ArrowRight")go(current+1);if(e.key==="ArrowLeft")go(current-1)});
let touchX=0;document.addEventListener("touchstart",e=>{touchX=e.changedTouches[0].screenX},{passive:true});
document.addEventListener("touchend",e=>{const dx=e.changedTouches[0].screenX-touchX;if(Math.abs(dx)>85){if(dx<0)go(current+1);else go(current-1)}},{passive:true});
prev.disabled=true;fill.style.width=(1/pages.length*100)+"%";
const dateIdeas={
 cozy:[["A cozy café date","Find a cute spot, order something warm, and talk about everything and nothing.","☕"],["Sunset + slow walk","Take the long way, hold hands, and watch the sky change colors.","🌇"]],
 food:[["Our little food crawl","Pick two or three places and rate every bite like food critics.","🍜"],["Dessert first kind of day","Skip the usual plan and go straight for the sweetest treats.","🍰"]],
 adventure:[["A spontaneous day out","Choose a place neither of us has explored and make a new memory.","🗺️"],["Photo walk date","Explore a new corner, take silly photos, and keep our favorites.","📷"]],
 movie:[["Movie night, our rules","Choose a film, prepare snacks, and get extra cozy.","🎬"],["Double-feature night","One favorite each, with a snack break in between.","🍿"]],
 surprise:[["Mystery date mission","Take turns choosing the next stop. No spoilers allowed.","🎲"],["A little bit of everything","Food, photos, a walk, and wherever the day takes us.","✨"]]
};
document.getElementById("generateDate").addEventListener("click",()=>{
 const mood=document.getElementById("dateMood").value,ideas=dateIdeas[mood],idea=ideas[Math.floor(Math.random()*ideas.length)];
 document.getElementById("dateTitle").textContent=idea[0];document.getElementById("dateDesc").textContent=idea[1];document.getElementById("dateEmoji").textContent=idea[2];
});
document.querySelectorAll(".star-point").forEach(star=>star.addEventListener("click",()=>{
 document.getElementById("promiseDisplay").innerHTML=star.dataset.promise+"<br><span>♡ A promise worth keeping.</span>";
}));
const video=document.getElementById("greetingVideo"),placeholder=document.getElementById("videoPlaceholder");
video.addEventListener("loadeddata",()=>placeholder.style.display="none");
video.addEventListener("error",()=>placeholder.style.display="flex");
video.addEventListener("play",()=>{if(!audio.paused){audio.pause();updateSound()}});
video.addEventListener("pause",()=>{if(musicWanted&&musicStarted&&current>0&&audio.paused){audio.play().catch(()=>{});}});
