// Sunpatch Vale — pengikat utama: state, alat, klik bedeng, panel, staging screenshot.
// ?shot=1..4 menyiapkan adegan untuk screenshot; tanpa itu permainan berjalan normal.
import {
  createGame, plantBed, waterBed, fertiliseBed, harvestBed, sellProduce,
  buySeed, deliverQuest, buyUpgrade, endDay, isRipe, clearBed,
} from "./garden.js";
import { CROPS, seasonForDay, weatherById, cropById } from "./crops.js";
import { drawGarden, drawToolBadge, renderQuestPanel, renderShedPanel, renderHarvestPanel } from "./render.js";
import { sfx } from "./audio.js";

const params = new URLSearchParams(window.location.search);
const shotParam = Number.parseInt(params.get("shot") || "", 10);
const shot = Number.isInteger(shotParam) && shotParam >= 1 && shotParam <= 4 ? shotParam : 0;

const canvas = document.getElementById("garden");
const ctx = canvas.getContext("2d");
const msgEl = document.getElementById("msg");
const hudEl = document.getElementById("hud");
const calEl = document.getElementById("calendar");
const seedBarEl = document.getElementById("seedbar");
const shopEl = document.getElementById("seedshop");
const questEl = document.getElementById("quests");
const shedEl = document.getElementById("shed");
const harvestEl = document.getElementById("harvest");
const logEl = document.getElementById("log");

let game = createGame();
let tool = "water";
let selectedSeed = "radish";
let msgTimer = 0;

const TOOLS = [
  { id: "plant", label: "✿ Tanam", key: "1" },
  { id: "water", label: "💧 Siram", key: "2" },
  { id: "fertilise", label: "🌱 Pupuk", key: "3" },
  { id: "harvest", label: "🧺 Panen", key: "4" },
  { id: "clear", label: "🧹 Bersihkan", key: "5" },
];

function geom() {
  const cols = 4, rows = 3;
  const mx = 18, my = 30, gx = 14, gy = 14;
  const w = Math.floor((canvas.width - mx * 2 - gx * (cols - 1)) / cols);
  const h = Math.floor((canvas.height - my - 26 - gy * (rows - 1)) / rows);
  const out = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      out.push({ x: mx + c * (w + gx), y: my + r * (h + gy), w, h });
    }
  }
  return out;
}

function say(text, ok = true) {
  msgEl.textContent = text;
  msgEl.className = ok ? "ok" : "err";
  window.clearTimeout(msgTimer);
  msgTimer = window.setTimeout(() => { msgEl.textContent = ""; }, 2600);
}

function renderHUD() {
  const season = seasonForDay(game.day);
  const weather = weatherById(game.weather);
  const dayInSeason = ((game.day - 1) % 7) + 1;
  hudEl.innerHTML =
    `<span>📅 Hari <b>${game.day}</b>/28</span>` +
    `<span>🌿 Musim <b>${season.name}</b> (hari ${dayInSeason}/7)</span>` +
    `<span>${weather.icon} <b>${weather.name}</b></span>` +
    `<span>⚡ Energi <b>${game.energy}/${game.maxEnergy}</b></span>` +
    `<span>🪙 Koin <b>${game.coins}</b></span>` +
    `<span>🏅 Feats <b>${game.feats.length}/12</b></span>` +
    `<span>✅ Quest <b>${game.questsDone.length}/8</b></span>`;
  // Kalender 28 hari: 4 musim × 7 hari, hari ini ditandai.
  let cal = "";
  for (let d = 1; d <= 28; d++) {
    const s = seasonForDay(d);
    cal += `<span class="cal-day ${d === game.day ? "today" : ""}" style="--sc:${s.color}" title="Hari ${d} — ${s.name}">${d}</span>`;
  }
  calEl.innerHTML = cal;
}

function renderSeedBar() {
  seedBarEl.innerHTML = CROPS.filter((c) => (game.seeds[c.id] || 0) > 0)
    .map((c) => `<button class="seed ${selectedSeed === c.id ? "sel" : ""}" data-seed="${c.id}">
      <span class="dot" style="background:${c.color}"></span>${c.name} ×${game.seeds[c.id]}</button>`)
    .join("") || `<span class="qtext">Tidak ada benih — beli di Toko Benih.</span>`;
  seedBarEl.querySelectorAll("button[data-seed]").forEach((b) => {
    b.addEventListener("click", () => { selectedSeed = b.getAttribute("data-seed"); tool = "plant"; syncTools(); renderAll(); });
  });
}

