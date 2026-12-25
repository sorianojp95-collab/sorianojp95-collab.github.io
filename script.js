// The nine stops of the trip. Edit the text between the quotes to change it.
const stops = [
  { name: "Beijing", text: "The first stop of nine, straight from Barcelona." },
  { name: "Seoul", text: "A short flight east, and four nights in the city." },
  { name: "Tokyo", text: "Four nights, then on by train." },
  { name: "Kyoto", text: "Two nights between two train rides." },
  { name: "Osaka", text: "The last stop in Japan." },
  { name: "Hanoi", text: "Where I tried salt coffee, and liked it." },
  { name: "Ha Long Bay", text: "Two nights sleeping on a boat." },
  { name: "Bali", text: "Where I fell for snake fruit. It tastes better than it sounds." },
  { name: "Doha", text: "One last stopover before home, far off the left edge of this map." }
];

let current = 0;
const pins = document.querySelectorAll(".pin");

function showStop(number) {
  current = number;
  document.querySelector("#stop-name").textContent = stops[number].name;
  document.querySelector("#stop-text").textContent = stops[number].text;
  document.querySelector("#next").textContent =
    number === stops.length - 1 ? "Start again" : "Next stop";
  pins.forEach((pin, i) => pin.setAttribute("aria-pressed", i === number));
}

pins.forEach((pin, i) => pin.addEventListener("click", () => showStop(i)));
document.querySelector("#next").addEventListener("click", () => {
  showStop((current + 1) % stops.length); // after the last stop, go back to 0
});

// The coffee: each tap drops in one sugar cube.
const verdicts = [
  "No sugar. Just right.",
  "One sugar. Still coffee.",
  "Two. Careful now.",
  "Three. That's a dessert."
];
let sugar = 0;
const cubes = document.querySelectorAll("#cubes rect");

document.querySelector("#sugar").addEventListener("click", (event) => {
  sugar = (sugar + 1) % verdicts.length;
  cubes.forEach((cube, i) => cube.classList.toggle("in", i < sugar));
  document.querySelector("#verdict").textContent = verdicts[sugar];
  event.target.textContent = sugar === 3 ? "Pour a new one" : "Add sugar";
});

// The clocks: ask the browser for the time in each city.
function updateClocks() {
  document.querySelectorAll(".clock").forEach((clock) => {
    clock.textContent = new Date().toLocaleTimeString("en-GB", {
      timeZone: clock.dataset.zone, hour: "2-digit", minute: "2-digit"
    });
  });
}
updateClocks();
setInterval(updateClocks, 1000);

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
