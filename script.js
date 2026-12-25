// The career slideshow. The slides themselves are in index.html.
const secondsPerSlide = 2.8; // change this to make it faster or slower

const stage = document.querySelector(".stage");
const track = document.querySelector(".slides");
const slides = document.querySelectorAll(".slide");
const stops = document.querySelectorAll(".stop");
const light = document.querySelector(".light");
const playButton = document.querySelector("#play");
const last = slides.length - 1;
const lessMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
let current = 0;
let timer = null;

// Runs every time the slides move, by finger or by button.
function followSlides() {
  const position = track.scrollLeft / track.clientWidth; // 0 to 7, with decimals
  current = Math.round(position);
  stops.forEach((stop, i) => stop.setAttribute("aria-current", i === current));
  if (!timer) playButton.textContent = current === last ? "Play again" : "Play";

  // The gold light moves along the line, and lights the background above it.
  const place = `${(position + 0.5) / slides.length * 100}%`;
  light.style.left = place;
  stage.style.setProperty("--light", place);
  stage.style.setProperty("--done", position / last); // how much of the line is gold
  stops.forEach((stop, i) => stop.classList.toggle("done", i <= position + 0.05));
  slides.forEach((slide, i) => { // fade slides in and out as they pass
    slide.style.opacity = Math.max(0, 1 - Math.abs(position - i) * 1.6);
  });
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

// Play once by itself, the first time the line is on screen.
const watcher = new IntersectionObserver((entries) => {
  if (!entries[0].isIntersecting) return;
  watcher.disconnect();
  if (!lessMotion && current === 0) startShow();
}, { threshold: 1 });
watcher.observe(document.querySelector(".years"));

// The statement: each phrase lights up as it scrolls into the page.
const phrases = document.querySelectorAll(".statement span");

function lightPhrases() {
  phrases.forEach((phrase) => {
    const top = phrase.getBoundingClientRect().top;
    phrase.classList.toggle("unlit", top > window.innerHeight * 0.68);
  });
}
if (!lessMotion) {
  window.addEventListener("scroll", lightPhrases, { passive: true });
  lightPhrases();
}

// The four delivery drawings: each plays once, when you reach it.
if (!lessMotion) {
  const drawings = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.replace("wait", "play");
      drawings.unobserve(entry.target);
    });
  }, { threshold: 0.7 });
  document.querySelectorAll(".figure").forEach((figure) => {
    figure.classList.add("wait");
    drawings.observe(figure);
  });
}

// Limit and stop orders. These prices are made up: change them and see what happens.
const prices = [100, 100.8, 99.6, 98.4, 99, 97.2, 95.6, 96.3, 94.2, 92.8, 93.9, 92.1, 91.4, 93, 95.2, 94.4, 97, 99.3, 98.6, 101.2, 103.4, 102.5, 105, 107.2, 106.1, 108.4, 110.6, 109.7, 112.3, 113.1, 111.6, 112.2, 109.4, 107.8, 108.5, 106];
const priceLine = document.querySelector("#price");
const afterLine = document.querySelector("#after");
const levelLine = document.querySelector("#level");
const levelLabel = document.querySelector("#level-label");
const dot = document.querySelector("#dot");
const slider = document.querySelector("#my-price");
const outcome = document.querySelector("#outcome");
const kindButtons = document.querySelectorAll("[data-kind]");
let kind = "limit";
let frame = null;

const toX = (step) => 20 + step * 560 / (prices.length - 1);
const toY = (price) => 20 + (120 - price) * 7;

// The price at any moment, including between two points.
function priceAt(step) {
  const before = Math.floor(step);
  const after = Math.min(before + 1, prices.length - 1);
  return prices[before] + (prices[after] - prices[before]) * (step - before);
}

function drawPrice(step) {
  const points = prices.slice(0, Math.floor(step) + 1).map((price, i) => `${toX(i)},${toY(price)}`);
  points.push(`${toX(step)},${toY(priceAt(step))}`);
  priceLine.setAttribute("points", points.join(" "));
  dot.setAttribute("cx", toX(step));
  dot.setAttribute("cy", toY(priceAt(step)));
}

function drawLevel() {
  const y = toY(slider.value);
  levelLine.setAttribute("y1", y);
  levelLine.setAttribute("y2", y);
  levelLabel.setAttribute("y", y - 10);
  levelLabel.textContent = slider.value;
  document.querySelector("#my-price-text").textContent = slider.value;
}

// Find the exact moment the price reaches the level. Returns null if it never does.
function findHit(level) {
  for (let i = 1; i < prices.length; i++) {
    const reached = kind === "limit" ? prices[i] >= level : prices[i] <= level;
    if (reached) return i - 1 + (level - prices[i - 1]) / (prices[i] - prices[i - 1]);
  }
  return null;
}

function runOrder() {
  cancelAnimationFrame(frame);
  drawLevel();
  dot.classList.remove("hit");
  afterLine.classList.add("hidden");
  outcome.textContent = "";
  const hit = findHit(Number(slider.value));
  const end = hit === null ? prices.length - 1 : hit;
  const began = performance.now();

  function next(now) {
    const step = lessMotion ? end : Math.min(end, Math.max(0, now - began) / 80);
    drawPrice(step);
    if (step < end) {
      frame = requestAnimationFrame(next);
      return;
    }
    dot.classList.toggle("hit", hit !== null);
    afterLine.classList.remove("hidden"); // what the price did next
    if (hit === null) {
      outcome.textContent = `The price never reached ${slider.value}, so nothing was sold.`;
    } else if (kind === "limit") {
      outcome.textContent = `The price rose to ${slider.value}, so the order can be filled at ${slider.value} or better.`;
    } else {
      outcome.textContent = `The price fell to ${slider.value} and triggered the sale. The final price isn't guaranteed: it can end up lower.`;
    }
  }
  frame = requestAnimationFrame(next);
}

function chooseKind(name) {
  kind = name;
  slider.min = kind === "limit" ? 101 : 82;
  slider.max = kind === "limit" ? 118 : 99;
  slider.value = kind === "limit" ? 110 : 94;
  kindButtons.forEach((button) => button.setAttribute("aria-pressed", button.dataset.kind === kind));
  runOrder();
}

document.querySelector(".controls").hidden = false;
kindButtons.forEach((button) => button.addEventListener("click", () => chooseKind(button.dataset.kind)));
slider.addEventListener("input", runOrder);

const orderWatcher = new IntersectionObserver((entries) => {
  if (!entries[0].isIntersecting) return;
  orderWatcher.disconnect();
  runOrder();
}, { threshold: 0.6 });
orderWatcher.observe(document.querySelector(".try svg"));

// On phones, start with the earlier roles closed.
if (window.innerWidth <= 760) document.querySelector("details").open = false;
