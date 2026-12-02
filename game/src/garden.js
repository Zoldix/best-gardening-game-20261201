// Sunpatch Vale — logika kebun murni (tanpa DOM, tanpa canvas).
// Semua fungsi di sini bisa diuji dari Node; render.js hanya menggambar state ini.
import { CROPS, WEATHERS, UPGRADES, FEATS, QUESTS, cropById, weatherById, seasonForDay } from "./crops.js";

export const START_COINS = 30;
export const START_ENERGY = 10;
export const BED_COUNT = 12;
export const FERTILISER_COST = 3;
export const SEASON_DAYS = 7;

// Cuaca harian deterministik per hari, supaya permainan bisa diulang dan diuji.
function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function weatherForDay(day) {
  const r = mulberry32(day * 2654435761)();
  if (r < 0.3) return "sunny";
  if (r < 0.5) return "cloudy";
  if (r < 0.65) return "breeze";
  if (r < 0.85) return "rain";
  return "drizzle";
}

export function seasonIdForDay(day) {
  return seasonForDay(day).id;
}

export function hasUpgrade(g, id) {
  return g.upgrades.includes(id);
}

export function createGame() {
  const seeds = {};
  for (const c of CROPS) seeds[c.id] = 0;
  seeds.radish = 5;
  seeds.lettuce = 3;
  seeds.carrot = 2;
  seeds.wheat = 2;
  seeds.tomato = 1;
  seeds.onion = 1;
  return {
    day: 1,
    weather: weatherForDay(1),
    coins: START_COINS,
    energy: START_ENERGY,
    maxEnergy: START_ENERGY,
    beds: Array.from({ length: BED_COUNT }, () => ({ cropId: null, growth: 0, watered: false, fertilised: false })),
    seeds,
    produce: {},
    questsDone: [],
    upgrades: [],
    feats: [],
    stats: { planted: 0, harvested: 0, sold: 0, earned: 0, watered: 0, rainDays: 0, kindsPlanted: [], kindsHarvested: [] },
    log: ["Hari 1 — Selamat datang di Sunpatch Vale! Tanam lobak pertamamu."],
  };
}

function addKind(list, id) {
  if (!list.includes(id)) list.push(id);
}

function spendEnergy(g, n) {
  if (g.energy < n) return false;
  g.energy -= n;
  return true;
}

export function isRipe(bed) {
  if (!bed || !bed.cropId) return false;
  const crop = cropById(bed.cropId);
  return !!crop && bed.growth >= crop.days;
}

export function growthStage(bed) {
  if (!bed || !bed.cropId) return -1;
  const crop = cropById(bed.cropId);
  if (isRipe(bed)) return 4;
  const ratio = bed.growth / crop.days;
  if (ratio <= 0) return 0;
  if (ratio < 0.34) return 1;
  if (ratio < 0.67) return 2;
  return 3;
}

export function plantBed(g, index, cropId) {
  const bed = g.beds[index];
  const crop = cropById(cropId);
  if (!bed || !crop || bed.cropId) return false;
  if ((g.seeds[cropId] || 0) < 1) return false;
  if (!spendEnergy(g, 1)) return false;
  g.seeds[cropId] -= 1;
  bed.cropId = cropId;
  bed.growth = 0;
  bed.watered = false;
  bed.fertilised = false;
  g.stats.planted += 1;
  addKind(g.stats.kindsPlanted, cropId);
  g.log.push(`Menanam ${crop.name} di bedeng ${index + 1}.`);
  checkFeats(g);
  return true;
}

export function waterBed(g, index) {
  const bed = g.beds[index];
  if (!bed || !bed.cropId || bed.watered) return false;
  if (!spendEnergy(g, 1)) return false;
  bed.watered = true;
  g.stats.watered += 1;
  return true;
}

export function fertiliseBed(g, index) {
  const bed = g.beds[index];
  if (!bed || !bed.cropId || bed.fertilised) return false;
  const cost = hasUpgrade(g, "compostbin") ? 0 : FERTILISER_COST;
  if (g.coins < cost) return false;
  if (!spendEnergy(g, 1)) return false;
  g.coins -= cost;
  bed.fertilised = true;
  g.log.push(`Memupuk bedeng ${index + 1} (−${cost} koin).`);
  return true;
}

export function harvestBed(g, index) {
  const bed = g.beds[index];
  if (!bed || !isRipe(bed)) return false;
  if (!spendEnergy(g, 1)) return false;
  const crop = cropById(bed.cropId);
  const yieldCount = 1 + (hasUpgrade(g, "wheelbarrow") ? 1 : 0);
  g.produce[bed.cropId] = (g.produce[bed.cropId] || 0) + yieldCount;
  g.stats.harvested += yieldCount;
  addKind(g.stats.kindsHarvested, bed.cropId);
  g.log.push(`Panen ${yieldCount}× ${crop.name} dari bedeng ${index + 1}.`);
  bed.cropId = null;
  bed.growth = 0;
  bed.watered = false;
  bed.fertilised = false;
  checkFeats(g);
  return true;
}