function renderShop() {
  shopEl.innerHTML = `<h3>🌱 Toko Benih</h3>` + CROPS.map((c) =>
    `<div class="shop-row"><span class="dot" style="background:${c.color}"></span>
     <span class="sname">${c.name}</span><span class="qtext">${c.days} hari · ${c.seasons.join("/")}</span>
     <span>${c.seedPrice} koin</span>
     <button data-buy="${c.id}" ${game.coins >= c.seedPrice ? "" : "disabled"}>Beli</button>
     <span class="have">punya ${game.seeds[c.id] || 0}</span></div>`).join("");
  shopEl.querySelectorAll("button[data-buy]").forEach((b) => {
    b.addEventListener("click", () => {
      if (buySeed(game, b.getAttribute("data-buy"), 1)) { sfx.coin(); say(`Benih ${cropById(b.getAttribute("data-buy")).name} dibeli.`); }
      else { sfx.error(); say("Koin tidak cukup.", false); }
      renderAll();
    });
  });
}

function renderLog() {
  logEl.innerHTML = game.log.slice(-8).map((l) => `<div>${l}</div>`).join("");
}

function renderAll() {
  renderHUD();
  renderSeedBar();
  renderShop();
  renderQuestPanel(questEl, game, (qid) => {
    if (deliverQuest(game, qid)) { sfx.quest(); say("Quest selesai! Hadiah diterima."); }
    else { sfx.error(); say("Quest belum bisa diantar.", false); }
    renderAll();
  });
  renderShedPanel(shedEl, game, (uid) => {
    if (buyUpgrade(game, uid)) { sfx.coin(); say("Upgrade dibeli!"); }
    else { sfx.error(); say("Upgrade tidak bisa dibeli.", false); }
    renderAll();
  });
  renderHarvestPanel(harvestEl, game, () => {
    const sold = sellProduce(game);
    if (sold > 0) { sfx.coin(); say(`Terjual ${sold} hasil panen.`); }
    else { sfx.error(); say("Tidak ada yang dijual.", false); }
    renderAll();
  });
  renderLog();
}

function syncTools() {
  document.querySelectorAll("#toolbar button[data-tool]").forEach((b) => {
    b.classList.toggle("sel", b.getAttribute("data-tool") === tool);
  });
}

function paint() {
  drawGarden(ctx, game, geom(), performance.now());
  drawToolBadge(ctx, tool, 12, 8);
}

function applyTool(index) {
  const bed = game.beds[index];
  let done = false;
  let label = "";
  if (tool === "plant") {
    if (!bed.cropId) { done = plantBed(game, index, selectedSeed); label = `Menanam ${cropById(selectedSeed).name}.`; }
    else { say("Bedeng sudah terisi.", false); sfx.error(); renderAll(); return; }
  } else if (tool === "water") { done = waterBed(game, index); label = "Menyiram bedeng."; }
  else if (tool === "fertilise") { done = fertiliseBed(game, index); label = "Memupuk bedeng."; }
  else if (tool === "harvest") {
    if (bed.cropId && isRipe(bed)) { done = harvestBed(game, index); label = "Panen!"; }
    else { say("Belum ada yang matang di sini.", false); sfx.error(); renderAll(); return; }
  } else if (tool === "clear") { done = clearBed(game, index); label = "Bedeng dibersihkan."; }
  if (done) {
    if (tool === "plant") sfx.plant();
    else if (tool === "water") sfx.water();
    else if (tool === "harvest") sfx.harvest();
    else sfx.coin();
    say(label);
  } else {
    sfx.error();
    say(tool === "plant" ? "Tidak bisa menanam: benih habis atau energi habis." : "Tidak bisa: energi habis atau bedeng tidak cocok.", false);
  }
  renderAll();
}

canvas.addEventListener("click", (e) => {
  const rect = canvas.getBoundingClientRect();
  const x = ((e.clientX - rect.left) / rect.width) * canvas.width;
  const y = ((e.clientY - rect.top) / rect.height) * canvas.height;
  const g = geom();
  for (let i = 0; i < g.length; i++) {
    if (x >= g[i].x && x <= g[i].x + g[i].w && y >= g[i].y && y <= g[i].y + g[i].h) {
      applyTool(i);
      return;
    }
  }
});

document.querySelectorAll("#toolbar button[data-tool]").forEach((b) => {
  b.addEventListener("click", () => { tool = b.getAttribute("data-tool"); syncTools(); paint(); });
});

document.getElementById("endday").addEventListener("click", () => {
  endDay(game);
  sfx.dawn();
  say(`Fajar hari ke-${game.day}. Cuaca: ${weatherById(game.weather).name}.`);
  renderAll();
});

document.getElementById("mute").addEventListener("click", (e) => {
  const m = sfx.toggleMute();
  e.target.textContent = m ? "🔇 Suara mati" : "🔊 Suara hidup";
});

