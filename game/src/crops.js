// Sunpatch Vale — data konten: tanaman, cuaca, upgrade, feats, quest, NPC.
// Semua angka di sini adalah data murni; logikanya hidup di garden.js.
export const SEASONS = [
  { id: "spring", name: "Semi", days: 7, color: "#7ec850", blurb: "Hujan ringan, tanah gembur." },
  { id: "summer", name: "Panas", days: 7, color: "#f2b234", blurb: "Matahari penuh, tanaman haus." },
  { id: "autumn", name: "Gugur", days: 7, color: "#d97b2f", blurb: "Angin sejuk, panen labu." },
  { id: "winter", name: "Dingin", days: 7, color: "#7fb2d9", blurb: "Embun beku, tanaman lambat." },
];

export const CROPS = [
  { id: "radish", name: "Lobak", seedPrice: 2, sellPrice: 8, days: 3, seasons: ["spring", "autumn"], color: "#e2543e", leaf: "#3f9142", blurb: "Cepat panen, andalan awal musim." },
  { id: "lettuce", name: "Selada", seedPrice: 3, sellPrice: 9, days: 3, seasons: ["spring", "summer"], color: "#8fce5a", leaf: "#5da83c", blurb: "Daun renyah, suka cuaca sejuk." },
  { id: "carrot", name: "Wortel", seedPrice: 3, sellPrice: 10, days: 4, seasons: ["spring", "autumn"], color: "#ef7d1a", leaf: "#4c9a3f", blurb: "Akar manis dari tanah gembur." },
  { id: "wheat", name: "Gandum", seedPrice: 2, sellPrice: 7, days: 4, seasons: ["spring", "summer", "autumn"], color: "#e3c05a", leaf: "#b99b3a", blurb: "Tumbuh di hampir semua musim." },
  { id: "tomato", name: "Tomat", seedPrice: 5, sellPrice: 16, days: 5, seasons: ["summer"], color: "#d93829", leaf: "#3d7a33", blurb: "Butuh matahari penuh musim panas." },
  { id: "strawberry", name: "Stroberi", seedPrice: 7, sellPrice: 22, days: 5, seasons: ["spring", "summer"], color: "#e83e6b", leaf: "#3f8f3a", blurb: "Manis, tapi rewel soal musim." },
  { id: "cabbage", name: "Kubis", seedPrice: 4, sellPrice: 13, days: 5, seasons: ["autumn", "winter"], color: "#7fb069", leaf: "#5b8a48", blurb: "Makin dingin, makin padat." },
  { id: "potato", name: "Kentang", seedPrice: 4, sellPrice: 12, days: 5, seasons: ["autumn", "winter"], color: "#c9a86a", leaf: "#4c8a3f", blurb: "Panen diam-diam di bawah tanah." },
  { id: "onion", name: "Bawang", seedPrice: 3, sellPrice: 10, days: 4, seasons: ["spring", "autumn"], color: "#e8dcc8", leaf: "#5da83c", blurb: "Lapisan demi lapisan kesabaran." },
  { id: "corn", name: "Jagung", seedPrice: 6, sellPrice: 18, days: 6, seasons: ["summer"], color: "#f2c230", leaf: "#4c9a3f", blurb: "Menjulang tinggi di musim panas." },
  { id: "sunbloom", name: "Bunga Matahari", seedPrice: 9, sellPrice: 30, days: 6, seasons: ["spring", "summer"], color: "#f7b500", leaf: "#3f7a33", blurb: "Mahkota lembah, kebanggaan Vale." },
  { id: "eggplant", name: "Terong", seedPrice: 6, sellPrice: 19, days: 6, seasons: ["summer"], color: "#7a4a9e", leaf: "#4c7a3f", blurb: "Ungu mengilap, favorit juru masak." },
  { id: "melon", name: "Melon", seedPrice: 8, sellPrice: 26, days: 7, seasons: ["summer"], color: "#9ccb3b", leaf: "#3f8f3a", blurb: "Besar, berat, dan manis sekali." },
  { id: "pumpkin", name: "Labu", seedPrice: 7, sellPrice: 24, days: 7, seasons: ["autumn"], color: "#e8721c", leaf: "#3f7a33", blurb: "Raja musim gugur, lambat tapi besar." },
];

export const WEATHERS = [
  { id: "sunny", name: "Cerah", mult: 1, autoWater: false, icon: "☀", desc: "Matahari penuh, pertumbuhan normal." },
  { id: "cloudy", name: "Berawan", mult: 1, autoWater: false, icon: "☁", desc: "Langit kelabu, pertumbuhan normal." },
  { id: "breeze", name: "Berangin", mult: 1, autoWater: false, icon: "≋", desc: "Angin sepoi, daun bergoyang." },
  { id: "rain", name: "Hujan", mult: 1.5, autoWater: true, icon: "☂", desc: "Hujan deras: bedeng tersiram sendiri, tumbuh lebih cepat." },
  { id: "drizzle", name: "Gerimis", mult: 1.25, autoWater: true, icon: "💧", desc: "Gerimis halus: bedeng lembap, tumbuh sedikit lebih cepat." },
];

