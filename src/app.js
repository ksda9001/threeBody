"use strict";

const canvas = document.querySelector("#space");
const ctx = canvas.getContext("2d");

const controls = {
  preset: document.querySelector("#preset"),
  toggle: document.querySelector("#toggle"),
  reset: document.querySelector("#reset"),
  randomize: document.querySelector("#randomize"),
  speed: document.querySelector("#speed"),
  speedValue: document.querySelector("#speedValue"),
  gravity: document.querySelector("#gravity"),
  gravityValue: document.querySelector("#gravityValue"),
  trail: document.querySelector("#trail"),
  trailValue: document.querySelector("#trailValue"),
  showVectors: document.querySelector("#showVectors"),
  showCenter: document.querySelector("#showCenter"),
  metrics: document.querySelector("#metrics"),
  bodyEditor: document.querySelector("#bodyEditor"),
};

const colors = ["#6ee7f0", "#ffca64", "#ff6b83"];
const presets = {
  figureEight: {
    scale: 190,
    bodies: [
      { name: "A", mass: 1, x: -0.97000436, y: 0.24308753, vx: 0.466203685, vy: 0.43236573 },
      { name: "B", mass: 1, x: 0.97000436, y: -0.24308753, vx: 0.466203685, vy: 0.43236573 },
      { name: "C", mass: 1, x: 0, y: 0, vx: -0.93240737, vy: -0.86473146 },
    ],
  },
  lagrange: {
    scale: 210,
    bodies: [
      { name: "A", mass: 1, x: 1, y: 0, vx: 0, vy: 0.58 },
      { name: "B", mass: 1, x: -0.5, y: 0.8660254, vx: -0.5023, vy: -0.29 },
      { name: "C", mass: 1, x: -0.5, y: -0.8660254, vx: 0.5023, vy: -0.29 },
    ],
  },
  dance: {
    scale: 165,
    bodies: [
      { name: "A", mass: 1.25, x: -0.82, y: -0.1, vx: 0.22, vy: 0.84 },
      { name: "B", mass: 0.92, x: 0.75, y: 0.38, vx: -0.42, vy: -0.55 },
      { name: "C", mass: 1.08, x: 0.08, y: -0.76, vx: 0.64, vy: -0.18 },
    ],
  },
  binaryCapture: {
    scale: 150,
    bodies: [
      { name: "A", mass: 1.35, x: -0.52, y: 0, vx: 0, vy: -0.83 },
      { name: "B", mass: 1.15, x: 0.55, y: 0, vx: 0, vy: 0.84 },
      { name: "C", mass: 0.38, x: 1.85, y: -0.85, vx: -0.66, vy: 0.28 },
    ],
  },
};

const state = {
  bodies: [],
  running: true,
  time: 0,
  speed: Number(controls.speed.value),
  gravity: Number(controls.gravity.value),
  trailLimit: Number(controls.trail.value),
  view: {
    x: 0,
    y: 0,
    scale: 190,
  },
  pointer: {
    down: false,
    lastX: 0,
    lastY: 0,
  },
  stars: [],
  lastFrame: performance.now(),
};

function cloneBody(body, index) {
  return {
    name: body.name ?? String.fromCharCode(65 + index),
    mass: body.mass,
    radius: 8 + body.mass * 5,
    color: colors[index],
    pos: { x: body.x, y: body.y },
    vel: { x: body.vx, y: body.vy },
    acc: { x: 0, y: 0 },
    trail: [],
  };
}

function setPreset(name) {
  const preset = presets[name] ?? presets.figureEight;
  state.bodies = preset.bodies.map(cloneBody);
  state.time = 0;
  state.view.scale = preset.scale;
  centerMomentum();
  renderBodyEditor();
}

function centerMomentum() {
  let totalMass = 0;
  const velocity = { x: 0, y: 0 };
  const position = { x: 0, y: 0 };

  for (const body of state.bodies) {
    totalMass += body.mass;
    velocity.x += body.vel.x * body.mass;
    velocity.y += body.vel.y * body.mass;
    position.x += body.pos.x * body.mass;
    position.y += body.pos.y * body.mass;
  }

  velocity.x /= totalMass;
  velocity.y /= totalMass;
  position.x /= totalMass;
  position.y /= totalMass;

  for (const body of state.bodies) {
    body.vel.x -= velocity.x;
    body.vel.y -= velocity.y;
    body.pos.x -= position.x;
    body.pos.y -= position.y;
  }
}

function resizeCanvas() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const rect = canvas.getBoundingClientRect();
  canvas.width = Math.max(1, Math.floor(rect.width * dpr));
  canvas.height = Math.max(1, Math.floor(rect.height * dpr));
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  seedStars();
}

