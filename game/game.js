'use strict';
const $ = id => document.getElementById(id);

/* ---------- text ---------- */
const TEXT = {
  vi: {
    levels: 'Chọn màn', undo: 'Lùi', restart: 'Làm lại', solve: 'Giải hộ', stop: 'Dừng', thinking: 'Đang tính', ad: 'xem QC', help: 'Cách chơi', credits: 'Nguồn tài nguyên',
    close: 'Đã hiểu', cleared: 'Xong kho!', again: 'Chơi lại', next: 'Màn tiếp', done: 'Về danh sách',
    pitch: 'Đẩy thùng vào ô đánh dấu. Một robot không đủ thì gọi cả đội.',
    play: n => `Chơi màn ${n}`, level: n => `Màn ${n}`, count: (n, par) => `${n} bước / tối ưu ${par}`,
    result: (n, par, best) => n === par ? `${n} bước, không thể ngắn hơn.` : `${n} bước. Tối ưu là ${par}. Kỷ lục của bạn: ${best}.`,
    helped: 'Robot tự giải nên chỉ được 1 sao. Tự làm lại để lấy đủ 3 sao nhé.', solving: n => `Robot tự giải, còn ${n} bước. Đi một bước bất kỳ để giành lại quyền điều khiển.`,
    rewound: n => `Thế này là bế tắc rồi. Lùi ${n} bước rồi giải tiếp.`,
    offer: 'Hết lượt giải hộ', offerText: 'Xem một quảng cáo để nhận thêm 1 lượt.', watch: 'Xem quảng cáo', no: 'Để sau', noAd: 'Chưa có quảng cáo hoặc bạn đã đóng sớm. Thử lại sau nhé.',
    testAd: 'Quảng cáo thử nghiệm', testAdText: 'Quảng cáo thật sẽ hiện ở đây khi game được nối với mạng quảng cáo.', wait: n => `Nhận lượt sau ${n} giây`, claim: 'Nhận 1 lượt',
    sound: on => `Âm thanh: ${on ? 'bật' : 'tắt'}`, other: 'English',
    locked: 'chưa mở', stars: n => `${n} sao`, robot: n => `Robot ${n}`,
    chapters: [['Ca sáng', 'Một robot, học cách đẩy.'], ['Ca chiều', 'Hai robot, chuyền thùng cho nhau.'], ['Ca đêm', 'Ba robot, không ai được đứng yên.']],
    tips: { 0: 'Vuốt, chạm vào ô hoặc dùng phím mũi tên để đẩy thùng vào ô cam.', 1: 'Chỉ đẩy được, không kéo được. Đừng để thùng kẹt vào góc.', team: 'Chạm vào robot hoặc bấm Tab để đổi robot. Không robot nào làm một mình được.' },
    rules: ['Đưa mọi thùng vào ô đánh dấu. Thùng đúng chỗ sẽ chuyển màu xanh.', 'Robot chỉ đẩy, không kéo, và mỗi lần chỉ đẩy một thùng.', 'Tường, nước và robot khác đều chặn đường.', 'Mỗi ô đi được tính một bước. Đi đúng số bước tối ưu được 3 sao.', 'Bí quá thì bấm Giải hộ: robot tự giải tiếp từ thế cờ hiện tại, kể cả khi đã bế tắc.', 'Cảm ứng: vuốt để đi, chạm ô để tự đi tới, chạm robot để chọn.', 'Bàn phím: mũi tên hoặc WASD, Tab đổi robot, Z lùi, R làm lại, H giải hộ, Esc thoát.', 'Tay cầm: D-pad đi, A đổi robot, B lùi, Y giải hộ, Start thoát.'],
  },
  en: {
    levels: 'Levels', undo: 'Undo', restart: 'Restart', solve: 'Solve it', stop: 'Stop', thinking: 'Thinking', ad: 'watch ad', help: 'How to play', credits: 'Credits',
    close: 'Got it', cleared: 'Yard cleared!', again: 'Play again', next: 'Next level', done: 'Back to levels',
    pitch: 'Push every crate onto its mark. When one robot is not enough, use the whole crew.',
    play: n => `Play level ${n}`, level: n => `Level ${n}`, count: (n, par) => `${n} steps / best ${par}`,
    result: (n, par, best) => n === par ? `${n} steps. It cannot be done in fewer.` : `${n} steps. The shortest is ${par}. Your record: ${best}.`,
    helped: 'The robots solved it, so 1 star. Play it yourself for all 3.', solving: n => `The robots are solving it: ${n} steps left. Make any move to take back control.`,
    rewound: n => `That was a dead end. Going back ${n} steps, then solving.`,
    offer: 'No solves left', offerText: 'Watch one ad to get 1 more solve.', watch: 'Watch ad', no: 'Not now', noAd: 'No ad was available, or it was closed early. Try again later.',
    testAd: 'Test ad', testAdText: 'A real ad appears here once the game is connected to an ad network.', wait: n => `Solve ready in ${n}`, claim: 'Take 1 solve',
    sound: on => `Sound: ${on ? 'on' : 'off'}`, other: 'Tiếng Việt',
    locked: 'locked', stars: n => `${n} stars`, robot: n => `Robot ${n}`,
    chapters: [['Morning shift', 'One robot. Learn to push.'], ['Late shift', 'Two robots. Pass crates along.'], ['Night shift', 'Three robots. Nobody idles.']],
    tips: { 0: 'Swipe, tap a tile or use the arrow keys to push the crate onto the orange mark.', 1: 'You can push but never pull. Keep crates out of corners.', team: 'Tap a robot or press Tab to switch. Neither can do this alone.' },
    rules: ['Get every crate onto a mark. A crate in place turns green.', 'Robots push, never pull, and only one crate at a time.', 'Walls, water and other robots block the way.', 'Each tile walked is one step. Match the shortest route for 3 stars.', 'Stuck? Solve it finishes the level from wherever you are, even from a dead end.', 'Touch: swipe to move, tap a tile to walk there, tap a robot to pick it.', 'Keyboard: arrows or WASD, Tab switches robot, Z undo, R restart, H solve, Esc quits.', 'Gamepad: D-pad moves, A switches robot, B undo, Y solve, Start quits.'],
  },
};

