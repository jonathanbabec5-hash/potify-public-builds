/**
 * The view from Canopy House. Each painted plane is transparent except the sky.
 * World coordinates are thousandths of the texture height, x=0 on the centreline.
 * Rendering uses only local deterministic geometry. Cache the three planes.
 */
export function drawLandscape(ctx, width, height, layer, night = false) {
  if (!(width > 0 && height > 0)) return;
  const c = ctx, scale = height / 1000, edge = width / (2 * scale);
  const left = -edge - 1, span = 2 * edge + 2;
  let seed = 593524 + layer * 834;
  const random = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
  const range = (a, b) => a + (b - a) * random();
  const tone = (day, dark) => night ? dark : day;
  function ramp(g, stops) {
    for (const [value, color] of stops) g.addColorStop(value, color);
    return g;
  }
  const vertical = (y, z, stops) => ramp(c.createLinearGradient(0, y, 0, z), stops);
  function wash(y, z, paint) {
    c.fillStyle = paint; c.fillRect(left, y, span, z - y);
  }
  function disk(x, y, r, paint) {
    c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fillStyle = paint; c.fill();
  }
  function glow(x, y, radius, stops) {
    const g = ramp(c.createRadialGradient(x, y, 0, x, y, radius), stops);
    c.fillStyle = g; c.fillRect(x - radius, y - radius, 2 * radius, 2 * radius);
  }
  // Feather a ridge line using smaller and smaller angular cuts.
  function erode(line, amplitude, step) {
    const result = [line[0]];
    function split([ax, ay], [bx, by]) {
      if (bx - ax < step) { result.push([bx, by]); return; }
      const t = range(.36, .64);
      const m = [ax + (bx - ax) * t,
        ay + (by - ay) * t + range(-1, 1) * amplitude * Math.pow((bx - ax) / 40, .75)];
      split([ax, ay], m); split(m, [bx, by]);
    }
    for (let i = 1; i < line.length; i++) split(line[i - 1], line[i]);
    return result;
  }
  function fillLine(line, bottom, color) {
    c.beginPath(); c.moveTo(line[0][0], bottom);
    for (const [x, y] of line) c.lineTo(x, y);
    c.lineTo(line[line.length - 1][0], bottom);
    c.closePath(); c.fillStyle = color; c.fill();
  }
  // Broken slivers of light on vapour or water.
  function glint(x, y, w, h) {
    c.moveTo(x - w / 2, y); c.lineTo(x + .17 * w, y - h / 2);
    c.lineTo(x + w / 2, y); c.lineTo(x - .12 * w, y + h / 2); c.closePath();
  }
  function cloud(x, y, w, h, far) {
    if (Math.abs(x) > edge + w) return;
    c.save(); c.translate(x, y); c.scale(w / 100, h / 27);
    const top = far ? tone('#f38b6e', '#4b497f') : tone('#a05768', '#222859');
    const low = far ? tone('#ffd389', '#85699a') : tone('#ff9875', '#4a4d89');
    c.globalAlpha = far ? .79 : .88;
    c.beginPath();
    c.moveTo(-65, 5);
    c.bezierCurveTo(-54, 3, -46, 4, -41, 2);
    c.bezierCurveTo(-37, 1, -32, 2, -29, 1);
    c.bezierCurveTo(-26, -2, -21, -4, -19, -3);
    c.bezierCurveTo(-15, -3, -14, -5, -10, -5);
    c.bezierCurveTo(-9, -12, -2, -17, 5, -14);
    c.bezierCurveTo(10, -17, 18, -13, 19, -9);
    c.bezierCurveTo(24, -10, 28, -8, 31, -3);
    c.bezierCurveTo(35, -4, 41, -3, 42, 0);
    c.bezierCurveTo(46, -1, 49, 1, 51, 2);
    c.quadraticCurveTo(57, 3, 66, 3);
    c.quadraticCurveTo(50, 5, 35, 5);
    c.quadraticCurveTo(25, 6, 14, 7);
    c.lineTo(30, 7); c.quadraticCurveTo(10, 10, -13, 7);
    c.lineTo(-45, 7); c.lineTo(-30, 6); c.closePath();
    c.fillStyle = vertical(-17, 9, [[0, top], [.8, low], [1, tone('#ffdb91', '#957aaf')]]);
    c.fill();
    c.beginPath();
    glint(-5, 8.5, 42, 1.1); glint(21, 6.6, 37, .94); glint(-26, 12.5, 18, .84);
    glint(-38, 5, 41, .84);
    c.fillStyle = tone('#ffdfa0', '#aaa2db'); c.fill();
    c.restore();
  }
  function swift(x, y, size, tilt) {
    c.save(); c.translate(x, y); c.rotate(tilt); c.scale(size, size);
    c.fillStyle = tone('#4e404c', '#222347');
    c.beginPath(); c.moveTo(-1, -.31);
    c.quadraticCurveTo(-.43, -.34, -.03, .064);
    c.bezierCurveTo(.25, -.23, .59, -.32, 1, -.19);
    c.quadraticCurveTo(.5, -.19, .09, .21);
    c.lineTo(.04, .33); c.lineTo(-.05, .24);
    c.quadraticCurveTo(-.6, -.19, -1, -.31); c.fill(); c.restore();
  }
  function sky() {
    wash(-1, 1001, vertical(42, 450, night
      ? [[0, '#080e2d'], [.27, '#161e4d'], [.61, '#354b87'], [.86, '#6765a7'], [1, '#eb90a8']]
      : [[0, '#16405b'], [.23, '#466781'], [.48, '#df8784'], [.72, '#ffb06f'], [1, '#ffe6ad']]));
    const sx = 107, sy = 333;
    glow(sx, sy, 367, [[0, tone('#fff89c', '#9dc9ff99')], [.49, tone('#ffbb625c', '#639deb40')], [1, '#fff0a400']]);
    if (night) {
      seed = 77140;
      for (let i = 0; i < 1700; i++) {
        const x = range(-1350, 1350), y = range(0, 398), s = random() ** 5;
        if (Math.abs(x) > edge || (x - sx) ** 2 + (y - sy) ** 2 < 2870) continue;
        if (s > .87) glow(x, y, 5.5, [[0, '#bad4ffad'], [1, '#c5f4ff00']]);
        disk(x, y, .34 + s * .76, s > .55 ? '#f6fbff' : '#daeaff9b');
      }
    }
    // Long high cloud banks and their scattered streaks.
    seed = 90004;
    c.beginPath();
    for (let i = 0; i < 370; i++) {
      const x = range(-1500, 1500), y = range(162, 313) - .044 * Math.abs(x), w = range(38, 278);
      glint(x, y, w, range(.2, 3.7));
    }
    c.fillStyle = tone('#ffd39c24', '#aa99dd0c'); c.fill();
    for (const side of [-1, 1]) {
      for (let i = 0; i < 17; i++) {
        const x = side * (296 + i * 113);
        cloud(x, range(124, 237), range(222, 427), range(39, 86), false);
        cloud(x - 27, range(250, 324), range(177, 340), range(16, 49), true);
      }
    }
    cloud(-202, 176, 268, 64, false); cloud(-96, 203, 104, 26, false);
    cloud(245, 189, 229, 58, false); cloud(136, 203, 94, 14, false);
    cloud(47, 241, 149, 11, true); cloud(224, 248, 173, 40, true);
    cloud(-181, 268, 199, 37, true); cloud(-62, 273, 68, 8, true);
    cloud(-128, 328, 187, 17, true);
    glow(sx, sy, 107, [[0, tone('#fffcbdff', '#d6f6ffcc')], [.47, tone('#ffeb8fd4', '#badbff66')], [1, '#ffe98900']]);
    disk(sx, sy, 52, vertical(283, 384, [[0,tone('#ffffda', '#e8ffff')],[1,tone('#ffe796', '#abdaff')]]));
    if (night) {
      for (const [x, y, r] of [[-27, -17, 11], [19, 26, 15], [-6, 5, 7], [-31, 8, 4], [22, -22, 8]])
        disk(sx+x, sy+y, r, '#73a0d31a');
    }
    cloud(223, 349, 164, 20, true); cloud(182, 357, 132, 7, true);
    cloud(3, 378, 170, 8, true);
    c.beginPath();
    for (let i = 0; i < 235; i++) glint(range(-1144, 1144), range(348, 401), range(24, 182), range(.35, 2.2));
    c.fillStyle = tone('#fff7c459', '#ffc9db25'); c.fill();
    if (!night) {
      swift(-112, 301, 12, -.21); swift(-84, 314, 8.3, .32); swift(-62, 303, 5, -.13);
      swift(2, 265, 5.8, -.21); swift(-23, 258, 8.7, -.41);
      swift(376, 300, 9, -.3); swift(353, 289, 6.5, .15);
      swift(-468, 249, 15, .12); swift(-424, 255, 8, .33);
    }
  }
  // Extend a hand-drawn central contour to fill ultra-wide displays.
  function extend(points, y, amp) {
    const extension = Math.max(1550, edge + 220);
    for (let x = 920; x < extension + 100; x += 68) {
      points.unshift([-x, y + range(-amp, amp)]);
      points.push([x, y + range(-amp, amp)]);
    }
    return points;
  }
  function mountains() {
    const crest = erode(extend([
      [-839, 366], [-748, 411], [-680, 349], [-648, 382], [-631, 364], [-560, 412], [-446, 330],
      [-397, 384], [-378, 372], [-303, 399], [-258, 381], [-192, 425], [-121, 393],
      [-104, 412], [-92, 406], [-63, 421], [-37, 433], [-24, 420], [9, 443], [46, 415],
      [57, 421], [83, 406], [113, 426], [149, 403], [161, 410], [198, 373], [264, 420],
      [312, 368], [340, 385], [429, 329], [467, 370], [494, 352], [579, 402], [673, 333],
      [737,391], [833,349]], 389, 38), 4.9, 2.3);
    fillLine(crest, 1001, vertical(341, 472, [
      [0, tone('#6d5771', '#222854')], [.49, tone('#a06e85', '#4c4b84')], [1, tone('#ffbe8d', '#a881ad')]]));
    // Facets on the sunward sides of the ridge.
    c.save(); c.clip();
    for (let k = 0; k < 2; k++) {
      c.beginPath();
      for (let i = 1; i < crest.length; i++) {
        const [x,y] = crest[i], [px,py] = crest[i-1], dir = x < 107 ? 1 : -1;
        if ((y - py) * dir < -.15) continue;
        const length = range(6, 40) * (k ? .41 : 1);
        const x2 = x + dir * length * .41;
        c.moveTo(px, py); c.lineTo(x,y);
        c.lineTo(x2 + dir * length * .28, y + length * .64);
        c.lineTo(x2, y + length * .54);
        c.lineTo(x2 + dir * length * .45, y + length);
        c.lineTo(px, py + length * .22); c.closePath();
      }
      c.fillStyle = k ? tone('#ffce9196', '#9faae033') : tone('#ffac794c', '#a883cc3f'); c.fill();
    }
    glow(101, 402, 347, [[0, tone('#ffcc87a9', '#e18fba52')], [1, '#f7888100']]);
    c.restore();
    const front = extend([
      [-838, 438], [-730, 381], [-607, 460], [-552, 448], [-433, 417], [-354, 445],
      [-296,396], [-232,433], [-201, 409], [-133, 441], [-87, 430], [-23, 470],
      [17, 467], [54, 454], [84, 462], [119, 440], [140, 447], [224,407], [259,425],
      [314, 397], [364, 450], [404, 433], [454, 441], [520, 400], [558,424], [604,406],
      [691, 461], [765,416], [813,429]], 431, 23);
    fillLine(erode(front, 3.6, 1.7), 1001, vertical(396, 525, [
      [0, tone('#454d6a', '#1c2b58')], [.47, tone('#856581', '#454375')], [1, tone('#ffc390', '#9473a3')]]));
    c.save(); c.clip();
    glow(87, 447, 266, [[0, tone('#ffba7770', '#ad81b834')], [1, '#fa948900']]);
    c.restore();
    c.beginPath();
    for (let i = 0; i < 135; i++) glint(range(-1000, 1000), range(461, 515), range(48, 202), range(1, 11));
    c.fillStyle = tone('#ffe8bb26', '#deb9e614'); c.fill();
  }
  function tree(x, floor, h, fatness) {
    const w = h * fatness;
    c.moveTo(x, floor - h);
    for (let i = 1; i < 9; i++) {
      c.lineTo(x + w * range(.56, 1.17) * i / 8, floor - h + .127 * h * i);
      c.lineTo(x + w * .38 * i / 8, floor - h + .11 * h * i);
    }
    c.lineTo(x, floor + h * .09);
    for (let i = 8; i > 0; i--) {
      c.lineTo(x - w * range(.65, 1.1) * i / 8, floor - h + .127 * h * i);
      c.lineTo(x - w * .43 * i / 8, floor - h + .101 * h * i);
    }
    c.closePath();
  }
  function forest(line, floor, paint, size) {
    // Keep later shapes identical when the viewport is resized.
    const savedSeed = seed;
    fillLine(line, floor, paint);
    c.beginPath();
    for (let i = 1; i < line.length; i++) {
      const [x,y] = line[i];
      if (Math.abs(x) > edge + 13) {
        if (x > 0) break;
        for (let j=0; j<(size < 10 ? 1 : 18); j++) random();
        continue;
      }
      const h = range(.18, 1.13) * size;
      if (size < 10) {
        c.moveTo(x-1.4, y+1); c.lineTo(x-.5, y-h); c.lineTo(x+1.1, y+1);
      } else tree(x, y+2, h, range(.1,.26));
    }
    c.fillStyle = paint; c.fill();
    seed = savedSeed;
  }
  function valley() {
    const back = erode(extend([
      [-818, 482], [-693, 440], [-650,470], [-565, 452], [-471, 471], [-352, 434],
      [-249, 486], [-200,451], [-165,475], [-124, 469], [-46, 510], [32, 496], [74, 512],
      [113, 486], [161, 475], [261, 458], [332, 486], [400, 451], [457, 468], [532, 448],
      [655, 490], [729, 464], [839, 469]], 462, 24), 3.3, 1.85);
    forest(back, 574, vertical(435, 552, [
      [0, tone('#2e4960', '#112148')], [.55, tone('#52617a', '#363868')], [1, tone('#f0af8e', '#9475ad')]]), 6);
    const near = erode(extend([
      [-833, 466], [-759,498], [-693,469], [-521,505], [-454,461], [-389,483], [-287,448],
      [-186, 487], [-126, 490], [-55, 530], [8, 531], [62, 554], [161, 508], [212, 502],
      [321,460], [366,495], [417,475], [467,512], [555,474], [671,505], [721,461], [848,501]], 486, 28), 2.4, 2.7);
    forest(near, 574, vertical(467, 574, [
      [0, tone('#173d4f', '#0a1833')], [.61, tone('#34616b', '#1f3257')], [1, tone('#96a199', '#65628a')]]), 14);
    glow(80, 523, 155, [[0, tone('#ffd39062', '#ac9ed32d')], [1, '#fff0e000']]);
    wash(570, 1001, vertical(570, 689, [[0,tone('#ffd399', '#ac9fd7')], [.19,tone('#86aaa5', '#526497')],[1,tone('#144e5b', '#0a1531')]]));
    c.save(); c.beginPath(); c.rect(left, 570, span, 430); c.clip();
    c.translate(0, 570 * 1.68); c.scale(1, -.68);
    c.globalAlpha = .36; forest(near, 574, tone('#183e55', '#1e245a'), 14);
    c.restore();
    c.save(); c.beginPath(); c.rect(left, 571, span, 429); c.clip();
    glow(99, 568, 83, [[0, tone('#ffe685', '#c6f1ffba')], [1,'#f3998b00']]);
    c.restore();
    for (let j = 0; j < 2; j++) {
      c.beginPath();
      for (let i = 0; i < 790; i++) glint(range(-1190,1190), range(571,707), range(5,76), range(.4,2.0));
      c.fillStyle = j ? tone('#ffedd651', '#a6dcff4c') : tone('#103c543b', '#0b154840'); c.fill();
    }
    c.beginPath();
    for (let i = 0; i < 89; i++) {
      const y = range(571, 660), w = 7 + .31 * (y-570);
      glint(104 + range(-w,w), y, range(2,24), range(.55, 2.3));
    }
    c.fillStyle = tone('#ffecadbc', '#d3f7ffc9'); c.fill();
    // Wooded headlands and their reflections.
    for (const dir of [-1,1]) {
      c.save(); c.scale(dir,1);
      const base = dir < 0 ? 592 : 585, point = dir < 0 ? -24 : 72;
      const shore = erode(extend([
        [-820,base], [point-17,base], [point+3,base-3], [point+47,base-8], [105,563],
        [171,548], [246,516], [320,535], [439,487], [529,545], [673,520],[828,540]], 522, 27)
        .filter(([x]) => x >= point).sort((a,b)=>a[0]-b[0]), 1.95, 3.6);
      c.save(); c.translate(0, base*1.6); c.scale(1,-.6); c.globalAlpha=.46;
      forest(shore, base, tone('#113c4a','#020d24'), 19); c.restore();
      forest(shore, base, vertical(512,base,[[0,tone('#123c43','#09132c')],[1,tone('#1d5961','#18284b')]]), 18);
      c.beginPath(); glint(point+74,base,157,1.64); glint(point+32,base+4,62,1.3);
      c.fillStyle=tone('#ffd6978c','#e7dcff76'); c.fill();
      c.restore();
    }
    for (const dir of [-1, 1]) {
      seed=dir<0 ? 30162 : 54353;
      c.save(); c.scale(dir,1);
      const paint = vertical(472, 680, [[0,tone('#12383b','#07132b')],[1,tone('#0d2a32','#040e23')]]);
      const shore = erode(extend([[119,676], [185,600], [298,551], [405,605], [566,507], [690,557], [840,552]], 530, 42).filter(([x])=>x>0), 4, 5);
      fillLine([[0, 811], [69, 735], ...shore], 1001, paint);
      c.beginPath();
      for (const [x,y] of shore) {
        if (x > edge + 44) break;
        tree(x, y+9, Math.min(1, (x-100)/135) * range(30, 142), range(.09,.19));
      }
      c.fillStyle = paint; c.fill();
      c.restore();
    }
    if (night) {
      seed=5723;
      for (let i=0; i<77; i++) {
        const x = range(-680,680), y = range(495,619), r=range(3,9), k=range(.38,1.22);
        if (Math.abs(x)>edge || Math.abs(x)<82) continue;
        glow(x,y,r,[[0,'#d7fa8dbb'],[1,'#dbf77b00']]);
        disk(x,y,k,'#fffec1');
      }
    }
  }
  c.save();
  try {
    c.clearRect(0, 0, width, height);
    c.translate(width / 2, 0);
    c.scale(scale, scale);
    if (layer===0) sky();
    else if (layer===1) mountains();
    else if (layer===2) valley();
  } finally {
    c.restore();
  }
}