export function clearBed(g, index) {
  const bed = g.beds[index];
  if (!bed || !bed.cropId || isRipe(bed)) return false;
  if (!spendEnergy(g, 1)) return false;
  bed.cropId = null;
  bed.growth = 0;
  bed.watered = false;
  bed.fertilised = false;
  g.log.push(`Membersihkan bedeng ${index + 1}.`);
  return true;
}

export function sellProduce(g) {
  let total = 0;
  let earned = 0;
  const bonus = hasUpgrade(g, "beehive") ? 1.25 : 1;
  for (const [id, count] of Object.entries(g.produce)) {
    if (!count) continue;
    const crop = cropById(id);
    if (!crop) continue;
    total += count;
    earned += Math.round(count * crop.sellPrice * bonus);
  }
  if (total === 0) return 0;
  g.produce = {};
  g.coins += earned;
  g.stats.sold += total;
  g.stats.earned += earned;
  g.log.push(`Menjual ${total} hasil panen, +${earned} koin.`);
  checkFeats(g);
  return total;
}

export function buySeed(g, cropId, qty = 1) {
  const crop = cropById(cropId);
  if (!crop || qty < 1) return false;
  const cost = crop.seedPrice * qty;
  if (g.coins < cost) return false;
  g.coins -= cost;
  g.seeds[cropId] = (g.seeds[cropId] || 0) + qty;
  g.log.push(`Membeli ${qty}× benih ${crop.name} (−${cost} koin).`);
  return true;
}

export function questReady(g, quest) {
  if (g.questsDone.includes(quest.id)) return false;
  if (g.day >= quest.deadlineDay) return false;
  return Object.entries(quest.need).every(([id, n]) => (g.produce[id] || 0) >= n);
}

export function deliverQuest(g, questId) {
  const quest = QUESTS.find((q) => q.id === questId);
  if (!quest) return false;
  if (!questReady(g, quest)) return false;
  for (const [id, n] of Object.entries(quest.need)) g.produce[id] -= n;
  g.coins += quest.reward.coins || 0;
  for (const [id, n] of Object.entries(quest.reward.seeds || {})) {
    g.seeds[id] = (g.seeds[id] || 0) + n;
  }
  g.questsDone.push(quest.id);
  g.log.push(`Quest selesai: ${quest.title} (+${quest.reward.coins || 0} koin).`);
  checkFeats(g);
  return true;
}

export function buyUpgrade(g, id) {
  const up = UPGRADES.find((u) => u.id === id);
  if (!up || hasUpgrade(g, id)) return false;
  if (g.coins < up.cost) return false;
  g.coins -= up.cost;
  g.upgrades.push(id);
  if (id === "bigbag") {
    g.maxEnergy += 5;
    g.energy += 5;
  }
  g.log.push(`Upgrade dibeli: ${up.name} (−${up.cost} koin).`);
  return true;
}

function growBed(g, bed) {
  if (!bed.cropId) return;
  const crop = cropById(bed.cropId);
  const weather = weatherById(g.weather);
  const watered = bed.watered || hasUpgrade(g, "sprinkler") || weather.autoWater;
  let gain = (watered ? 1 : 0) + (bed.fertilised ? 1 : 0);
  if (watered && hasUpgrade(g, "goldencan")) gain += 0.5;
  gain *= weather.mult;
  const inSeason = crop.seasons.includes(seasonIdForDay(g.day));
  if (!inSeason && !hasUpgrade(g, "greenhouse")) gain *= 0.5;
  bed.growth += gain;
}

export function endDay(g) {
  const weather = weatherById(g.weather);
  if (weather.id === "rain" || weather.id === "drizzle") g.stats.rainDays += 1;
  for (const bed of g.beds) {
    growBed(g, bed);
    bed.watered = false;
  }
  g.day += 1;
  g.weather = weatherForDay(g.day);
  const bonus = hasUpgrade(g, "rainbarrel") && weather.id === "rain" ? 1 : 0;
  g.energy = g.maxEnergy + bonus;
  const season = seasonForDay(g.day);
  g.log.push(`Fajar hari ke-${g.day} — musim ${season.name}, cuaca ${weatherById(g.weather).name}.`);
  if (g.log.length > 40) g.log = g.log.slice(-40);
  checkFeats(g);
  return g.day;
}

const FEAT_TESTS = {
  firstsprout: (g) => g.stats.planted >= 1,
  firstharvest: (g) => g.stats.harvested >= 1,
  firstsale: (g) => g.stats.sold >= 1,
  firstquest: (g) => g.questsDone.length >= 1,
  rainwalker: (g) => g.stats.rainDays >= 1,
  rotator: (g) => g.stats.kindsPlanted.length >= 5,
  collector: (g) => g.stats.kindsHarvested.length >= 8,
  sunbloom: (g) => g.stats.kindsHarvested.includes("sunbloom"),
  merchant: (g) => g.stats.earned >= 200,
  quester: (g) => g.questsDone.length >= 3,
  bumper: (g) => g.stats.harvested >= 25,
  veteran: (g) => g.day >= 29,
};

export function checkFeats(g) {
  for (const feat of FEATS) {
    if (g.feats.includes(feat.id)) continue;
    const test = FEAT_TESTS[feat.id];
    if (test && test(g)) {
      g.feats.push(feat.id);
      g.log.push(`Feat terbuka: ${feat.name}!`);
    }
  }
}