export const UPGRADES = [
  { id: "goldencan", name: "Gembor Emas", cost: 120, desc: "Siram lebih dalam: bedeng yang disiram tumbuh +0,5 per hari." },
  { id: "bigbag", name: "Tas Benih Besar", cost: 60, desc: "Energi harian +5. Bawa lebih banyak, kerja lebih lama." },
  { id: "sprinkler", name: "Penyiram Otomatis", cost: 200, desc: "Setiap fajar, semua bedeng bertanaman tersiram sendiri." },
  { id: "compostbin", name: "Tong Kompos", cost: 80, desc: "Pupuk jadi gratis selamanya." },
  { id: "greenhouse", name: "Rumah Kaca", cost: 250, desc: "Tanaman tumbuh normal di luar musimnya." },
  { id: "wheelbarrow", name: "Gerobak Sorong", cost: 150, desc: "Setiap panen menghasilkan +1 buah." },
  { id: "beehive", name: "Sarang Lebah", cost: 180, desc: "Lebah penyerbuk: harga jual panen +25%." },
  { id: "rainbarrel", name: "Tong Hujan", cost: 90, desc: "Menampung hujan: hari hujan memberi +1 energi." },
];

export const FEATS = [
  { id: "firstsprout", name: "Tunas Pertama", desc: "Tanam benih pertamamu di lembah." },
  { id: "firstharvest", name: "Panen Perdana", desc: "Petik hasil pertamamu." },
  { id: "firstsale", name: "Jualan Pertama", desc: "Jual hasil panen pertamamu di pasar." },
  { id: "firstquest", name: "Tangan Terbuka", desc: "Selesaikan satu permintaan tetangga." },
  { id: "rainwalker", name: "Penari Hujan", desc: "Bertahan melewati satu hari hujan." },
  { id: "rotator", name: "Perotasi Tanaman", desc: "Tanam 5 jenis tanaman berbeda." },
  { id: "collector", name: "Kolektor Lembah", desc: "Panen 8 jenis tanaman berbeda." },
  { id: "sunbloom", name: "Mahkota Vale", desc: "Panen satu Bunga Matahari." },
  { id: "merchant", name: "Saudagar Kecil", desc: "Raih total 200 koin dari penjualan." },
  { id: "quester", name: "Sahabat Tetangga", desc: "Selesaikan 3 permintaan tetangga." },
  { id: "bumper", name: "Panen Raya", desc: "Panen total 25 buah." },
  { id: "veteran", name: "Veteran Empat Musim", desc: "Bertahan sampai hari ke-29, melewati empat musim." },
];

export const NPCS = [
  { id: "tessa", name: "Tessa", role: "Tukang Roti", line: "Roti hangat butuh sayur segar, Nak." },
  { id: "bram", name: "Bram Tua", role: "Mantan Petani", line: "Tanah ini mengenal tangan yang sabar." },
  { id: "marigold", name: "Marigold", role: "Tabib Herbal", line: "Setiap daun punya cerita dan khasiat." },
  { id: "pip", name: "Pip", role: "Anak Lembah", line: "Aku mau stroberi yang paling merah!" },
  { id: "lark", name: "Janda Lark", role: "Peternak Lebah", line: "Lebahku suka bunga, aku suka madu." },
];

export const QUESTS = [
  { id: "q1", npc: "tessa", title: "Lobak untuk Roti", need: { radish: 3 }, reward: { coins: 25, seeds: { lettuce: 2 } }, deadlineDay: 6, text: "Tessa butuh 3 lobak segar untuk sup rotinya, sebelum hari ke-6." },
  { id: "q2", npc: "pip", title: "Selada Si Kecil", need: { lettuce: 2 }, reward: { coins: 20, seeds: { carrot: 2 } }, deadlineDay: 10, text: "Pip ingin 2 selada renyah untuk bekal pikniknya." },
  { id: "q3", npc: "lark", title: "Wortel untuk Madu", need: { carrot: 3 }, reward: { coins: 30, seeds: { wheat: 3 } }, deadlineDay: 12, text: "Janda Lark menukar madu dengan 3 wortel manis." },
  { id: "q4", npc: "bram", title: "Labu Musim Gugur", need: { pumpkin: 1 }, reward: { coins: 40, seeds: { onion: 2 } }, deadlineDay: 15, text: "Bram Tua menantangmu: 1 labu besar sebelum hari ke-15." },
  { id: "q5", npc: "marigold", title: "Tomat & Jagung", need: { tomato: 2, corn: 1 }, reward: { coins: 50, seeds: { strawberry: 1 } }, deadlineDay: 16, text: "Marigold meracik ramuan musim panas dari 2 tomat dan 1 jagung." },
  { id: "q6", npc: "tessa", title: "Mahkota untuk Roti", need: { sunbloom: 1 }, reward: { coins: 45, seeds: { wheat: 2 } }, deadlineDay: 18, text: "Tessa ingin menghias roti festival dengan 1 Bunga Matahari." },
  { id: "q7", npc: "pip", title: "Stroberi Merah", need: { strawberry: 2 }, reward: { coins: 55, seeds: { melon: 1 } }, deadlineDay: 21, text: "Pip bermimpi tentang 2 stroberi paling merah di lembah." },
  { id: "q8", npc: "bram", title: "Panen Terakhir", need: { melon: 1, pumpkin: 1 }, reward: { coins: 80, seeds: { eggplant: 1 } }, deadlineDay: 28, text: "Bram Tua menutup musim: 1 melon dan 1 labu sebelum hari ke-28." },
];

export function cropById(id) {
  return CROPS.find((c) => c.id === id) || null;
}

export function weatherById(id) {
  return WEATHERS.find((w) => w.id === id) || WEATHERS[0];
}

export function seasonForDay(day) {
  return SEASONS[Math.floor((day - 1) / 7) % 4];
}
