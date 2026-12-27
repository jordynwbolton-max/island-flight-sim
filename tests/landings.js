const { chromium } = require('playwright'); const fs=require('fs');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader','--ignore-gpu-blocklist'] });
  const pg = await b.newPage({ viewport: { width: 600, height: 400 } });
  
  await pg.route('**fonts.googleapis.com/**', r => r.fulfill({ body: '', contentType: 'text/css' }));
  await pg.goto('file://' + require('path').resolve(__dirname, '../index.html')); await pg.waitForTimeout(1500);
  console.log(await pg.evaluate(() => {
    const s = __sim, S = s.S, o = [];
    for (const pi of [0,1,2,3,4]) for (const port of [0,1,2]) {
      s.settings.plane = pi; s.settings.port = port; s.settings.start = 'final'; s.restart();
      const a = s.AIRPORTS[port], p = s.PLANES[pi]; let msg = '', t = 0, td = null;
      const E = new THREE.Euler(); const vapp = S.vel.length(); let thrI = S.thr;
      for (; t < 400; t += 1/240) {
        E.setFromQuaternion(S.q, 'YXZ');
        const dx = S.pos.x - a.x, dz = S.pos.z - a.z, al = dx*a.dir.x + dz*a.dir.z, ac = dx*a.right.x + dz*a.right.z;
        const aim = -a.len/2 + 300, dist = aim - al, agl = S.pos.y - p.gearH - a.elev;
        const V = S.vel.length(), gam = Math.asin(S.vel.y / Math.max(V,1));
        let gd = -3*Math.PI/180 - (agl - Math.max(dist,0)*Math.tan(3*Math.PI/180))*0.004;
        gd = Math.max(-0.12, Math.min(0.02, gd));
        if (agl < 0.06*V + 3) { gd = -0.5 / V; if (!S.onGround) S.thr = 0; }
        else if (p.engine !== 'none') S.thr = Math.max(0, Math.min(1, S.thr + (vapp - V) * 0.1 / 240));
        s.inp.pitch = Math.max(-1, Math.min(1, (gd - gam) * 12 - S.w.x * 1.5));
        const acd = -ac * 0.06, bank = Math.max(-0.35, Math.min(0.35, (acd - S.vel.dot(a.right)) * 0.06));
        s.inp.roll = S.onGround ? 0 : Math.max(-1, Math.min(1, (E.z + bank) * 2.5 + S.w.z * 0.3));
        s.inp.yaw = S.onGround ? Math.max(-1,Math.min(1, -ac*0.05 - S.vel.dot(a.right)*0.3)) : 0;
        s.step(1/240);
        if (S.crashed) { msg = 'CRASH: ' + document.getElementById('crash-why').textContent; break; }
        if (S.onGround && td == null) td = t;
        if (S.onGround) { S.brake = true; S.thr = 0; }
        if (S.onGround && S.vel.length() < 0.5) { msg = 'stopped'; break; }
      }
      S.brake = false;
      const toastTxt = document.getElementById('t-big').textContent + ' / ' + document.getElementById('t-small').textContent;
      const [ac, al] = [ (S.pos.x-a.x)*a.right.x + (S.pos.z-a.z)*a.right.z, (S.pos.x-a.x)*a.dir.x + (S.pos.z-a.z)*a.dir.z ];
      o.push(`${p.name} @${a.short}: ${msg} t=${t.toFixed(0)}s touchdown@${td && td.toFixed(0)}s stop along=${al.toFixed(0)} of ±${a.len/2} across=${ac.toFixed(1)} | ${toastTxt}`);
    }
    return o.join('\n');
  }));
  await b.close();
})();