/* ---------- saved progress ---------- */
const KEY = 'crate-crew';
const save = { lang: (navigator.language || 'en').startsWith('vi') ? 'vi' : 'en', sound: true, best: {}, stars: {}, solves: 1 }; // one free solve per player
try { Object.assign(save, JSON.parse(localStorage.getItem(KEY))); } catch { /* storage blocked: play without saving */ }
const store = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { /* same */ } };
const T = () => TEXT[save.lang];
const idOf = i => LEVELS[i].map.join('/'); // survives reordering levels in an update
const starsOf = i => save.stars[idOf(i)] || 0;
const crewOf = i => LEVELS[i].map.join('').match(/[@+]/g).length;
const isOpen = i => LEVELS.filter((_, k) => k < i && !starsOf(k)).length <= 2; // two may be skipped

/* ---------- sound: synthesised, no files ---------- */
let audio;
function beep(freq, time = 0.08, { type = 'square', at = 0, to = freq, gain = 0.05 } = {}) {
  if (!save.sound) return;
  audio ??= new (window.AudioContext || window.webkitAudioContext)();
  audio.resume();
  const t = audio.currentTime + at, o = audio.createOscillator(), g = audio.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t); o.frequency.exponentialRampToValueAtTime(to, t + time);
  g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.0001, t + time);
  o.connect(g).connect(audio.destination); o.start(t); o.stop(t + time);
}
const SOUND = {
  walk: () => beep(190 + Math.random() * 30, 0.04, { gain: 0.02 }),
  push: () => beep(120, 0.11, { type: 'triangle', to: 70, gain: 0.16 }),
  bump: () => beep(80, 0.06, { gain: 0.04 }),
  pick: () => beep(520, 0.05, { to: 700 }),
  undo: () => beep(340, 0.07, { to: 220, gain: 0.03 }),
  drop: () => { beep(523, 0.09); beep(784, 0.14, { at: 0.08 }); },
  win: () => [523, 659, 784, 1047, 1319].forEach((f, i) => beep(f, 0.16, { at: 0.1 + i * 0.09 })),
};

/* ---------- sprites ---------- */
const PX = 16;
const tiles = new Image();
tiles.src = 'assets/tiles.png';
const TILE = { // column, row in tiles.png
  wallFront: [0, 0], wallFrontShade: [1, 0], wallTop: [2, 0], wallRust: [2, 1], goal: [3, 0], goalDone: [4, 0],
  grass: [0, 1], grassShade: [1, 1], bank: [0, 2], bankShade: [1, 2], water: [0, 3], waterShade: [1, 3], waterEdge: [4, 4],
  bridgeAcross: [2, 2], bridgeDown: [2, 3], crate: [1, 4], crateOld: [0, 4], crateDone: [2, 4],
};
const INK = { k: '#313543', K: '#341d27', g: '#575e6f', G: '#757d90', L: '#a4aaaa', a: '#d05721', e: '#ffe9a8' };
const PAINT = [ // light, body, shade: one paint job per robot
  { l: '#f7c469', c: '#f0a53b', d: '#d78632' }, { l: '#7fd0dc', c: '#3aa3bd', d: '#25709d' }, { l: '#ffffff', c: '#d4d4d4', d: '#a4aaaa' }];
const HATS = [ // each robot also has its own silhouette, so colour is never the only cue
  ['.......aa.......', '.......kk.......'], ['...kk......kk...', '...kck....kck...'], ['................', '.....kaaaak.....']];
const BODY = {
  down: ['....kkkkkkkk....', '...kllllllcck...', '...klKKKKKKck...', '...kcKeKKeKck...', '...kcKeKKeKdk...', '...kcKKKKKKdk...', '....kkkkkkkk....',
    '..kkkllcccdkkk..', '.kGkkcccccdkkGk.', '.kgkkcLLLcdkkgk.', '.kGkkcddddddkGk.', '.kgkkkkkkkkkkgk.', '.kkk........kkk.'],
  up: ['....kkkkkkkk....', '...kllllllcck...', '...klccccccck...', '...kcckkkkcdk...', '...kccccccddk...', '...kcckkkkddk...', '....kkkkkkkk....',
    '..kkkllcccdkkk..', '.kGkkcgggcdkkGk.', '.kgkkcgggcdkkgk.', '.kGkkcddddddkGk.', '.kgkkkkkkkkkkgk.', '.kkk........kkk.'],
  right: ['....kkkkkkkk....', '...kllllllcck...', '...klccKKKKKk...', '...kcccKKeKKk...', '...kcccKKeKKk...', '...kccdKKKKKk...', '....kkkkkkkk....',
    '....kllcccdk....', '...kclcccccdk...', '..kkkkkkkkkkkk..', '.kGgGgGgGgGgGgk.', '.kgkkgkkgkkgkGk.', '..kkkkkkkkkkkk..'],
};
const SPRITES = PAINT.map((paint, i) => {
  const colours = { ...INK, ...paint };
  const draw = (rows, flip, step) => {
    const c = Object.assign(document.createElement('canvas'), { width: PX, height: PX }), g = c.getContext('2d');
    [...HATS[i], ...rows].forEach((row, y) => [...row].forEach((ch, x) => {
      if (ch === '.') return;
      if (step && y > 9) ch = { g: 'G', G: 'g' }[ch] || ch; // treads roll
      g.fillStyle = colours[ch]; g.fillRect(flip ? PX - 1 - x : x, y, 1, 1);
    }));
    return c;
  };
  return [BODY.up, BODY.right, BODY.down, BODY.right].map((rows, d) => [draw(rows, d === 3, 0), draw(rows, d === 3, 1)]);
});

