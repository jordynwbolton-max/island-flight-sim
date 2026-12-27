const { chromium } = require('playwright');
const URL = 'file://' + require('path').resolve(__dirname, '../index.html');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader','--ignore-gpu-blocklist'] });
  const pg = await b.newPage({ viewport: { width: 1280, height: 760 } });
  const errs = []; pg.on('pageerror', e => errs.push(e.message)); pg.on('console', m => m.type()==='error' && errs.push(m.text()));
  await pg.route('**fonts.g*/**', r => r.abort());
  await pg.goto(URL); await pg.waitForTimeout(2000);
  console.log(await pg.evaluate(() => {
    const s = __sim; return 'ok';
  }), errs);
  const info = await pg.evaluate(() => ({ }));
  // collisions: building, traffic, balloon
  const res = await pg.evaluate(() => {
    const s = __sim, S = s.S, out = [];
    const why = () => document.getElementById('crash-why').textContent;
    const run = (sec, fn) => { for (let t = 0; t < sec; t += 1/240) { fn && fn(); s.step(1/240); if (S.crashed) return why(); } return 'no crash'; };
    // fly at a skyscraper: find via obstacle box near harbor town by test hook
    s.settings.plane = 0; s.settings.port = 0; s.settings.start = 'air'; s.restart();
    const tw = window.__test.TOWERS.slice().sort((a,b)=>b.tall-a.tall)[0];
    S.pos.set(tw.x - 400, tw.h + tw.tall * 0.5, tw.z); S.vel.set(45, 0, 0); S.q.setFromEuler(new THREE.Euler(0.05, -Math.PI/2, 0, 'YXZ'));
    out.push('tower: ' + run(15));
    // traffic: put player in front of airliner
    s.restart();
    const tr = window.__test.TRAFFIC[0]; S.pos.copy(tr.pos).add(new THREE.Vector3(0, 0, 0)); S.pos.x += 3;
    out.push('traffic: ' + run(0.1));
    s.restart();
    const bl = window.__test.TRAFFIC.find(t => t.balloon); S.pos.copy(bl.pos); S.pos.y += 5;
    out.push('balloon: ' + run(0.1));
    s.restart();
    const m = window.__test.MASTS[0]; S.pos.set(m.x, m.h + 50, m.z + 300); S.vel.set(0, 0, -45); S.q.setFromEuler(new THREE.Euler(0.05, 0, 0, 'YXZ'));
    out.push('mast: ' + run(15));
    out.push('counts towers ' + window.__test.TOWERS.length + ' masts ' + window.__test.MASTS.length + ' turbines ' + window.__test.TURBINES.length + ' traffic ' + window.__test.TRAFFIC.length);
    out.push('traffic alt clearance min ' + Math.min(...window.__test.TRAFFIC.map(t => { let mn = 1e9; const q = new THREE.Vector3(); for (let k = 0; k < 200; k++) { window.__test.trafficPos(t, k/200*6.283, q); mn = Math.min(mn, q.y - s.heightAt(q.x, q.z)); } return mn; })).toFixed(0) + ' m');
    return out.join('\n');
  });
  console.log(res);
  // screenshots
  await pg.evaluate(() => { const s = __sim; s.settings.plane = 0; s.settings.port = 0; s.settings.start = 'air'; s.restart(); });
  await pg.evaluate(() => { const S = __sim.S, tw = window.__test.TOWERS[0]; S.pos.set(tw.x - 1500, tw.h + 120, tw.z + 300); S.q.setFromEuler(new THREE.Euler(-0.05, -Math.PI/2 + 0.2, 0, 'YXZ')); S.vel.set(45,0,0).applyQuaternion(S.q); });
  await pg.waitForTimeout(700); await pg.screenshot({ path: require('os').tmpdir() + '/n1.png' });
  await pg.evaluate(() => { const S = __sim.S, t = window.__test.TURBINES[2]; S.pos.set(t.x + 250, t.h + 110, t.z + 350); S.q.setFromEuler(new THREE.Euler(-0.1, 0.6, 0, 'YXZ')); S.vel.set(0,0,-45).applyQuaternion(S.q); });
  await pg.waitForTimeout(700); await pg.screenshot({ path: require('os').tmpdir() + '/n2.png' });
  await pg.evaluate(() => { const S = __sim.S, t = window.__test.TRAFFIC[4]; const b = window.__test.TRAFFIC.find(x=>x.balloon); S.pos.copy(t.pos).add(new THREE.Vector3(-60, 10, 160)); const f = t.pos.clone().sub(S.pos).normalize(); S.q.setFromEuler(new THREE.Euler(Math.asin(f.y), Math.atan2(-f.x,-f.z), 0, 'YXZ')); S.vel.copy(f).multiplyScalar(45); });
  await pg.waitForTimeout(500); await pg.screenshot({ path: require('os').tmpdir() + '/n3.png' });
  await pg.evaluate(() => { const S = __sim.S, b = window.__test.TRAFFIC.find(x=>x.balloon); S.pos.copy(b.pos).add(new THREE.Vector3(0, 20, 120)); S.q.setFromEuler(new THREE.Euler(-0.1, 0, 0, 'YXZ')); S.vel.set(0,0,-40); });
  await pg.waitForTimeout(500); await pg.screenshot({ path: require('os').tmpdir() + '/n4.png' });
  console.log('errs', errs);
  await b.close();
})();
