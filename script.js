// The career slideshow. The slides themselves are in index.html.
const secondsPerSlide = 2.8; // change this to make it faster or slower

const career = document.querySelector(".career");
const track = document.querySelector(".slides");
const slides = document.querySelectorAll(".slide");
const stops = document.querySelectorAll(".stop");
const careerBall = document.querySelector(".ball");
const playButton = document.querySelector("#play");
const last = slides.length - 1;
const lessMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
let current = 0;
let timer = null;

// Runs every time the slides move, by finger or by button.
function followSlides() {
  const position = track.scrollLeft / track.clientWidth; // 0 to 7, with decimals
  current = Math.round(position);
  career.dataset.place = slides[current].dataset.place;
  stops.forEach((stop, i) => stop.setAttribute("aria-current", i === current));

  // The ball moves along the line and hops between two stops.
  const hop = lessMotion ? 0 : Math.abs(Math.sin(position * Math.PI)) * 48;
  careerBall.style.left = `${(position + 0.5) / slides.length * 100}%`;
  careerBall.style.transform = `translateY(${-hop}px)`;
}

function goTo(number) {
  track.scrollTo({ left: number * track.clientWidth, behavior: lessMotion ? "auto" : "smooth" });
}

function stopShow() {
  clearInterval(timer);
  timer = null;
  playButton.textContent = current === last ? "Play again" : "Play";
}

function startShow() {
  if (current === last) goTo(0);
  playButton.textContent = "Pause";
  timer = setInterval(() => {
    if (current < last) goTo(current + 1);
    if (current >= last - 1) setTimeout(stopShow, 900);
  }, secondsPerSlide * 1000);
}

playButton.addEventListener("click", () => (timer ? stopShow() : startShow()));
stops.forEach((stop, i) => stop.addEventListener("click", () => { stopShow(); goTo(i); }));
["pointerdown", "wheel", "keydown"].forEach((name) =>
  track.addEventListener(name, stopShow, { passive: true }));
track.addEventListener("scroll", followSlides);
window.addEventListener("resize", () => { track.scrollLeft = current * track.clientWidth; });

followSlides();
if (!lessMotion) startShow(); // plays once by itself, then rests on today

// The tennis game. The court is 600 x 600; x goes right, y goes down.
const court = document.querySelector("#court");
const pen = court.getContext("2d");
const racketWidth = 130; // make this smaller for a harder game
let racket = 300;
let ball = { x: 300, y: 300, speedX: 0, speedY: 0 };
let playing = false;
let rally = 0;
let best = 0;
let lastTime = 0;

function draw() {
  pen.fillStyle = "#1f3fd6";
  pen.fillRect(0, 0, 600, 600);
  pen.strokeStyle = "white";
  pen.lineWidth = 5;
  pen.strokeRect(60, -10, 480, 540);
  pen.strokeRect(60, 250, 240, 280);
  pen.strokeRect(300, 250, 240, 280);
  pen.fillStyle = "tomato";
  pen.beginPath();
  pen.roundRect(racket - racketWidth / 2, 555, racketWidth, 18, 9);
  pen.fill();
  pen.fillStyle = "#e4f55a";
  pen.beginPath();
  pen.arc(ball.x, ball.y, 15, 0, Math.PI * 2);
  pen.fill();
}

function showScore(ending) {
  document.querySelector("#score").textContent = `${ending}Rally: ${rally}. Best: ${best}.`;
}

function play(time) {
  if (!playing) return;
  const seconds = Math.min((time - lastTime) / 1000, 0.03);
  lastTime = time;
  ball.x += ball.speedX * seconds;
  ball.y += ball.speedY * seconds;

  if (ball.x < 15) ball.speedX = Math.abs(ball.speedX);
  if (ball.x > 585) ball.speedX = -Math.abs(ball.speedX);
  if (ball.y < 15) ball.speedY = Math.abs(ball.speedY);

  const overRacket = Math.abs(ball.x - racket) < racketWidth / 2 + 12;
  if (ball.speedY > 0 && ball.y > 542 && ball.y < 575 && overRacket) {
    ball.speedY = -(330 + rally * 18); // each hit makes it faster
    ball.speedX = (ball.x - racket) * 5;
    rally += 1;
    best = Math.max(best, rally);
    showScore("");
  }
  if (ball.y > 630) {
    playing = false;
    showScore("Out! ");
    document.querySelector("#serve").textContent = "Serve again";
  }
  draw();
  requestAnimationFrame(play);
}

function moveRacket(x) {
  racket = Math.max(racketWidth / 2, Math.min(600 - racketWidth / 2, x));
  draw();
}

document.querySelector("#serve").addEventListener("click", () => {
  if (playing) return;
  ball = { x: 300, y: 60, speedX: Math.random() * 240 - 120, speedY: 300 };
  rally = 0;
  playing = true;
  lastTime = performance.now();
  showScore("");
  court.focus({ preventScroll: true });
  court.scrollIntoView({ block: "nearest" });
  requestAnimationFrame(play);
});
["pointermove", "pointerdown"].forEach((name) => court.addEventListener(name, (event) => {
  const box = court.getBoundingClientRect();
  moveRacket((event.clientX - box.left) / box.width * 600);
}));
court.addEventListener("keydown", (event) => {
  if (event.key === "ArrowLeft") moveRacket(racket - 45);
  if (event.key === "ArrowRight") moveRacket(racket + 45);
});
draw();