/* ---------- rules ---------- */
let level, W, H, solid, goals, land; // fixed for the level
let known, unlocked; // position -> next move: on the stored shortest route / on routes the player has paid for
let robots, crates, facing, active, past, helped, won;
let glide = null, queue = [], auto = false, rewind = 0, thinking = false;
const step = d => [-W, 1, W, -1][d];
const keyOf = p => [...p.crates].sort((a, b) => a - b) + '|' + [...p.robots].sort((a, b) => a - b);
const key = () => keyOf({ crates, robots });
const free = c => !solid[c] && !crates.includes(c) && !robots.includes(c);
const solved = () => crates.every(c => goals.has(c));

function reset() {
  const cells = LEVELS[level].map.join('');
  const all = chars => [...cells].flatMap((c, i) => chars.includes(c) ? [i] : []);
  robots = all('@+'); crates = all('$*'); goals = new Set(all('.+*'));
  facing = robots.map(() => 2); active = 0; past = []; helped = won = false; glide = null; queue = []; auto = false; rewind = 0; sparks = []; ring = null;
}
/** Moves robot r one tile, or returns false. The rules live here and nowhere else. */
function apply(r, d) {
  const from = robots[r], to = from + step(d), crate = crates.indexOf(to);
  facing[r] = d;
  if (crate >= 0 ? !free(to + step(d)) : !free(to)) return false;
  past.push({ r, d, crate });
  robots[r] = to;
  if (crate >= 0) crates[crate] = to + step(d);
  return true;
}
function load(i) {
  level = i; W = LEVELS[i].map[0].length; H = LEVELS[i].map.length;
  const cells = LEVELS[i].map.join('');
  solid = [...cells].map(c => c === '#');
  // Looks only: blocks that stick out between grass tiles are drawn as water, the rest as wall.
  land = solid.map((s, c) => {
    if (!s) return 'floor';
    const edge = c % W === 0 || c % W === W - 1 || c < W || c >= W * (H - 1);
    return !edge && [-1, 1, -W, W].filter(n => !solid[c + n]).length > 1 ? 'water' : '';
  });
  land = land.map((v, c) => v || ([-W - 1, -W, -W + 1, -1, 1, W - 1, W, W + 1].some(n => land[c + n] && Math.abs((c + n) % W - c % W) < 2) ? 'wall' : ''));
  brain?.terminate(); brain = null; thinking = false;
  reset(); known = new Map(); unlocked = new Map();
  const at = [...robots], moves = LEVELS[i].solution.match(/../g).map(([r, d]) => {
    const cell = at[r]; at[r] += step('urdl'.indexOf(d));
    return [cell, 'urdl'.indexOf(d)];
  });
  trace({ robots, crates }, moves, known);
}

/* ---------- actions ---------- */
const calm = matchMedia('(prefers-reduced-motion: reduce)');
function animate(items, time) { glide = { items, start: performance.now(), time: calm.matches ? 0 : time }; }
function move(d) {
  if (won) return;
  const r = active, from = robots[r];
  if (!apply(r, d)) { SOUND.bump(); queue = []; animate([{ robot: r, from, to: from, bump: d }], 90); return; }
  const { crate } = past.at(-1), items = [{ robot: r, from, to: robots[r] }];
  if (crate >= 0) {
    items.push({ crate, from: robots[r], to: crates[crate] });
    if (goals.has(crates[crate])) { SOUND.drop(); burst(crates[crate]); } else SOUND.push();
    dust(from, d, 6, ['#ceb164', '#94703a', '#bc8d44']);
  } else { SOUND.walk(); dust(from, d, 2, ['#7b9d25', '#3a6426']); }
  animate(items, crate >= 0 ? 130 : 95);
  if (solved()) win();
  refresh();
}
function press(d) {
  if (thinking) return;
  if (auto || rewind) { auto = false; rewind = 0; queue = []; refresh(); }
  if (glide) { if (queue.length < 2) queue.push(d); } else move(d);
}
function undo() {
  if (won || thinking || !past.length) return;
  auto = false; rewind = 0;
  const { r, d, crate } = past.pop(), at = robots[r];
  queue = []; active = r; facing[r] = d; robots[r] = at - step(d);
  const items = [{ robot: r, from: at, to: robots[r] }];
  if (crate >= 0) { items.push({ crate, from: crates[crate], to: at }); crates[crate] = at; }
  SOUND.undo(); animate(items, 60); refresh();
}
function pick(r) { if (won || auto || thinking || r >= robots.length || r === active) return; active = r; queue = []; SOUND.pick(); refresh(); }
function restart() { if (thinking) return; SOUND.undo(); reset(); refresh(); }
function walkTo(cell) {
  if (thinking) return;
  if (auto || rewind) { auto = false; rewind = 0; return refresh(); }
  const r = robots.indexOf(cell);
  if (r >= 0) return pick(r);
  const near = [0, 1, 2, 3].find(d => robots[active] + step(d) === cell);
  if (near !== undefined) return press(near);
  const back = new Map([[robots[active], null]]);
  for (const [c] of back) for (let d = 0; d < 4; d++) {
    const n = c + step(d);
    if (free(n) && !back.has(n)) back.set(n, [c, d]);
  }
  if (!back.has(cell) || glide) return;
  queue = [];
  for (let at = back.get(cell); at; at = back.get(at[0])) queue.unshift(at[1]);
  move(queue.shift());
}
function win() {
  won = true; queue = []; auto = false;
  const n = past.length, { par } = LEVELS[level], id = idOf(level);
  const stars = Math.min(helped ? 1 : 3, n === par ? 3 : n <= par * 1.25 ? 2 : 1);
  if (!helped) save.best[id] = Math.min(save.best[id] || Infinity, n);
  save.stars[id] = Math.max(starsOf(level), stars);
  store(); SOUND.win(); confetti();
  $('stars').innerHTML = starRow(stars);
  $('stars').setAttribute('aria-label', T().stars(stars));
  $('result').textContent = helped ? T().helped : T().result(n, par, save.best[id]);
  $('next').textContent = level + 1 < LEVELS.length ? T().next : T().done;
  setTimeout(() => { if (won && !$('game').hidden) $('win').showModal(); }, calm.matches ? 100 : 750);
}

