// Sunpatch Vale — menggambar kebun ke canvas + panel DOM (quest, shed, panen, almanac).
// Hanya memakai method 2D dasar supaya aman diuji dengan ctx stub Node.
import { CROPS, cropById, NPCS, QUESTS, UPGRADES, FEATS, seasonForDay, weatherById } from "./crops.js";
import { isRipe, growthStage, questReady } from "./garden.js";

function npcName(id) {
  const n = NPCS.find((x) => x.id === id);
  return n ? n.name : id;
}

function leaf(ctx, x, y, rx, ry, rot, color) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
}

function fruit(ctx, x, y, r, color) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x - r * 0.3, y - r * 0.3, r * 0.3, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(255,255,255,0.45)";
  ctx.fill();
}

// Gambar satu tanaman. (x, y) = titik tanah tempat batang berpijak. stage 0..4.
export function drawCrop(ctx, crop, stage, x, y) {
  if (!crop) return;
  const s = Math.max(0, Math.min(4, stage | 0));
  const stem = crop.leaf;
  if (s === 0) {
    fruit(ctx, x - 6, y - 2, 2.5, "#d8c49a");
    fruit(ctx, x + 5, y - 3, 2.5, "#c9b183");
    fruit(ctx, x, y - 1, 2.5, "#d8c49a");
    return;
  }
  // Batang.
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x, y - 14 - s * 7);
  ctx.strokeStyle = stem;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.lineWidth = 1;
  if (s >= 1) {
    leaf(ctx, x - 8, y - 10, 7, 3.5, -0.6, stem);
    leaf(ctx, x + 8, y - 12, 7, 3.5, 0.6, stem);
  }
  if (s >= 2) {
    leaf(ctx, x - 10, y - 20, 8, 4, -0.8, stem);
    leaf(ctx, x + 10, y - 22, 8, 4, 0.8, stem);
  }
  if (s >= 3) {
    leaf(ctx, x - 9, y - 30, 9, 4.5, -0.7, stem);
    leaf(ctx, x + 9, y - 32, 9, 4.5, 0.7, stem);
    fruit(ctx, x - 5, y - 34, 3, crop.color);
    fruit(ctx, x + 6, y - 30, 3, crop.color);
  }
  if (s >= 4) {
    leaf(ctx, x - 12, y - 34, 10, 5, -0.7, stem);
    leaf(ctx, x + 12, y - 36, 10, 5, 0.7, stem);
    fruit(ctx, x - 8, y - 40, 7, crop.color);
    fruit(ctx, x + 8, y - 44, 7, crop.color);
    fruit(ctx, x, y - 48, 8, crop.color);
    // Bunga kecil khas tanaman matang.
    fruit(ctx, x, y - 56, 3, "#fff3b0");
  }
}

