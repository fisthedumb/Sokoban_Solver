// Plays every level through the real page with real key presses, then writes icons and screenshots.
//   node tools/check.js                      play and check
//   node tools/check.js --pictures FOLDER    only write icons and store pictures
// Needs Playwright with Chromium.
const assert = require('assert');
const path = require('path');
const { chromium } = require('playwright');

(async () => {
  const root = path.join(__dirname, '..'), out = process.argv[2] === '--pictures' && process.argv[3];
  const browser = await chromium.launch();
  const url = 'file://' + path.join(root, 'index.html');
  const page = await browser.newPage({ reducedMotion: 'reduce', locale: 'en-US' });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.goto(url);
  await page.waitForSelector('#list button');
  const levels = await page.evaluate('LEVELS');
  const arrow = { u: 'ArrowUp', r: 'ArrowRight', d: 'ArrowDown', l: 'ArrowLeft' };
  if (!out) {
  const idle = () => page.waitForFunction('!glide && !thinking');
  const press = async k => { await page.keyboard.press(k); await idle(); };

  // 1. Every level can be finished by playing its stored shortest route.
  await page.click('#play');
  for (const [i, { solution, par }] of levels.entries()) {
    assert.equal(await page.textContent('#name'), `Level ${i + 1}`);
    for (const [k, [robot, d]] of solution.match(/../g).entries()) {
      await press(String(+robot + 1));
      await press(arrow[d]);
      if (k === 1) { // undo and redo must change nothing
        const before = await page.evaluate('key()');
        await press('z'); await press(arrow[d]);
        assert.equal(await page.evaluate('key()'), before);
      }
    }
    await page.waitForSelector('#win[open]');
    assert.equal(await page.locator('#stars .on').count(), 3, `level ${i + 1}, par ${par}`);
    await page.click('#next');
  }
  await page.waitForSelector('#home:not([hidden])');
  await page.reload();
  await page.waitForSelector('#list button');
  assert.equal(await page.locator('#list .on').count(), levels.length * 3, 'progress is saved');

  // 2. "Solve it": the free one works from a dead end, the next one costs an ad, closing the ad early gives nothing.
  await page.evaluate('openLevel(0)');
  for (const k of ['ArrowDown', 'ArrowRight', 'ArrowRight', 'ArrowUp', 'ArrowUp']) await press(k); // crate against the wall
  await page.click('#solve');
  await page.waitForSelector('#win[open]');
  assert.equal(await page.locator('#stars .on').count(), 1);
  assert.equal(await page.evaluate('save.solves'), 0);
  await page.click('#next');
  await page.click('#solve'); await page.click('#offer [value=no]');
  await page.click('#solve'); await page.click('#offer [value=yes]');
  await page.waitForSelector('#ad[open]'); await page.keyboard.press('Escape');
  await page.waitForFunction('!document.querySelector("dialog[open]")');
  assert.equal(await page.evaluate('save.solves + past.length'), 0);
  await page.click('#solve'); await page.click('#offer [value=yes]');
  await page.click('#claim', { timeout: 9000 });
  await page.waitForSelector('#win[open]');
  assert.equal(await page.evaluate('save.solves'), 0);
  for (const [outcome, stars] of [['adError', 0], ['adFinished', 1]]) { // same flow through a (mocked) ad network
    await page.evaluate(`window.CrazyGames = { SDK: { ad: { requestAd: (kind, on) => { on.adStarted(); setTimeout(on.${outcome}, 50); } } } }; $('win').close(); openLevel(2)`);
    await page.click('#solve'); await page.click('#offer [value=yes]');
    if (stars) await page.waitForSelector('#win[open]');
    else await page.waitForFunction('!thinking && $("tip").textContent === T().noAd');
    assert.equal(await page.evaluate('save.solves + past.length > 0'), stars > 0);
  }
  await page.evaluate('delete window.CrazyGames; home()');

  // 3. The solver finishes every level from random positions.
  const failed = await page.evaluate(async () => {
    const bad = [];
    for (let i = 0; i < LEVELS.length; i++) {
      load(i);
      for (let n = 0; n < 25; n++) apply(Math.floor(Math.random() * robots.length), Math.floor(Math.random() * 4));
      const trail = positions(), t = performance.now();
      const plan = await think({ yard: { w: W, solid, goals: [...goals] }, positions: trail });
      const time = performance.now() - t;
      if (!plan) { bad.push([i + 1, 'no plan']); continue; }
      ({ robots, crates } = trail[trail.length - 1 - plan.back]);
      robots = [...robots]; crates = [...crates];
      for (const [cell, d] of plan.moves) if (!apply(robots.indexOf(cell), d)) { bad.push([i + 1, 'illegal move']); break; }
      if (!solved()) bad.push([i + 1, 'not solved']);
      window.slowest = Math.max(window.slowest || 0, time);
    }
    return bad;
  });
  assert.deepEqual(failed, []);
  console.log('slowest solve from a random position:', Math.round(await page.evaluate('slowest')), 'ms');
  assert.deepEqual(errors, []);
  console.log(levels.length, 'levels played to the end, solve and ad flow ok, no page errors');

  } else {
    const icon = async (size, file) => {
      const data = await page.evaluate(size => {
        const c = Object.assign(document.createElement('canvas'), { width: size, height: size }), g = c.getContext('2d');
        const k = Math.floor(size / 26); // the robot stays inside the maskable safe zone
        g.imageSmoothingEnabled = false; g.fillStyle = '#f0a53b'; g.fillRect(0, 0, size, size);
        g.translate(Math.round(size / 2 - 8 * k), Math.round(size / 2 - 8 * k)); g.scale(k, k);
        g.fillStyle = '#d78632'; for (let i = 1; i < 26; i++) g.fillRect(1 - i, 2 + i, 14, 12);
        g.drawImage(SPRITES[1][2][0], 0, 0);
        return c.toDataURL('image/png').split(',')[1];
      }, size);
      require('fs').writeFileSync(file, Buffer.from(data, 'base64'));
    };
    await icon(192, path.join(root, 'assets/icon-192.png'));
    await icon(512, path.join(root, 'assets/icon-512.png'));
    const shot = async (name, viewport, scale, lang, level) => {
      const p = await browser.newPage({ viewport, deviceScaleFactor: scale, locale: lang });
      await p.goto(url); await p.waitForSelector('#list button');
      if (level !== undefined) await p.evaluate(`openLevel(${level})`);
      await p.waitForTimeout(900);
      await p.screenshot({ path: path.join(out, name + '.png') });
      await p.close();
    };
    const wide = { width: 960, height: 540 }, phone = { width: 360, height: 640 };
    await shot('wide-title', wide, 2, 'en-US');
    for (const n of [11, 27, 35, 45, 50]) if (levels[n]) await shot(`wide-level-${n + 1}`, wide, 2, 'en-US', n);
    await shot('phone-title', phone, 3, 'vi-VN');
    for (const n of [11, 27, 45]) if (levels[n]) await shot(`phone-level-${n + 1}`, phone, 3, 'vi-VN', n);
  }
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