/* ---------- solve it for me ---------- */
/** Records at every position along a list of moves: [robot cell, direction, moves left]. */
function trace(from, moves, into) {
  const p = { robots: [...from.robots], crates: [...from.crates] };
  for (const [i, [cell, d]] of moves.entries()) {
    into.set(keyOf(p), [cell, d, moves.length - i]);
    const to = cell + step(d), crate = p.crates.indexOf(to);
    p.robots[p.robots.indexOf(cell)] = to;
    if (crate >= 0) p.crates[crate] = to + step(d);
  }
}
/** Every position of this attempt, start first. */
function positions() {
  const p = { robots: [...robots], crates: [...crates] }, all = [{ ...p }];
  for (const { r, d, crate } of [...past].reverse()) {
    p.robots = p.robots.map((c, i) => i === r ? c - step(d) : c);
    p.crates = p.crates.map((c, i) => i === crate ? c - step(d) : c);
    all.unshift({ ...p });
  }
  return all;
}
let brain = null;
function think(job) {
  return new Promise((done, fail) => {
    brain ??= new Worker(URL.createObjectURL(new Blob([`${solveCrates};${rescue};onmessage = e => postMessage(rescue(e.data))`])));
    brain.onmessage = e => done(e.data); brain.onerror = fail;
    brain.postMessage(job);
  }).catch(() => { brain = null; return rescue(job); }); // no workers here: think on the page itself
}
async function solveForMe() {
  if (won || thinking) return;
  if (auto || rewind) { auto = false; rewind = 0; return refresh(); }
  queue = [];
  let note;
  if (!unlocked.has(key())) { // a route that was paid for stays free to resume
    const attempt = known, gone = () => known !== attempt || $('game').hidden; // the player may leave while we wait
    if (save.solves < 1) {
      if (await choice($('offer')) !== 'yes') return;
      thinking = true; refresh();
      const earned = await showRewardedAd();
      if (earned) { save.solves++; store(); }
      if (gone()) return;
      thinking = false;
      if (!earned) return refresh(T().noAd);
    }
    const trail = positions();
    let plan = known.has(key()) ? { back: 0 } : null;
    if (!plan) {
      thinking = true; refresh();
      plan = await think({ yard: { w: W, solid, goals: [...goals] }, positions: trail });
      if (gone()) return;
      thinking = false;
    }
    plan ??= { back: past.length }; // the stored route always works from the start
    save.solves--; store();
    if (plan.moves) trace(trail[trail.length - 1 - plan.back], plan.moves, unlocked);
    else for (const [k, v] of known) unlocked.set(k, v);
    rewind = plan.back;
    if (rewind) note = T().rewound(rewind);
  }
  helped = auto = true;
  refresh(note);
}
function autoStep() {
  if (rewind) { const left = rewind - 1; undo(); auto = true; rewind = left; return refresh($('tip').textContent); }
  const next = unlocked.get(key());
  if (!next) { auto = false; return refresh(); }
  active = robots.indexOf(next[0]); move(next[1]);
}

/* ---------- rewarded ads: the only place that knows about ad networks ---------- */
const choice = dialog => new Promise(done => {
  dialog.returnValue = ''; dialog.showModal();
  dialog.addEventListener('close', () => done(dialog.returnValue), { once: true });
});
/** Resolves to true only when the player has earned the reward. */
function showRewardedAd() {
  const portal = window.CrazyGames?.SDK; // loaded by the CrazyGames build only, see PUBLISH.md
  if (!portal) return testAd();
  return new Promise(done => portal.ad.requestAd('rewarded', {
    adStarted: () => audio?.suspend(), adFinished: () => done(true), adError: () => done(false),
  }));
}
/** Stand-in until a real network is connected: same promise, same rule about closing early. */
async function testAd() {
  const button = $('claim');
  let left = 5;
  const tick = () => { button.disabled = left > 0; button.textContent = left > 0 ? T().wait(left) : T().claim; left--; };
  tick(); const timer = setInterval(tick, 1000), answer = await choice($('ad'));
  clearInterval(timer);
  return answer === 'yes';
}

/* ---------- particles ---------- */
let sparks = [], ring = null;
const spray = (x, y, vx, vy, c, { life = 600, size = 2, fall = 70 } = {}) => { if (!calm.matches) sparks.push({ x, y, vx, vy, c, life, size, fall, born: performance.now() }); };
const centre = cell => [(cell % W + .5) * PX, ((cell / W | 0) + .5) * PX];
const any = (a, b) => a + Math.random() * (b - a);
function burst(cell) {
  const [x, y] = centre(cell);
  ring = { x, y, born: performance.now() };
  for (let i = 0; i < 16; i++) { const a = Math.random() * 7, v = any(14, 40); spray(x, y, Math.cos(a) * v, Math.sin(a) * v - 18, ['#7b9d25', '#f0a53b', '#fff6e4'][i % 3]); }
}
function dust(cell, d, count, colours) {
  const [x, y] = centre(cell), back = [[0, 1], [-1, 0], [0, -1], [1, 0]][d];
  for (let i = 0; i < count; i++) spray(x + back[0] * 4 + any(-4, 4), y + 5 + back[1] * 3, back[0] * any(6, 20) + any(-6, 6), back[1] * 8 - any(4, 14), colours[i % colours.length], { life: any(220, 420), size: count > 2 ? 2 : 1, fall: 40 });
}
function confetti() {
  for (let i = 0; i < 90; i++) spray(any(0, W * PX), any(-50, -4), any(-8, 8), any(10, 45), ['#d05721', '#f0a53b', '#7b9d25', '#7fd0dc', '#fff6e4'][i % 5], { life: any(1100, 2200), fall: 30 });
}

