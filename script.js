(() => {
"use strict";

const pages = [...document.querySelectorAll(".page")];
const count = document.getElementById("chapterCount");
const fill = document.getElementById("progressFill");
const prev = document.getElementById("prevPage");
const next = document.getElementById("nextPage");
const audio = document.getElementById("bgMusic");
const soundToggle = document.getElementById("soundToggle");
const soundLabel = document.getElementById("soundLabel");
const soundIcon = document.getElementById("soundIcon");
const hint = document.getElementById("musicHint");
const video = document.getElementById("greetingVideo");
const videoError = document.getElementById("videoError");

let current = 0;
let musicStarted = false;
let musicWanted = true;
let musicPausedForVideo = false;

function showHint() {
  if (!hint) return;
  hint.classList.add("show");
  setTimeout(() => hint.classList.remove("show"), 2800);
}

function updateSound() {
  if (!audio) return;
  soundLabel.textContent = audio.paused ? "SOUND OFF" : "SOUND ON";
  soundIcon.textContent = audio.paused ? "♫" : "♪";
}

function startMusic() {
  if (!audio || !musicWanted || musicPausedForVideo) return;
  audio.volume = 0.42;
  const promise = audio.play();
  if (promise && promise.then) {
    promise.then(() => {
      musicStarted = true;
      updateSound();
    }).catch(() => showHint());
  }
}

function resumeMusicAfterVideo() {
  if (!audio || !musicWanted || !musicStarted || current === 0) return;
  musicPausedForVideo = false;
  audio.play().then(updateSound).catch(() => {});
}

function go(index) {
  const target = Math.max(0, Math.min(pages.length - 1, index));
  if (target === current) return;

  // Stop the greeting if the visitor leaves its page.
  if (video && current === 5 && !video.paused) {
    video.pause();
  }

  pages[current].classList.remove("active");
  current = target;
  pages[current].classList.add("active");
  pages[current].scrollTop = 0;

  count.textContent =
    String(current + 1).padStart(2, "0") + " / " +
    String(pages.length).padStart(2, "0");
  fill.style.width = ((current + 1) / pages.length * 100) + "%";
  prev.disabled = current === 0;
  next.disabled = current === pages.length - 1;

  if (!musicStarted && current > 0) startMusic();
}

document.querySelectorAll(".next").forEach(button =>
  button.addEventListener("click", () => go(current + 1))
);
next.addEventListener("click", () => go(current + 1));
prev.addEventListener("click", () => go(current - 1));
document.getElementById("restart").addEventListener("click", () => go(0));

soundToggle.addEventListener("click", () => {
  if (audio.paused) {
    musicWanted = true;
    startMusic();
  } else {
    musicWanted = false;
    audio.pause();
    updateSound();
  }
});

audio.addEventListener("play", updateSound);
audio.addEventListener("pause", updateSound);

document.addEventListener("keydown", event => {
  if (event.key === "ArrowRight") go(current + 1);
  if (event.key === "ArrowLeft") go(current - 1);
});

let touchX = 0;
document.addEventListener("touchstart", event => {
  touchX = event.changedTouches[0].screenX;
}, { passive: true });

document.addEventListener("touchend", event => {
  const dx = event.changedTouches[0].screenX - touchX;
  if (Math.abs(dx) > 85) {
    if (dx < 0) go(current + 1);
    else go(current - 1);
  }
}, { passive: true });

prev.disabled = true;
fill.style.width = (1 / pages.length * 100) + "%";

const dateIdeas = {
  cozy: [
    ["A cozy café date", "Find a cute spot, order something warm, and talk about everything and nothing.", "☕"],
    ["Sunset + slow walk", "Take the long way, hold hands, and watch the sky change colors.", "🌇"]
  ],
  food: [
    ["Our little food crawl", "Pick two or three places and rate every bite like food critics.", "🍜"],
    ["Dessert first kind of day", "Skip the usual plan and go straight for the sweetest treats.", "🍰"]
  ],
  adventure: [
    ["A spontaneous day out", "Choose a place neither of us has explored and make a new memory.", "🗺️"],
    ["Photo walk date", "Explore a new corner, take silly photos, and keep our favorites.", "📷"]
  ],
  movie: [
    ["Movie night, our rules", "Choose a film, prepare snacks, and get extra cozy.", "🎬"],
    ["Double-feature night", "One favorite each, with a snack break in between.", "🍿"]
  ],
  surprise: [
    ["Mystery date mission", "Take turns choosing the next stop. No spoilers allowed.", "🎲"],
    ["A little bit of everything", "Food, photos, a walk, and wherever the day takes us.", "✨"]
  ]
};

document.getElementById("generateDate").addEventListener("click", () => {
  const mood = document.getElementById("dateMood").value;
  const ideas = dateIdeas[mood] || dateIdeas.surprise;
  const idea = ideas[Math.floor(Math.random() * ideas.length)];
  document.getElementById("dateTitle").textContent = idea[0];
  document.getElementById("dateDesc").textContent = idea[1];
  document.getElementById("dateEmoji").textContent = idea[2];
});

document.querySelectorAll(".star-point").forEach(star => {
  star.addEventListener("click", () => {
    const display = document.getElementById("promiseDisplay");
    // Use textContent for the promise itself to avoid interpreting its text as HTML.
    display.textContent = star.dataset.promise;
    const note = document.createElement("span");
    note.textContent = "♡ A promise worth keeping.";
    display.appendChild(document.createElement("br"));
    display.appendChild(note);
  });
});

// VIDEO GREETING: no placeholder element is required.
if (video) {
  video.addEventListener("loadedmetadata", () => {
    if (videoError) videoError.hidden = true;
    console.info("Greeting video metadata loaded.");
  });

  video.addEventListener("canplay", () => {
    if (videoError) videoError.hidden = true;
  });

  video.addEventListener("error", () => {
    if (!videoError) return;
    const code = video.error ? video.error.code : "unknown";
    const details = {
      1: "Video loading was aborted.",
      2: "A network error occurred while loading the video.",
      3: "The video format or codec is not supported by this browser.",
      4: "The video file could not be found or its format is not supported."
    };
    videoError.textContent =
      (details[code] || "The video could not be loaded.") +
      " Check that Greetings_under_25MB.mp4 is in the same folder as index.html.";
    videoError.hidden = false;
    console.error("Greeting video error:", code, video.error);
  });

  video.addEventListener("play", () => {
    if (audio && !audio.paused) {
      musicPausedForVideo = true;
      audio.pause();
    }
  });

  video.addEventListener("pause", () => {
    if (musicPausedForVideo) resumeMusicAfterVideo();
  });

  video.addEventListener("ended", () => {
    if (musicPausedForVideo) resumeMusicAfterVideo();
  });

  // Ask the browser to load the file once the page is ready.
  video.load();
}
})();