const STORAGE_KEY = "office_tycoon_sandbox_v1";
const defaults = {
  level: 20,
  xp: 0,
  cash: 12080000,
  coins: 999999,
  gems: 999999,
  freePurchase: true,
  rooms: [
    { id: "desk1", name: "Reception & Desk 1", level: 1, maxLevel: 50, income: 450, unlocked: true },
    { id: "desk2", name: "Dev Pod", level: 0, maxLevel: 50, income: 1200, unlocked: false },
    { id: "lounge", name: "Coffee Lounge", level: 0, maxLevel: 30, income: 2600, unlocked: false }
  ],
  managers: [
    { id: "m1", name: "Ops Lead", boost: 1.5, hired: false },
    { id: "m2", name: "Growth VP", boost: 2.0, hired: false }
  ]
};

let state = loadState();
let activeTab = "office";

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? { ...defaults, ...JSON.parse(raw) } : structuredClone(defaults);
  } catch {
    return structuredClone(defaults);
  }
}
function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}
function fmt(n) {
  if (n >= 1e9) return (n / 1e9).toFixed(2) + "B";
  if (n >= 1e6) return (n / 1e6).toFixed(2) + "M";
  if (n >= 1e3) return (n / 1e3).toFixed(1) + "K";
  return Math.floor(n).toString();
}
function incomePerSec() {
  const mult = state.managers.reduce((acc, m) => acc * (m.hired ? m.boost : 1), 1);
  return state.rooms.reduce((sum, r) => sum + (r.unlocked ? r.level * r.income : 0), 0) * mult;
}
function canAfford(cost) {
  return state.freePurchase || state.cash >= cost;
}
function spend(cost) {
  if (!state.freePurchase) state.cash = Math.max(0, state.cash - cost);
  state.xp += 25;
  state.level = 20 + Math.floor(state.xp / 250);
  saveState();
  renderHUD();
}

const canvas = document.getElementById("scene");
const ctx = canvas.getContext("2d");
function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = innerWidth * dpr;
  canvas.height = innerHeight * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
addEventListener("resize", resize);
resize();

function drawIsoBox(x, y, w, d, h, topColor, leftColor, rightColor) {
  ctx.beginPath();
  ctx.moveTo(x, y - h);
  ctx.lineTo(x + w, y + w * 0.5 - h);
  ctx.lineTo(x + w - d, y + (w + d) * 0.5 - h);
  ctx.lineTo(x - d, y + d * 0.5 - h);
  ctx.closePath();
  ctx.fillStyle = topColor;
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(x - d, y + d * 0.5 - h);
  ctx.lineTo(x + w - d, y + (w + d) * 0.5 - h);
  ctx.lineTo(x + w - d, y + (w + d) * 0.5);
  ctx.lineTo(x - d, y + d * 0.5);
  ctx.closePath();
  ctx.fillStyle = leftColor;
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(x + w - d, y + (w + d) * 0.5 - h);
  ctx.lineTo(x + w, y + w * 0.5 - h);
  ctx.lineTo(x + w, y + w * 0.5);
  ctx.lineTo(x + w - d, y + (w + d) * 0.5);
  ctx.closePath();
  ctx.fillStyle = rightColor;
  ctx.fill();
}

function drawScene(t) {
  ctx.clearRect(0, 0, innerWidth, innerHeight);
  const cx = innerWidth * 0.5;
  const cy = innerHeight * 0.46;

  drawIsoBox(cx, cy, 150, 150, 16, "#334155", "#1e293b", "#0f172a");
  state.rooms.forEach((r, i) => {
    if (!r.unlocked) return;
    const ox = cx - 40 + i * 48;
    const oy = cy - 10 + i * 16;
    const h = 18 + Math.min(r.level, 25) * 1.4;
    drawIsoBox(ox, oy, 34, 34, h, "#38bdf8", "#0284c7", "#0369a1");
  });

  // Simple animated worker dot
  const wx = cx + Math.sin(t * 0.002) * 55;
  const wy = cy + 12 + Math.cos(t * 0.002) * 20;
  ctx.fillStyle = "#facc15";
  ctx.beginPath();
  ctx.arc(wx, wy, 5, 0, Math.PI * 2);
  ctx.fill();

  requestAnimationFrame(drawScene);
}
requestAnimationFrame(drawScene);

function renderHUD() {
  document.getElementById("lv").textContent = state.level;
  document.getElementById("cash").textContent = fmt(state.cash);
  document.getElementById("rate").textContent = `(+${fmt(incomePerSec())}/s)`;
  document.getElementById("coins").textContent = fmt(state.coins);
  document.getElementById("gems").textContent = fmt(state.gems);
}

function renderDrawer() {
  const drawer = document.getElementById("drawer");
  const body = document.getElementById("drawerBody");
  const title = document.getElementById("drawerTitle");
  title.textContent = activeTab.toUpperCase();
  body.innerHTML = "";

  if (activeTab === "office" || activeTab === "build") {
    state.rooms.forEach((r) => {
      const cost = (r.level + 1) * 5000;
      const row = document.createElement("div");
      row.className = "row";
      row.innerHTML = `<div><strong>${r.name}</strong><br><small>Lv ${r.level}/${r.maxLevel}</small></div>`;
      const btn = document.createElement("button");
      btn.textContent = r.unlocked ? (r.level >= r.maxLevel ? "MAX" : `Upgrade (${fmt(cost)})`) : "Unlock (FREE)";
      btn.disabled = r.unlocked && r.level >= r.maxLevel;
      btn.onclick = () => {
        if (!canAfford(cost)) return;
        r.unlocked = true;
        r.level = Math.min(r.maxLevel, r.level + 1);
        spend(cost);
        renderDrawer();
      };
      row.appendChild(btn);
      body.appendChild(row);
    });
  } else if (activeTab === "managers") {
    state.managers.forEach((m) => {
      const row = document.createElement("div");
      row.className = "row";
      row.innerHTML = `<div><strong>${m.name}</strong><br><small>${m.boost}x Speed</small></div>`;
      const btn = document.createElement("button");
      btn.textContent = m.hired ? "Active" : "Hire (FREE)";
      btn.disabled = m.hired;
      btn.onclick = () => {
        m.hired = true;
        spend(0);
        renderDrawer();
      };
      row.appendChild(btn);
      body.appendChild(row);
    });
  } else {
    const row = document.createElement("div");
    row.className = "row";
    row.innerHTML = `<div><strong>Free Sandbox Mode</strong><br><small>Instant max balances & zero-cost buys</small></div>`;
    const btn = document.createElement("button");
    btn.textContent = "Refill All";
    btn.onclick = () => {
      state.cash = 999999999;
      state.coins = 999999;
      state.gems = 999999;
      saveState();
      renderHUD();
    };
    row.appendChild(btn);
    body.appendChild(row);
  }
  drawer.classList.remove("hidden");
}

document.querySelectorAll(".dock button").forEach((btn) => {
  btn.onclick = () => {
    document.querySelectorAll(".dock button").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    activeTab = btn.dataset.tab;
    renderDrawer();
  };
});
document.getElementById("closeDrawer").onclick = () => document.getElementById("drawer").classList.add("hidden");
document.getElementById("maxBtn").onclick = () => {
  state.rooms.forEach((r) => { r.unlocked = true; r.level = r.maxLevel; });
  state.managers.forEach((m) => { m.hired = true; });
  state.cash = 999999999;
  state.coins = 999999;
  state.gems = 999999;
  saveState();
  renderHUD();
  renderDrawer();
};

setInterval(() => {
  state.cash += incomePerSec();
  saveState();
  renderHUD();
}, 1000);

renderHUD();