/* ---------- drawing ---------- */
const board = $('board'), pen = board.getContext('2d');
let ground = null, scale = 1, left = 0, top_ = 0;
const tile = (g, name, x, y, h = PX) => g.drawImage(tiles, TILE[name][0] * PX, TILE[name][1] * PX, PX, h, x, y, PX, h);
const css = name => getComputedStyle(document.body).getPropertyValue(name).trim();
const REACH = 13; // length of the yard's drop shadow

/** Everything that never moves, painted once per level at one canvas pixel per art pixel. */
function paintGround() {
  const c = Object.assign(document.createElement('canvas'), { width: W * PX + REACH, height: H * PX + REACH + 4 });
  const g = c.getContext('2d'), at = (x, y) => x < 0 || y < 0 || x >= W || y >= H ? '' : land[y * W + x];
  const each = f => { for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (at(x, y)) f(x, y, at(x, y), REACH + x * PX, y * PX); };
  g.fillStyle = css('--shade');
  for (let i = 1; i <= REACH; i++) each((x, y, _, px, py) => g.fillRect(px - i, py + i + 4, PX, PX));
  each((x, y, kind, px, py) => {
    const n = at(x, y - 1), e = at(x + 1, y), s = at(x, y + 1), w = at(x - 1, y), dice = (x * 7 + y * 13 + level * 5) % 11;
    if (!s) tile(g, 'bank', px, py + PX, 4);
    if (kind === 'wall') tile(g, s === 'wall' ? 'wallTop' : dice < 2 ? 'wallRust' : e === 'wall' && at(x + 1, y + 1) === 'wall' ? 'wallFrontShade' : 'wallFront', px, py);
    else if (kind === 'water') tile(g, n === 'floor' ? (e === 'water' ? 'bank' : 'bankShade') : n === 'wall' ? 'waterEdge' : e === 'water' ? 'water' : 'waterShade', px, py);
    else if (n === 'water' && s === 'water') tile(g, 'bridgeAcross', px, py);
    else if (w === 'water' && e === 'water') tile(g, 'bridgeDown', px, py);
    else tile(g, e === 'wall' ? 'grassShade' : 'grass', px, py);
  });
  return c;
}
function resize() {
  const box = board.getBoundingClientRect(), dpr = window.devicePixelRatio || 1;
  board.width = Math.round(box.width * dpr); board.height = Math.round(box.height * dpr);
  // Whole multiples keep the pixels square.
  scale = Math.max(1, Math.floor(Math.min(board.width / (W * PX + REACH), board.height / (H * PX + REACH + 8), 7 * dpr)));
  left = Math.round((board.width - (W * PX - REACH) * scale) / 2);
  top_ = Math.round((board.height - (H * PX + REACH - 4) * scale) / 2);
}
/** Soft pixel blob, reused for cloud shadows. */
const CLOUD = (() => {
  const c = Object.assign(document.createElement('canvas'), { width: 92, height: 44 }), g = c.getContext('2d');
  g.fillStyle = '#313543';
  for (const [x, y, r] of [[22, 26, 15], [42, 18, 17], [62, 25, 16], [77, 30, 11], [44, 31, 13]]) for (let dy = -r; dy < r; dy++) { const half = Math.round(Math.sqrt(r * r - dy * dy)); g.fillRect(x - half, y + dy, half * 2, 1); }
  return c;
})();
const dark = document.createElement('canvas');
const noise = (a, b = 0) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5; return v - Math.floor(v); };
const still = () => calm.matches;

function drawWater(now) {
  for (let c = 0; c < land.length; c++) {
    if (land[c] !== 'water') continue;
    const x = c % W * PX, y = (c / W | 0) * PX;
    for (let i = 0; i < 3; i++) {
      const beat = now / 2600 + noise(c, i), t = beat % 1, seed = noise(c + i * 17, Math.floor(beat));
      const len = Math.round(Math.sin(t * Math.PI) * 5);
      if (len) { pen.fillStyle = i ? '#25859d' : '#7fd0dc'; pen.fillRect(x + 2 + Math.round(seed * 7 + t * 2), y + 5 + Math.floor(noise(seed, i) * 9), len, 1); }
    }
  }
}
function drawGoals(now) {
  for (const c of goals) {
    const x = c % W * PX, y = (c / W | 0) * PX, done = crates.includes(c);
    tile(pen, done ? 'goalDone' : 'goal', x, y);
    if (!done && !still()) { pen.fillStyle = `rgb(240 165 59 / ${0.12 + 0.12 * Math.sin(now / 380 + c)})`; pen.fillRect(x + 1, y + 1, 14, 14); }
  }
}
function drawRobot(g, i, dir, x, y, now, rolling) {
  g.fillStyle = 'rgb(49 53 67 / .35)'; g.fillRect(x + 1, y + 12, 14, 3);
  const idle = !rolling && !still() && (now / 420 + i * 1.3 | 0) % 4 === 0 ? 1 : 0; // breathing
  g.drawImage(SPRITES[i][dir][rolling ? (now / 60 | 0) % 2 : 0], x, y - 2 + idle);
  if (!still() && dir && (now + i * 900) % 3400 < 130) { // blink
    g.fillStyle = INK.K;
    for (const ex of [[], [9], [6, 9], [6]][dir]) g.fillRect(x + ex, y + 3 + idle, 1, 2);
  }
}
function drawSky(now, ox, oy, vw, vh) {
  const night = document.body.dataset.chapter === '3';
  if (!night && !still()) {
    pen.globalAlpha = 0.13; pen.globalCompositeOperation = 'source-atop'; // shadows fall on the yard only
    for (let i = 0; i < 2; i++) pen.drawImage(CLOUD, Math.round((now * 0.007 + i * (vw / 2 + 60)) % (vw + 110) - 100 + ox), Math.round(oy + vh * (0.12 + i * 0.42)));
    pen.globalAlpha = 1; pen.globalCompositeOperation = 'source-over';
    for (let i = 0; i < 2; i++) { // butterflies
      const t = now / 1000 + i * 40, x = W * PX * (0.5 + 0.42 * Math.sin(t * 0.31 + i * 2)), y = H * PX * (0.45 + 0.34 * Math.sin(t * 0.47 + i)) + Math.sin(t * 5) * 2;
      pen.fillStyle = i ? '#f7c469' : '#ffffff';
      const open = (now / 110 + i | 0) % 2;
      pen.fillRect(Math.round(x) - open, Math.round(y), 1, 2); pen.fillRect(Math.round(x) + 1 + open, Math.round(y), 1, 2);
      pen.fillStyle = INK.K; pen.fillRect(Math.round(x), Math.round(y), 1, 2);
    }
  }
  if (!night) return;
  // Night: a dark sheet with holes where there is light. One canvas pixel per art pixel.
  dark.width = Math.ceil(vw) + 2; dark.height = Math.ceil(vh) + 2;
  const g = dark.getContext('2d'), sx = Math.floor(ox), sy = Math.floor(oy);
  g.fillStyle = 'rgb(27 20 54 / .62)'; g.fillRect(0, 0, dark.width, dark.height);
  g.globalCompositeOperation = 'destination-out';
  const glow = (spots, r, a) => { // one path, so overlapping lights do not add up
    g.beginPath(); g.fillStyle = `rgb(0 0 0 / ${a})`;
    for (const [x, y] of spots) for (let dy = -r; dy < r; dy++) { const half = Math.round(Math.sqrt(r * r - dy * dy)); g.rect(Math.round(x - sx - half), Math.round(y - sy + dy), half * 2, 1); }
    g.fill();
  };
  const flies = still() ? [] : [0, 1, 2, 3, 4, 5, 6].map(i => { const t = now / 1000 + i * 9; return [W * PX * (0.5 + 0.5 * Math.sin(t * 0.23 + i * 1.7)), H * PX * (0.5 + 0.48 * Math.sin(t * 0.31 + i * 2.6)), 0.5 + 0.5 * Math.sin(t * 2.2 + i)]; });
  for (const [r, a] of [[46, .3], [34, .35], [23, .45]]) glow(lamps, r, a);
  for (const [r, a] of [[13, .3], [9, .35]]) glow([...goals].map(centre), r, a);
  pen.globalCompositeOperation = 'source-atop'; // darken the yard, not the page
  pen.drawImage(dark, sx, sy);
  pen.globalCompositeOperation = 'source-over';
  for (const [x, y, on] of flies) if (on > .3) { pen.fillStyle = `rgb(255 233 168 / ${on})`; pen.fillRect(Math.round(x), Math.round(y), 1, 1); }
}
let lamps = [], opened = 0;