function seedStars() {
  const rect = canvas.getBoundingClientRect();
  const count = Math.max(110, Math.floor((rect.width * rect.height) / 7400));
  state.stars = Array.from({ length: count }, (_, i) => {
    const random = mulberry32(i * 999 + 17);
    return {
      x: random() * rect.width,
      y: random() * rect.height,
      r: 0.4 + random() * 1.4,
      a: 0.2 + random() * 0.62,
    };
  });
}

function mulberry32(seed) {
  return function random() {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function worldToScreen(pos) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: rect.width / 2 + (pos.x + state.view.x) * state.view.scale,
    y: rect.height / 2 + (pos.y + state.view.y) * state.view.scale,
  };
}

function screenToWorld(x, y) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (x - rect.width / 2) / state.view.scale - state.view.x,
    y: (y - rect.height / 2) / state.view.scale - state.view.y,
  };
}

function computeAccelerations(bodies) {
  const softening = 0.018;
  for (const body of bodies) {
    body.acc.x = 0;
    body.acc.y = 0;
  }

  for (let i = 0; i < bodies.length; i += 1) {
    for (let j = i + 1; j < bodies.length; j += 1) {
      const a = bodies[i];
      const b = bodies[j];
      const dx = b.pos.x - a.pos.x;
      const dy = b.pos.y - a.pos.y;
      const distSq = dx * dx + dy * dy + softening * softening;
      const dist = Math.sqrt(distSq);
      const force = state.gravity / (distSq * dist);
      const fx = dx * force;
      const fy = dy * force;

      a.acc.x += fx * b.mass;
      a.acc.y += fy * b.mass;
      b.acc.x -= fx * a.mass;
      b.acc.y -= fy * a.mass;
    }
  }
}

function integrate(dt) {
  const stepCount = Math.max(1, Math.ceil((dt * state.speed) / 0.006));
  const h = (dt * state.speed) / stepCount;

  for (let step = 0; step < stepCount; step += 1) {
    computeAccelerations(state.bodies);

    for (const body of state.bodies) {
      body.vel.x += body.acc.x * h * 0.5;
      body.vel.y += body.acc.y * h * 0.5;
      body.pos.x += body.vel.x * h;
      body.pos.y += body.vel.y * h;
    }

    computeAccelerations(state.bodies);

    for (const body of state.bodies) {
      body.vel.x += body.acc.x * h * 0.5;
      body.vel.y += body.acc.y * h * 0.5;
    }

    state.time += h;
  }

  for (const body of state.bodies) {
    body.trail.push({ x: body.pos.x, y: body.pos.y });
    if (body.trail.length > state.trailLimit) {
      body.trail.splice(0, body.trail.length - state.trailLimit);
    }
  }
}

