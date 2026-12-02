// Sunpatch Vale — bunyi WebAudio sederhana, tanpa file suara.
// Semua bunyi dibuat dari osilator; aman dipanggil sebelum interaksi (diam bila belum diizinkan).
let ctx = null;
let muted = false;

function audio() {
  if (typeof window === "undefined") return null;
  if (!ctx) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    } catch {
      return null;
    }
  }
  if (ctx.state === "suspended") ctx.resume().catch(() => {});
  return ctx;
}

function tone(freq, dur, type = "sine", vol = 0.12, when = 0, slideTo = null) {
  if (muted) return;
  const ac = audio();
  if (!ac) return;
  try {
    const t0 = ac.currentTime + when;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain).connect(ac.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  } catch {
    // Audio gagal: permainan tetap jalan tanpa bunyi.
  }
}

export const sfx = {
  plant() { tone(320, 0.12, "triangle", 0.12); tone(480, 0.1, "triangle", 0.08, 0.05); },
  water() { tone(600, 0.25, "sine", 0.07, 0, 240); tone(500, 0.2, "sine", 0.05, 0.08, 300); },
  harvest() { tone(523, 0.1, "triangle", 0.12); tone(659, 0.1, "triangle", 0.12, 0.07); tone(784, 0.16, "triangle", 0.12, 0.14); },
  coin() { tone(988, 0.09, "square", 0.05); tone(1319, 0.18, "square", 0.05, 0.07); },
  dawn() { tone(262, 0.3, "sine", 0.09); tone(330, 0.3, "sine", 0.09, 0.12); tone(392, 0.4, "sine", 0.09, 0.24); },
  error() { tone(160, 0.18, "sawtooth", 0.06); },
  quest() { tone(440, 0.12, "triangle", 0.1); tone(554, 0.12, "triangle", 0.1, 0.1); tone(659, 0.2, "triangle", 0.1, 0.2); },
  toggleMute() { muted = !muted; return muted; },
  isMuted() { return muted; },
};
