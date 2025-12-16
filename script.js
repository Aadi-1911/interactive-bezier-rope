const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

function resize() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
resize();
window.addEventListener("resize", resize);

// basic vector helpers
function v(x, y) {
  return { x, y };
}

function add(a, b) {
  return v(a.x + b.x, a.y + b.y);
}

function sub(a, b) {
  return v(a.x - b.x, a.y - b.y);
}

function mul(a, s) {
  return v(a.x * s, a.y * s);
}

function mag(a) {
  return Math.hypot(a.x, a.y);
}

function norm(a) {
  const m = mag(a) || 1;
  return v(a.x / m, a.y / m);
}

// cubic bezier position
function bezier(t, p0, p1, p2, p3) {
  const u = 1 - t;
  return add(
    add(mul(p0, u * u * u), mul(p1, 3 * u * u * t)),
    add(mul(p2, 3 * u * t * t), mul(p3, t * t * t))
  );
}

// bezier derivative (tangent)
function bezierTangent(t, p0, p1, p2, p3) {
  const u = 1 - t;
  return add(
    add(mul(sub(p1, p0), 3 * u * u), mul(sub(p2, p1), 6 * u * t)),
    mul(sub(p3, p2), 3 * t * t)
  );
}

// spring point
class Spring {
  constructor(x, y) {
    this.pos = v(x, y);
    this.vel = v(0, 0);
    this.target = v(x, y);
  }

  step(dt) {
    const k = 14;
    const d = 5;
    const force = sub(this.pos, this.target);
    const acc = sub(mul(force, -k), mul(this.vel, d));
    this.vel = add(this.vel, mul(acc, dt));
    this.pos = add(this.pos, mul(this.vel, dt));
  }
}

// control points
const p0 = v(100, window.innerHeight / 2);
const p3 = () => v(window.innerWidth - 100, window.innerHeight / 2);

const p1 = new Spring(300, window.innerHeight / 2 - 120);
const p2 = new Spring(500, window.innerHeight / 2 + 120);

// mouse input
const mouse = v(window.innerWidth / 2, window.innerHeight / 2);
window.addEventListener("mousemove", e => {
  mouse.x = e.clientX;
  mouse.y = e.clientY;
});

function drawDot(p, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(p.x, p.y, 6, 0, Math.PI * 2);
  ctx.fill();
}

function render() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const end = p3();

  p1.target = add(mouse, v(-120, -50));
  p2.target = add(mouse, v(120, 50));

  p1.step(0.016);
  p2.step(0.016);

  ctx.strokeStyle = "#fff";
  ctx.lineWidth = 2;
  ctx.beginPath();

  for (let t = 0; t <= 1.001; t += 0.01) {
    const pt = bezier(t, p0, p1.pos, p2.pos, end);
    t === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y);
  }
  ctx.stroke();

  ctx.strokeStyle = "#00ffcc";
  for (let t = 0; t <= 1.001; t += 0.1) {
    const pt = bezier(t, p0, p1.pos, p2.pos, end);
    const tan = norm(bezierTangent(t, p0, p1.pos, p2.pos, end));
    const tip = add(pt, mul(tan, 28));
    ctx.beginPath();
    ctx.moveTo(pt.x, pt.y);
    ctx.lineTo(tip.x, tip.y);
    ctx.stroke();
  }

  drawDot(p0, "#ff4444");
  drawDot(p1.pos, "#ffaa00");
  drawDot(p2.pos, "#ffaa00");
  drawDot(end, "#ff4444");

  requestAnimationFrame(render);
}

render();