function drawBackground(width, height) {
  const gradient = ctx.createRadialGradient(
    width * 0.45,
    height * 0.42,
    height * 0.05,
    width * 0.5,
    height * 0.5,
    Math.max(width, height) * 0.78,
  );
  gradient.addColorStop(0, "#151b28");
  gradient.addColorStop(0.58, "#090d14");
  gradient.addColorStop(1, "#05070b");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);

  for (const star of state.stars) {
    ctx.globalAlpha = star.a;
    ctx.fillStyle = "#d6e6ff";
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawTrails() {
  for (const body of state.bodies) {
    if (body.trail.length < 2) continue;
    ctx.lineWidth = 1.7;

    for (let i = 1; i < body.trail.length; i += 1) {
      const from = worldToScreen(body.trail[i - 1]);
      const to = worldToScreen(body.trail[i]);
      const alpha = Math.max(0.02, i / body.trail.length);
      ctx.strokeStyle = hexToRgba(body.color, alpha * 0.7);
      ctx.beginPath();
      ctx.moveTo(from.x, from.y);
      ctx.lineTo(to.x, to.y);
      ctx.stroke();
    }
  }
}

function drawBodies() {
  for (const body of state.bodies) {
    const point = worldToScreen(body.pos);
    const glow = ctx.createRadialGradient(point.x, point.y, 0, point.x, point.y, body.radius * 4);
    glow.addColorStop(0, hexToRgba(body.color, 0.55));
    glow.addColorStop(0.45, hexToRgba(body.color, 0.12));
    glow.addColorStop(1, hexToRgba(body.color, 0));
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(point.x, point.y, body.radius * 4, 0, Math.PI * 2);
    ctx.fill();

    const sphere = ctx.createRadialGradient(
      point.x - body.radius * 0.35,
      point.y - body.radius * 0.45,
      body.radius * 0.2,
      point.x,
      point.y,
      body.radius * 1.35,
    );
    sphere.addColorStop(0, "#ffffff");
    sphere.addColorStop(0.2, body.color);
    sphere.addColorStop(1, "#161923");

    ctx.fillStyle = sphere;
    ctx.beginPath();
    ctx.arc(point.x, point.y, body.radius, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = hexToRgba("#ffffff", 0.34);
    ctx.lineWidth = 1;
    ctx.stroke();

    if (controls.showVectors.checked) {
      drawVector(point, body.vel, body.color);
    }
  }
}

function drawVector(origin, vector, color) {
  const scale = 44;
  const end = {
    x: origin.x + vector.x * scale,
    y: origin.y + vector.y * scale,
  };
  const angle = Math.atan2(end.y - origin.y, end.x - origin.x);
  const head = 7;

  ctx.strokeStyle = hexToRgba(color, 0.8);
  ctx.fillStyle = hexToRgba(color, 0.85);
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(origin.x, origin.y);
  ctx.lineTo(end.x, end.y);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(end.x, end.y);
  ctx.lineTo(end.x - Math.cos(angle - 0.55) * head, end.y - Math.sin(angle - 0.55) * head);
  ctx.lineTo(end.x - Math.cos(angle + 0.55) * head, end.y - Math.sin(angle + 0.55) * head);
  ctx.closePath();
  ctx.fill();
}

function drawCenterOfMass() {
  if (!controls.showCenter.checked) return;

  let totalMass = 0;
  const center = { x: 0, y: 0 };
  for (const body of state.bodies) {
    totalMass += body.mass;
    center.x += body.pos.x * body.mass;
    center.y += body.pos.y * body.mass;
  }
  center.x /= totalMass;
  center.y /= totalMass;

  const point = worldToScreen(center);
  ctx.strokeStyle = "rgba(255,255,255,0.72)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(point.x - 8, point.y);
  ctx.lineTo(point.x + 8, point.y);
  ctx.moveTo(point.x, point.y - 8);
  ctx.lineTo(point.x, point.y + 8);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(point.x, point.y, 4, 0, Math.PI * 2);
  ctx.stroke();
}

function drawGrid(width, height) {
  const spacing = Math.max(42, state.view.scale * 0.5);
  const offsetX = ((state.view.x * state.view.scale) % spacing) + width / 2;
  const offsetY = ((state.view.y * state.view.scale) % spacing) + height / 2;
  ctx.strokeStyle = "rgba(255,255,255,0.045)";
  ctx.lineWidth = 1;

  for (let x = offsetX % spacing; x < width; x += spacing) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }

  for (let y = offsetY % spacing; y < height; y += spacing) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }
}