function roundRectPath(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

// Gambar seluruh kebun. geom = array 12 {x,y,w,h} posisi bedeng di canvas.
export function drawGarden(ctx, game, geom, time) {
  const W = ctx.canvas.width;
  const H = ctx.canvas.height;
  const t = time || 0;
  ctx.clearRect(0, 0, W, H);
  // Langit.
  const sky = ctx.createLinearGradient(0, 0, 0, H * 0.55);
  sky.addColorStop(0, "#bfe6f5");
  sky.addColorStop(1, "#e8f7d9");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H * 0.55);
  // Matahari + awan.
  fruit(ctx, W - 70, 52, 26, "#ffd94d");
  ctx.fillStyle = "rgba(255,255,255,0.9)";
  ctx.beginPath();
  ctx.ellipse(120 + (t % 4000) * 0.01, 46, 34, 13, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(300, 70, 26, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  // Bukit jauh.
  ctx.beginPath();
  ctx.moveTo(0, H * 0.55);
  ctx.quadraticCurveTo(W * 0.3, H * 0.38, W * 0.62, H * 0.55);
  ctx.quadraticCurveTo(W * 0.85, H * 0.46, W, H * 0.55);
  ctx.closePath();
  ctx.fillStyle = "#9ccb6b";
  ctx.fill();
  // Tanah kebun.
  ctx.fillStyle = "#7a9e57";
  ctx.fillRect(0, H * 0.55, W, H * 0.45);
  ctx.fillStyle = "#6b8f4c";
  ctx.fillRect(0, H * 0.55, W, 6);

  for (let i = 0; i < geom.length && i < game.beds.length; i++) {
    const g = geom[i];
    const bed = game.beds[i];
    // Bedeng tanah.
    roundRectPath(ctx, g.x, g.y, g.w, g.h, 10);
    ctx.fillStyle = bed.cropId ? "#6b4a2f" : "#7d5a38";
    ctx.fill();
    ctx.strokeStyle = "#5a3d24";
    ctx.lineWidth = 2;
    ctx.stroke();
    // Garis garu tanah.
    ctx.strokeStyle = "rgba(0,0,0,0.18)";
    ctx.lineWidth = 1;
    for (let r = 1; r <= 3; r++) {
      ctx.beginPath();
      ctx.moveTo(g.x + 8, g.y + (g.h * r) / 4);
      ctx.lineTo(g.x + g.w - 8, g.y + (g.h * r) / 4);
      ctx.stroke();
    }
    // Nomor bedeng.
    ctx.fillStyle = "rgba(255,255,255,0.75)";
    ctx.font = "bold 11px sans-serif";
    ctx.textAlign = "left";
    ctx.fillText(String(i + 1), g.x + 6, g.y + 14);
    if (bed.cropId) {
      const crop = cropById(bed.cropId);
      const stage = growthStage(bed);
      const cx = g.x + g.w / 2;
      const base = g.y + g.h - 16;
      drawCrop(ctx, crop, stage, cx - 18, base);
      drawCrop(ctx, crop, stage, cx + 18, base - 4);
      drawCrop(ctx, crop, stage, cx, base - 8);
      // Tetes air bila baru disiram.
      if (bed.watered) {
        fruit(ctx, g.x + g.w - 14, g.y + 16, 5, "#5aa9e6");
        fruit(ctx, g.x + g.w - 24, g.y + 22, 3.5, "#7cc0f0");
      }
      // Kilau bila matang.
      if (isRipe(bed)) {
        ctx.fillStyle = "#ffe45e";
        ctx.font = "bold 13px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("✦ SIAP PANEN ✦", cx, g.y + 16);
      }
      // Bilah tumbuh.
      const ratio = Math.min(1, bed.growth / crop.days);
      ctx.fillStyle = "rgba(0,0,0,0.35)";
      ctx.fillRect(g.x + 10, g.y + g.h - 10, g.w - 20, 5);
      ctx.fillStyle = ratio >= 1 ? "#ffd94d" : "#8fce5a";
      ctx.fillRect(g.x + 10, g.y + g.h - 10, (g.w - 20) * ratio, 5);
      // Nama tanaman.
      ctx.fillStyle = "#fff";
      ctx.font = "11px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(crop.name, cx, g.y + g.h - 14);
    } else {
      ctx.fillStyle = "rgba(255,255,255,0.55)";
      ctx.font = "italic 12px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("bedeng kosong", g.x + g.w / 2, g.y + g.h / 2);
    }
  }

  // Pita info bawah: hari, musim, cuaca.
  const season = seasonForDay(game.day);
  const weather = weatherById(game.weather);
  ctx.fillStyle = "rgba(20,40,20,0.72)";
  ctx.fillRect(0, H - 26, W, 26);
  ctx.fillStyle = "#fff";
  ctx.font = "bold 13px sans-serif";
  ctx.textAlign = "left";
  ctx.fillText(
    `Hari ${game.day} · Musim ${season.name} (hari ke-${((game.day - 1) % 7) + 1}/7) · ${weather.icon} ${weather.name} · ⚡ ${game.energy}/${game.maxEnergy} · 🪙 ${game.coins}`,
    12, H - 8,
  );
}

// Gembor di tangan: lencana alat yang sedang dipilih, digambar di pojok canvas.
export function drawToolBadge(ctx, tool, x, y) {
  const label = { plant: "✿ Tanam", water: "💧 Siram", fertilise: "🌱 Pupuk", harvest: "🧺 Panen", clear: "🧹 Bersihkan" }[tool] || tool;
  ctx.fillStyle = "rgba(20,40,20,0.8)";
  roundRectPath(ctx, x, y, 150, 30, 8);
  ctx.fill();
  ctx.fillStyle = "#ffe45e";
  ctx.font = "bold 13px sans-serif";
  ctx.textAlign = "left";
  ctx.fillText(label, x + 10, y + 20);
}

// ---- Panel DOM ----

function esc(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
}

export function renderQuestPanel(el, g, onDeliver) {
  let html = `<h3>📋 Papan Quest — Tetangga Vale</h3>`;
  for (const q of QUESTS) {
    const done = g.questsDone.includes(q.id);
    const ready = questReady(g, q);
    const expired = !done && g.day >= q.deadlineDay;
    const needText = Object.entries(q.need)
      .map(([id, n]) => `${n}× ${esc(cropById(id).name)}`)
      .join(" + ");
    const haveText = Object.entries(q.need)
      .map(([id, n]) => `${Math.min(g.produce[id] || 0, n)}/${n}`)
      .join(", ");
    html += `<div class="quest ${done ? "done" : expired ? "expired" : ready ? "ready" : ""}">
      <b>${esc(q.title)}</b> — ${esc(npcName(q.npc))}<br>
      <span class="qtext">${esc(q.text)}</span><br>
      Butuh: ${needText} <span class="have">(${haveText})</span> · Tenggat: hari ke-${q.deadlineDay}<br>
      Hadiah: ${q.reward.coins} koin${q.reward.seeds ? " + benih " + Object.entries(q.reward.seeds).map(([id, n]) => `${n}× ${esc(cropById(id).name)}`).join(", ") : ""}<br>
      ${done ? "✅ Selesai" : expired ? "⌛ Kedaluwarsa" : ready ? `<button data-quest="${q.id}">Antar hasil ✓</button>` : "⏳ Belum cukup hasil"}
    </div>`;
  }
  el.innerHTML = html;
  el.querySelectorAll("button[data-quest]").forEach((b) => {
    b.addEventListener("click", () => onDeliver(b.getAttribute("data-quest")));
  });
}

export function renderShedPanel(el, g, onBuy) {
  let html = `<h3>🏡 Garden Shed — Upgrade</h3>`;
  for (const u of UPGRADES) {
    const owned = g.upgrades.includes(u.id);
    const afford = g.coins >= u.cost;
    html += `<div class="upgrade ${owned ? "owned" : ""}">
      <b>${esc(u.name)}</b> — ${u.cost} koin<br>
      <span class="qtext">${esc(u.desc)}</span><br>
      ${owned ? "✅ Dimiliki" : `<button data-upgrade="${u.id}" ${afford ? "" : "disabled"}>Beli</button>`}
    </div>`;
  }
  html += `<h3>🏅 Almanac — Feats (${g.feats.length}/12)</h3><div class="feats">`;
  for (const f of FEATS) {
    const got = g.feats.includes(f.id);
    html += `<div class="feat ${got ? "got" : ""}">${got ? "🏅" : "○"} <b>${esc(f.name)}</b> — ${esc(f.desc)}</div>`;
  }
  html += `</div>`;
  el.innerHTML = html;
  el.querySelectorAll("button[data-upgrade]").forEach((b) => {
    b.addEventListener("click", () => onBuy(b.getAttribute("data-upgrade")));
  });
}

export function renderHarvestPanel(el, g, onSell) {
  const entries = Object.entries(g.produce).filter(([, n]) => n > 0);
  let html = `<h3>🧺 Panen &amp; Pasar</h3>`;
  if (entries.length === 0) {
    html += `<p class="qtext">Belum ada hasil panen. Tanam, siram, lalu petik saat matang.</p>`;
  } else {
    let total = 0;
    for (const [id, n] of entries) {
      const crop = cropById(id);
      const value = n * crop.sellPrice;
      total += value;
      html += `<div class="produce"><span class="dot" style="background:${crop.color}"></span> ${esc(crop.name)} × ${n} — ${value} koin</div>`;
    }
    html += `<p>Total jual: <b>${total} koin</b> <button id="sell-all">Jual semua</button></p>`;
  }
  html += `<h3>🌱 Benih</h3><div class="seeds">`;
  for (const c of CROPS) {
    if (!(g.seeds[c.id] > 0)) continue;
    html += `<div class="produce"><span class="dot" style="background:${c.color}"></span> ${esc(c.name)} × ${g.seeds[c.id] || 0}</div>`;
  }
  html += `</div>`;
  el.innerHTML = html;
  const btn = el.querySelector("#sell-all");
  if (btn) btn.addEventListener("click", () => onSell());
}
