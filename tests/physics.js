const { chromium } = require('playwright'); const fs=require('fs');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader','--ignore-gpu-blocklist'] });
  const pg = await b.newPage({ viewport: { width: 600, height: 400 } });
  const errs=[]; pg.on('pageerror', e => errs.push(e.message));
  
  await pg.route('**fonts.googleapis.com/**', r => r.fulfill({ body: '', contentType: 'text/css' }));
  await pg.goto('file://' + require('path').resolve(__dirname, '../index.html')); await pg.waitForTimeout(1500);
  const out = await pg.evaluate(() => {
    const s = __sim, S = s.S, res = [];
    const E = new THREE.Euler();
    const run = (sec, fn) => { for (let t = 0; t < sec; t += 1 / 240) { fn && fn(t); s.step(1 / 240); if (S.crashed) return 'CRASH ' + document.getElementById('crash-why').textContent; } return ''; };
    const st = () => { E.setFromQuaternion(S.q, 'YXZ'); return `v=${(S.vel.length()*1.944).toFixed(0)}kt alt=${(S.pos.y).toFixed(0)}m vs=${(S.vel.y*196.85).toFixed(0)}fpm pitch=${(E.x*57.3).toFixed(1)} roll=${(E.z*57.3).toFixed(1)} gnd=${S.onGround} aoa=${(S.aoa*57.3).toFixed(1)}`; };
    for (let pi = 0; pi < 5; pi++) {
      const r = { plane: s.PLANES[pi].name };
      s.settings.plane = pi; s.settings.port = 0;
      if (pi !== 4) {
        s.settings.start = 'runway'; s.restart(); s.inp.pitch = s.inp.roll = s.inp.yaw = 0;
        S.thr = 1; const x0 = S.pos.clone(); let lift = null;
        const vr = s.PLANES[pi].vs * 1.15;
        let c = run(60, t => { s.inp.pitch = S.vel.length() > vr ? 0.5 : 0; if (!S.onGround && lift == null) lift = x0.distanceTo(S.pos); if (!S.onGround && S.pos.y - x0.y > 30) { s.inp.pitch = 0; } });
        r.takeoff = `liftoff ${lift && lift.toFixed(0)}m; after 60s: ${st()} ${c}`;
        c = run(60, () => { s.inp.pitch = 0; }); r.level = `60s later hands off full power: ${st()} ${c}`;
      }
      s.settings.start = 'final'; s.restart(); s.inp.pitch = s.inp.roll = s.inp.yaw = 0;
      r.final0 = st();
      let c = run(20); r.final20 = st() + ' ' + c;
      s.settings.start = 'air'; s.restart(); r.air0 = st(); c = run(30); r.air30 = st() + ' ' + c;
      // roll test
      c = run(1, () => { s.inp.roll = 1; }); E.setFromQuaternion(S.q, 'YXZ'); r.roll1s = (E.z * 57.3).toFixed(0); s.inp.roll = 0; c = run(6); r.after = st() + c;
      res.push(r);
    }
    return res;
  });
  console.log(JSON.stringify(out, null, 1)); console.log(errs); await b.close();
})();
