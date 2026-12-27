const { chromium, devices } = require('playwright');
const URL = 'file://' + require('path').resolve(__dirname, '../index.html');
const tag = process.argv[2] || 'before';
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader','--ignore-gpu-blocklist'] });
  for (const dev of ['iPhone 13', 'Galaxy S8']) {
    const pg = await b.newPage({ ...devices[dev] }); const errs = []; pg.on('pageerror', e => errs.push(e.message));
    await pg.route('**fonts.g*/**', r => r.abort());
    await pg.goto(URL); await pg.waitForTimeout(1500);
    await pg.evaluate(() => { const s = __sim; s.settings.plane = 0; s.settings.port = 1; s.settings.start = 'air'; });
    await pg.tap('#fly'); await pg.waitForTimeout(3800); // let toast fade
    await pg.evaluate(() => { const S = __sim.S, t = window.__test.TRAFFIC[5]; S.pos.copy(t.pos).add(new THREE.Vector3(250, 20, 500)); const f = t.pos.clone().sub(S.pos).normalize(); S.q.setFromEuler(new THREE.Euler(0, Math.atan2(-f.x, -f.z) + 0.3, -0.25, 'YXZ')); S.vel.set(0, 0, -45).applyQuaternion(S.q); window.__test.recenter && window.__test.recenter(); });
    await pg.waitForTimeout(600);
    await pg.screenshot({ path: require('os').tmpdir() + `/p-${tag}-${dev.replace(/ /g, '')}.png` });
    await pg.evaluate(() => { const s = __sim; s.settings.start = 'runway'; s.restart(); window.__test.recenter(); });
    await pg.waitForTimeout(3800);
    await pg.screenshot({ path: require('os').tmpdir() + `/p-${tag}-${dev.replace(/ /g, '')}-rwy.png` });
    console.log(dev, errs);
    await pg.close();
  }
  await b.close();
})();