function frame(now) {
  requestAnimationFrame(frame);
  pollPad(now);
  if (!$('home').hidden) return paintHero(still() ? 2600 : now);
  if (!ground) return;
  let k = 1;
  if (glide) {
    k = glide.time ? Math.min(1, (now - glide.start) / glide.time) : 1;
    if (k === 1 && queue.length) { glide = null; move(queue.shift()); k = 0; }
  }
  if (!glide && (auto || rewind) && now - opened > 300) { autoStep(); k = 0; }
  const spot = (kind, i, cell) => { // art-pixel position, mid-glide if it is moving
    const it = glide?.items.find(m => m[kind] === i);
    let x = cell % W * PX, y = (cell / W | 0) * PX;
    if (it?.bump !== undefined) { const b = Math.sin(k * Math.PI) * 2; x += [0, b, 0, -b][it.bump]; y += [-b, 0, b, 0][it.bump]; }
    else if (it) { x += (it.from % W - it.to % W) * PX * (1 - k); y += ((it.from / W | 0) - (it.to / W | 0)) * PX * (1 - k); }
    return [Math.round(x * scale) / scale, Math.round(y * scale) / scale];
  };
  pen.setTransform(1, 0, 0, 1, 0, 0);
  pen.imageSmoothingEnabled = false;
  pen.clearRect(0, 0, board.width, board.height);
  pen.setTransform(scale, 0, 0, scale, left, top_);
  pen.drawImage(ground, -REACH, 0);
  drawWater(still() ? 900 : now);
  drawGoals(now);
  const things = [...crates.map((c, i) => ({ crate: i, at: spot('crate', i, c), c })), ...robots.map((c, i) => ({ robot: i, at: spot('robot', i, c), c }))];
  things.sort((a, b) => a.at[1] - b.at[1]);
  lamps = [];
  for (const { crate, robot, at: [x, y], c } of things) {
    if (crate !== undefined) {
      const moving = glide?.items.some(m => m.crate === crate), done = goals.has(c) && !moving;
      const since = done && ring && Math.abs(ring.x - x - 8) + Math.abs(ring.y - y - 8) < 1 ? now - ring.born - 130 : 999;
      const squash = since < 200 && !still() ? Math.round(Math.sin(since / 200 * Math.PI) * 3) : 0; // it lands with weight
      const [col, row] = TILE[done ? 'crateDone' : (crate + level) % 3 ? 'crate' : 'crateOld'];
      pen.fillStyle = 'rgb(49 53 67 / .35)'; pen.fillRect(x, y + 13, 16, 3);
      pen.drawImage(tiles, col * PX, row * PX, PX, PX, x - squash / 2, y + squash, PX + squash, PX - squash);
      continue;
    }
    lamps.push([x + 8, y + 8]);
    const rolling = glide && k < 1 && glide.items.some(m => m.robot === robot), mine = robot === active && !won;
    if (mine) { // corner brackets under the robot you control
      pen.fillStyle = '#fff6e4';
      for (const [bx, by] of [[0, 0], [15, 0], [0, 15], [15, 15]]) { pen.fillRect(x + bx - (bx ? 3 : 0), y + by, 4, 1); pen.fillRect(x + bx, y + by - (by ? 3 : 0), 1, 4); }
    }
    const hop = won && !still() ? Math.abs(Math.sin(now / 130 + robot)) * 5 | 0 : 0;
    drawRobot(pen, robot, won ? 2 : facing[robot], x, y - hop, now, rolling);
  }
  if (ring) {
    const t = (now - ring.born - 130) / 380, r = 8 + Math.round(t * 9);
    if (t > 1) ring = null;
    else if (t > 0 && !still()) { pen.fillStyle = `rgb(255 246 228 / ${1 - t})`; for (const [x, y, w, h] of [[-r, -r, 2 * r, 1], [-r, r - 1, 2 * r, 1], [-r, -r, 1, 2 * r], [r - 1, -r, 1, 2 * r]]) pen.fillRect(ring.x + x, ring.y + y, w, h); }
  }
  const ox = -left / scale, oy = -top_ / scale, vw = board.width / scale, vh = board.height / scale;
  drawSky(now, ox, oy, vw, vh);
  sparks = sparks.filter(s => now - s.born < s.life);
  for (const s of sparks) { const t = (now - s.born) / 1000; pen.fillStyle = s.c; pen.fillRect(Math.round(s.x + s.vx * t), Math.round(s.y + s.vy * t + s.fall * t * t), s.size, s.size); }
  if (robots.length > 1 && !won) { // arrow over the active robot, above the night
    const [x, y] = spot('robot', active, robots[active]), b = still() ? 0 : (now / 260 | 0) % 2;
    for (const [w, colour, dy] of [[7, '#341d27', -9], [5, '#fff6e4', -8]]) { pen.fillStyle = colour; for (let i = 0; i <= w / 2; i++) pen.fillRect(x + 8 - w / 2 + i, y + dy + i - b, w - 2 * i, w === 7 ? 2 : 1); }
  }
  const wipe = (now - opened) / 480; // the yard is uncovered block by block
  if (wipe < 1 && !still()) {
    pen.fillStyle = css('--bg');
    for (let y = Math.floor(oy / PX); y * PX < oy + vh; y++) for (let x = Math.floor(ox / PX); x * PX < ox + vw; x++) {
      const far = Math.hypot(x + .5 - W / 2, y + .5 - H / 2) / Math.hypot(vw, vh) * 2 * PX, size = Math.ceil(PX * Math.min(1, Math.max(0, 1.6 + far - wipe * 2.8)));
      if (size) pen.fillRect(x * PX + (PX - size) / 2, y * PX + (PX - size) / 2, size, size);
    }
  }
  if (glide && k === 1) glide = null;
}