function hexToRgba(hex, alpha) {
  const normalized = hex.replace("#", "");
  const bigint = Number.parseInt(normalized, 16);
  const r = (bigint >> 16) & 255;
  const g = (bigint >> 8) & 255;
  const b = bigint & 255;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function getEnergy() {
  let kinetic = 0;
  let potential = 0;

  for (let i = 0; i < state.bodies.length; i += 1) {
    const body = state.bodies[i];
    kinetic += 0.5 * body.mass * (body.vel.x * body.vel.x + body.vel.y * body.vel.y);

    for (let j = i + 1; j < state.bodies.length; j += 1) {
      const other = state.bodies[j];
      const dx = other.pos.x - body.pos.x;
      const dy = other.pos.y - body.pos.y;
      const dist = Math.hypot(dx, dy);
      potential -= (state.gravity * body.mass * other.mass) / Math.max(dist, 0.018);
    }
  }

  return kinetic + potential;
}

function updateMetrics() {
  const energy = getEnergy();
  controls.metrics.innerHTML = `
    <span>Energy ${energy.toFixed(3)}</span>
    <span>Time ${state.time.toFixed(2)}</span>
  `;
}

function render(now = performance.now()) {
  const rect = canvas.getBoundingClientRect();
  const dt = Math.min(0.032, (now - state.lastFrame) / 1000);
  state.lastFrame = now;

  if (state.running) {
    integrate(dt);
  }

  drawBackground(rect.width, rect.height);
  drawGrid(rect.width, rect.height);
  drawTrails();
  drawCenterOfMass();
  drawBodies();
  updateMetrics();
  requestAnimationFrame(render);
}

function renderBodyEditor() {
  controls.bodyEditor.innerHTML = "";

  state.bodies.forEach((body, index) => {
    const card = document.createElement("section");
    card.className = "body-card";
    card.innerHTML = `
      <header>
        <div class="body-title">
          <span class="swatch" style="color:${body.color}; background:${body.color}"></span>
          <span>天体 ${body.name}</span>
        </div>
        <span class="mass-value">${body.mass.toFixed(2)} M</span>
      </header>
      <label>
        <span>质量</span>
        <input data-index="${index}" data-key="mass" type="range" min="0.2" max="2.2" step="0.05" value="${body.mass}">
      </label>
      <label>
        <span>Vx</span>
        <input data-index="${index}" data-key="vx" type="number" step="0.05" value="${body.vel.x.toFixed(2)}">
      </label>
      <label>
        <span>Vy</span>
        <input data-index="${index}" data-key="vy" type="number" step="0.05" value="${body.vel.y.toFixed(2)}">
      </label>
    `;
    controls.bodyEditor.appendChild(card);
  });
}

function updateRangeOutputs() {
  controls.speedValue.value = `${state.speed.toFixed(2)}x`;
  controls.gravityValue.value = state.gravity.toFixed(2);
  controls.trailValue.value = String(state.trailLimit);
}

function randomizeBodies() {
  const random = mulberry32(Math.floor(performance.now()));
  const total = 3;
  state.bodies = Array.from({ length: total }, (_, index) => {
    const angle = (Math.PI * 2 * index) / total + random() * 0.7;
    const radius = 0.45 + random() * 1.05;
    return cloneBody(
      {
        name: String.fromCharCode(65 + index),
        mass: 0.45 + random() * 1.25,
        x: Math.cos(angle) * radius,
        y: Math.sin(angle) * radius,
        vx: -Math.sin(angle) * (0.35 + random() * 0.75),
        vy: Math.cos(angle) * (0.35 + random() * 0.75),
      },
      index,
    );
  });
  state.time = 0;
  centerMomentum();
  renderBodyEditor();
}

controls.preset.addEventListener("change", () => {
  setPreset(controls.preset.value);
});

controls.toggle.addEventListener("click", () => {
  state.running = !state.running;
  controls.toggle.textContent = state.running ? "暂停" : "继续";
});

controls.reset.addEventListener("click", () => {
  setPreset(controls.preset.value);
});

controls.randomize.addEventListener("click", () => {
  randomizeBodies();
});

controls.speed.addEventListener("input", () => {
  state.speed = Number(controls.speed.value);
  updateRangeOutputs();
});

controls.gravity.addEventListener("input", () => {
  state.gravity = Number(controls.gravity.value);
  updateRangeOutputs();
});

controls.trail.addEventListener("input", () => {
  state.trailLimit = Number(controls.trail.value);
  for (const body of state.bodies) {
    body.trail = body.trail.slice(-state.trailLimit);
  }
  updateRangeOutputs();
});

controls.bodyEditor.addEventListener("input", (event) => {
  const input = event.target.closest("input");
  if (!input) return;

  const body = state.bodies[Number(input.dataset.index)];
  const value = Number(input.value);

  if (input.dataset.key === "mass") {
    body.mass = value;
    body.radius = 8 + value * 5;
    const massValue = input.closest(".body-card").querySelector(".mass-value");
    massValue.textContent = `${value.toFixed(2)} M`;
  }

  if (input.dataset.key === "vx") {
    body.vel.x = value;
  }

  if (input.dataset.key === "vy") {
    body.vel.y = value;
  }
});

canvas.addEventListener("pointerdown", (event) => {
  canvas.setPointerCapture(event.pointerId);
  state.pointer.down = true;
  state.pointer.lastX = event.clientX;
  state.pointer.lastY = event.clientY;
});

canvas.addEventListener("pointermove", (event) => {
  if (!state.pointer.down) return;
  const dx = event.clientX - state.pointer.lastX;
  const dy = event.clientY - state.pointer.lastY;
  state.view.x += dx / state.view.scale;
  state.view.y += dy / state.view.scale;
  state.pointer.lastX = event.clientX;
  state.pointer.lastY = event.clientY;
});

canvas.addEventListener("pointerup", (event) => {
  state.pointer.down = false;
  canvas.releasePointerCapture(event.pointerId);
});

canvas.addEventListener(
  "wheel",
  (event) => {
    event.preventDefault();
    const before = screenToWorld(event.offsetX, event.offsetY);
    const factor = event.deltaY > 0 ? 0.9 : 1.1;
    state.view.scale = Math.min(420, Math.max(70, state.view.scale * factor));
    const after = screenToWorld(event.offsetX, event.offsetY);
    state.view.x += after.x - before.x;
    state.view.y += after.y - before.y;
  },
  { passive: false },
);

window.addEventListener("resize", resizeCanvas);

setPreset("figureEight");
updateRangeOutputs();
resizeCanvas();
requestAnimationFrame(render);