window.addEventListener("keydown", (e) => {
  const t = TOOLS.find((x) => x.key === e.key);
  if (t) { tool = t.id; syncTools(); paint(); }
  if (e.key === "e" || e.key === "E") document.getElementById("endday").click();
  if (e.key === "m" || e.key === "M") document.getElementById("mute").click();
});

// ---- Staging screenshot: ?shot=1..4 ----

function setBed(i, cropId, growth, watered = false, fertilised = false) {
  game.beds[i] = { cropId, growth, watered, fertilised };
}

function stageShot(n) {
  if (n === 1) {
    // Kebun pertengahan musim: 5 tahap tumbuh sekaligus, gembor di tangan.
    // Hari ke-9: q1 sudah selesai (tampil "Selesai", bukan "Kedaluwarsa").
    game.day = 9;
    game.weather = "sunny";
    game.coins = 86;
    game.energy = 8;
    tool = "water";
    selectedSeed = "tomato";
    game.questsDone = ["q1"];
    game.feats = ["firstsprout", "firstharvest", "firstquest"];
    setBed(0, "radish", 3, true);
    setBed(1, "lettuce", 1, true);
    setBed(2, "tomato", 3, true);
    setBed(3, "corn", 1);
    setBed(4, "pumpkin", 3, false, true);
    setBed(5, "sunbloom", 6, true);
    setBed(6, "carrot", 2, true);
    setBed(7, "wheat", 2);
    setBed(8, "strawberry", 5, true);
    setBed(9, "melon", 4);
    setBed(10, "cabbage", 5, false, true);
    setBed(11, "onion", 0);
    game.produce = { radish: 2, lettuce: 1 };
    game.log.push("Hari ke-10 — kebun sedang subur-suburnya.");
  } else if (n === 2) {
    // Papan quest: q1 siap diantar (3 lobak di tangan, sebelum hari ke-6).
    game.day = 4;
    game.weather = "cloudy";
    game.coins = 41;
    game.energy = 7;
    tool = "plant";
    setBed(0, "radish", 2, true);
    setBed(1, "radish", 2, true);
    setBed(2, "lettuce", 1, true);
    setBed(3, "carrot", 1);
    game.produce = { radish: 3 };
    game.log.push("Tessa menunggu 3 lobak — quest siap diantar!");
    questEl.classList.add("spotlight");
  } else if (n === 3) {
    // Shed: upgrade + feats terlihat.
    game.day = 14;
    game.weather = "rain";
    game.coins = 320;
    game.energy = 10;
    tool = "harvest";
    game.upgrades = ["goldencan", "bigbag"];
    game.maxEnergy = 15;
    game.energy = 15;
    game.feats = ["firstsprout", "firstharvest", "firstsale", "rainwalker", "rotator"];
    game.questsDone = ["q1", "q2"];
    setBed(0, "pumpkin", 5, true);
    setBed(1, "tomato", 4, true);
    setBed(2, "corn", 5);
    setBed(3, "sunbloom", 6, true);
    game.produce = { tomato: 2, corn: 1 };
    shedEl.classList.add("spotlight");
  } else if (n === 4) {
    // Momen panen raya akhir musim.
    game.day = 24;
    game.weather = "sunny";
    game.coins = 150;
    game.energy = 9;
    tool = "harvest";
    setBed(0, "pumpkin", 7, true);
    setBed(1, "melon", 7, true);
    setBed(2, "tomato", 5);
    setBed(3, "corn", 6, true);
    setBed(4, "sunbloom", 6);
    setBed(5, "cabbage", 5, true);
    setBed(6, "strawberry", 5);
    setBed(7, "potato", 5, true);
    game.produce = { pumpkin: 1, melon: 1, tomato: 3 };
    game.stats.harvested = 18;
    game.questsDone = ["q1", "q2", "q3"];
    game.log.push("Panen raya! Labu dan melon sudah matang.");
    harvestEl.classList.add("spotlight");
  }
  renderAll();
  // Scroll setelah panel terisi: panel kosong tingginya kecil sehingga
  // scrollIntoView sebelum render tidak menggerakkan apa-apa.
  const focusEl = n === 2 ? questEl : n === 3 ? shedEl : n === 4 ? harvestEl : null;
  if (focusEl) {
    focusEl.scrollIntoView({ block: "start" });
    // Kembalikan dokumen ke atas: hanya panel samping yang boleh bergeser,
    // supaya judul + HUD + kalender musim tetap terlihat di screenshot.
    window.scrollTo(0, 0);
  }
}

syncTools();
if (shot) {
  stageShot(shot);
  let painted = 0;
  (function paintShot() {
    paint();
    painted += 1;
    if (painted < 2) requestAnimationFrame(paintShot);
    else window.__shotReady = true;
  })();
} else {
  renderAll();
  (function frame() {
    requestAnimationFrame(frame);
    paint();
  })();
}