/** Title strip: two lanes of robots hauling crates in opposite directions. */
function paintHero(now) {
  const c = $('hero'), g = c.getContext('2d');
  g.clearRect(0, 0, c.width, c.height);
  g.fillStyle = css('--shade'); for (let i = 1; i <= 8; i++) g.fillRect(8 - i, 4 + i, 200, 64);
  for (let x = 0; x < 12; x++) {
    tile(g, x % 5 === 3 ? 'wallRust' : 'wallFront', 8 + x * PX, 4);
    for (const y of [20, 36]) tile(g, x === 5 || x === 6 ? 'goal' : 'grass', 8 + x * PX, y);
    tile(g, x > 3 && x < 8 ? 'bank' : 'wallFront', 8 + x * PX, 52);
  }
  g.save(); g.beginPath(); g.rect(20, 0, 168, 76); g.clip();
  const span = 208;
  for (const [i, lane, way, offset] of [[0, 20, 1, 0], [2, 20, 1, 104], [1, 36, -1, 60]]) {
    const run = (now * 0.021 + offset) % span, x = Math.round(way > 0 ? run - 8 : 200 - run), box = x + 15 * way;
    drawRobot(g, i, way > 0 ? 1 : 3, x, lane, now, !still());
    tile(g, box > 82 && box < 110 ? 'crateDone' : i ? 'crateOld' : 'crate', box, lane);
  }
  g.restore();
  for (const x of [8, 184]) { tile(g, 'wallTop', x, 4); tile(g, 'wallTop', x, 20); tile(g, 'wallTop', x, 36); }
}

/* ---------- screens ---------- */
const starRow = n => [1, 2, 3].map(i => `<svg class="${i <= n ? 'on' : ''}" aria-hidden="true"><use href="#star"/></svg>`).join('');
function refresh(note) {
  const { tips } = T(), first = LEVELS.findIndex((_, i) => crewOf(i) > 1), running = auto || rewind > 0, paid = unlocked.has(key());
  $('name').textContent = T().level(level + 1);
  $('count').textContent = T().count(past.length, LEVELS[level].par);
  if (auto && !rewind && !note && paid) note = T().solving(unlocked.get(key())[2]);
  $('tip').textContent = note || (level === first ? tips.team : tips[level]) || '';
  $('undo').disabled = !past.length;
  $('solve').textContent = thinking ? T().thinking : running ? T().stop : T().solve + (paid ? '' : ` (${save.solves || T().ad})`);
  $('solve').classList.toggle('busy', thinking);
  [...$('robots').children].forEach((b, i) => b.setAttribute('aria-pressed', i === active));
}
function openLevel(i) {
  document.body.dataset.chapter = crewOf(i);
  $('home').hidden = true; $('game').hidden = false;
  load(i);
  $('robots').hidden = robots.length < 2;
  $('robots').replaceChildren(...robots.map((_, r) => {
    const b = document.createElement('button'), c = document.createElement('canvas');
    c.width = c.height = PX; c.getContext('2d').drawImage(SPRITES[r][2][0], 0, 0);
    b.append(c, r + 1); b.setAttribute('aria-label', T().robot(r + 1)); b.onclick = () => pick(r);
    return b;
  }));
  refresh(); ground = paintGround(); resize(); opened = performance.now(); board.focus();
}
function home() {
  $('win').close(); won = true; glide = null;
  document.body.dataset.chapter = 1;
  $('game').hidden = true; $('home').hidden = false;
  document.documentElement.lang = save.lang;
  for (const el of document.querySelectorAll('[data-t]')) el.textContent = T()[el.dataset.t];
  const next = Math.max(0, LEVELS.findIndex((_, i) => !starsOf(i)));
  $('play').textContent = T().play(next + 1); $('play').onclick = () => openLevel(next);
  $('sound').textContent = T().sound(save.sound); $('lang').textContent = T().other;
  $('rules').replaceChildren(...T().rules.map(r => Object.assign(document.createElement('li'), { textContent: r })));
  $('list').replaceChildren(...T().chapters.flatMap(([name, about], ch) => {
    const grid = Object.assign(document.createElement('div'), { className: 'grid' });
    LEVELS.forEach((_, i) => {
      if (crewOf(i) !== ch + 1) return;
      const b = document.createElement('button');
      b.innerHTML = `${i + 1}<span class="stars">${starRow(starsOf(i))}</span>`;
      b.disabled = !isOpen(i); b.onclick = () => openLevel(i);
      b.setAttribute('aria-label', `${T().level(i + 1)}, ${b.disabled ? T().locked : T().stars(starsOf(i))}`);
      grid.append(b);
    });
    return [Object.assign(document.createElement('h2'), { textContent: name }), Object.assign(document.createElement('p'), { textContent: about }), grid];
  }));
  $('play').focus({ preventScroll: true });
}

/* ---------- input ---------- */
const ARROWS = { ArrowUp: 0, ArrowRight: 1, ArrowDown: 2, ArrowLeft: 3 }, WASD = { KeyW: 0, KeyD: 1, KeyS: 2, KeyA: 3 };
/** Arrow keys and D-pad on menus: go to the nearest button in that direction. */
function focusTowards(d) {
  const root = document.querySelector('dialog[open]') || $('home');
  const mid = el => { const r = el.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; };
  const [x, y] = mid(root.contains(document.activeElement) ? document.activeElement : root);
  let best, low = Infinity;
  for (const el of root.querySelectorAll('button:not(:disabled)')) {
    const [ex, ey] = mid(el), along = [y - ey, ex - x, ey - y, x - ex][d], across = Math.abs(d % 2 ? ey - y : ex - x);
    if (along > 4 && along + across * 3 < low) { low = along + across * 3; best = el; }
  }
  best?.focus();
}
const playing = () => !$('game').hidden && !document.querySelector('dialog[open]');
addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (!playing()) { if (e.key in ARROWS) { e.preventDefault(); focusTowards(ARROWS[e.key]); } return; }
  const d = ARROWS[e.key] ?? WASD[e.code];
  if (d !== undefined) press(d);
  else if (e.key === 'Tab' && robots.length > 1) pick((active + (e.shiftKey ? robots.length - 1 : 1)) % robots.length);
  else if (/^[1-9]$/.test(e.key)) pick(e.key - 1);
  else if (e.code === 'KeyZ' || e.key === 'Backspace') undo();
  else if (e.code === 'KeyR') restart();
  else if (e.code === 'KeyH') solveForMe();
  else if (e.key === 'Escape') home();
  else return;
  e.preventDefault();
});

let drag = null;
board.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY, moved: false }; board.setPointerCapture(e.pointerId); });
board.addEventListener('pointermove', e => {
  if (!drag) return;
  const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
  if (Math.max(Math.abs(dx), Math.abs(dy)) < 34) return;
  press(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 1 : 3) : (dy > 0 ? 2 : 0));
  drag = { x: e.clientX, y: e.clientY, moved: true };
});
board.addEventListener('pointerup', e => {
  if (drag && !drag.moved && !won) {
    const box = board.getBoundingClientRect(), dpr = board.width / box.width;
    const x = Math.floor(((e.clientX - box.x) * dpr - left) / scale / PX), y = Math.floor(((e.clientY - box.y) * dpr - top_) / scale / PX);
    if (x >= 0 && y >= 0 && x < W && y < H) walkTo(y * W + x);
  }
  drag = null;
});
board.addEventListener('pointercancel', () => { drag = null; });

let held = {}, repeatAt = 0;
function pollPad(now) {
  const pad = navigator.getGamepads?.().find?.(p => p?.mapping === 'standard');
  if (!pad) return;
  const down = {}, [ax, ay] = pad.axes;
  pad.buttons.forEach((b, i) => { if (b.pressed) down[i] = true; });
  if (Math.max(Math.abs(ax), Math.abs(ay)) > 0.6) down[Math.abs(ax) > Math.abs(ay) ? (ax > 0 ? 15 : 14) : (ay > 0 ? 13 : 12)] = true;
  const hit = i => down[i] && !held[i], dir = { 12: 0, 15: 1, 13: 2, 14: 3 };
  for (const i in dir) if (down[i] && (!held[i] || now > repeatAt)) {
    repeatAt = now + (held[i] ? 130 : 300);
    playing() ? press(dir[i]) : focusTowards(dir[i]);
  }
  if (playing()) {
    if (hit(0)) pick((active + 1) % robots.length);
    if (hit(1)) undo();
    if (hit(3)) solveForMe();
    if (hit(9)) home();
  } else if (hit(0)) document.activeElement?.click();
  else if (hit(1)) document.querySelector('dialog[open]') && home();
  held = down;
}

$('menu').onclick = home; $('tolist').onclick = home;
$('undo').onclick = undo; $('restart').onclick = restart; $('solve').onclick = solveForMe;
$('again').onclick = () => { $('win').close(); restart(); };
$('next').onclick = () => { $('win').close(); level + 1 < LEVELS.length ? openLevel(level + 1) : home(); };
$('win').addEventListener('cancel', e => { e.preventDefault(); home(); });
$('help').onclick = () => $('about').showModal();
$('sound').onclick = () => { save.sound = !save.sound; store(); $('sound').textContent = T().sound(save.sound); SOUND.pick(); };
$('lang').onclick = () => { save.lang = save.lang === 'vi' ? 'en' : 'vi'; store(); home(); $('lang').focus(); };
new ResizeObserver(() => { if (!$('game').hidden) resize(); }).observe(board);

tiles.decode().then(async () => {
  await window.CrazyGames?.SDK?.init().catch(() => {}); // the game must start without its portal
  home(); requestAnimationFrame(frame);
});
if (location.protocol === 'https:') navigator.serviceWorker?.register('sw.js').catch(() => {});
