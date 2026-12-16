/** Static foreground layer. Render again only on resize or a change of light. */
export function drawIvy(ctx, w, h, night = false) {
  if (!(w > 0 && h > 0)) return
  const c = ctx
  let seed = 1979
  function rand(a=0,b=1) {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
    return a + (b-a) * seed / 4294967296
  }
  const size = Math.min(w*.065,h*.054)
  const ink = night ? '#040f1e' : '#051b1d'
  const glint = night ? '#97cdda' : '#ffcb80'
  const fine = night ? '#437283' : '#82ad77'
  const bark = night ? '#162e40' : '#2a4433'
  const colors = night ? [
    ['#030e1d','#081c2c','#122c42','#205065'],
    ['#041526','#0b263b','#13384a','#35647a'],
    ['#06192a','#0d3042','#185063','#427a84'],
    ['#091932','#15314a','#215667','#578a99']
  ] : [
    ['#04171b','#0a2928','#12413a','#316149'],
    ['#042423','#0f4138','#216056','#528568'],
    ['#052923','#114e3d','#35734c','#84a956'],
    ['#0b3025','#216446','#598e46','#c5c863']
  ]
  function gradient(x,y,u,v,...stops) {
    const g = c.createLinearGradient(x,y,u,v)
    stops.forEach((color,i)=>g.addColorStop(i/(stops.length-1),color))
    return g
  }
  function line(color,width,alpha=1) {
    c.strokeStyle=color; c.lineWidth=width; c.globalAlpha=alpha; c.stroke(); c.globalAlpha=1
  }
  function fill(color) { c.fillStyle=color; c.fill() }

  // A gently curled midrib divides each blade into differently lit halves.
  function pothos(x,y,theta,length,level,lightX) {
    const a = colors[level]
    const bend = rand(-.19,.19)
    const width = rand(.73,1.05)
    const side = (h*.29-y)*Math.cos(theta) > (lightX-x)*Math.sin(theta) ? 1 : -1
    const spine = t => bend*t*t
    c.save()
    c.translate(x,y); c.rotate(theta); c.scale(length,length*width*side)
    for (const s of [-1,1]) {
      c.beginPath()
      c.moveTo(0,0)
      c.bezierCurveTo(-.17,s*.17,-.03,s*.46,.29,s*.38+bend*.1)
      c.bezierCurveTo(.58,s*.32+bend*.25,.72,s*.085+bend*.86,1,bend)
      c.quadraticCurveTo(.5,0,0,0)
      fill(s===1 ? gradient(0,0,.19,.37,a[1],a[2],a[3]) : gradient(0,0,.1,-.38,a[1],a[0],a[1]))
      if (s===1) {
        line(ink,.015,.25)
        c.beginPath()
        c.moveTo(.074,.359+bend*.09)
        c.bezierCurveTo(.14,.39+bend*.1,.20,.401+bend*.10,.29,.38+bend*.1)
        c.bezierCurveTo(.58,.32+bend*.25,.72,.085+bend*.86,1,bend)
        line(glint,.018,level===0 ? .14 : rand(.32,.79))
      }
      for (let j=0;j<4;j++) {
        const t=.035+j*.144
        c.beginPath(); c.moveTo(t,spine(t))
        const end=t+.22
        c.quadraticCurveTo(t+.04,spine(t)+s*.1*(1-t),end,spine(end)+s*(.337-.48*t))
        line(s===1 ? glint : fine,.009,.25)
      }
    }
    c.beginPath(); c.moveTo(0,0)
    c.quadraticCurveTo(.5,0,1,bend)
    line(fine,.018,.6)
    c.restore()
  }

  function vine(right,x0,x1,y0,y1,droop,scale,level) {
    const L = size*scale
    const phase = rand(0,6)
    const swing = rand(.15,.35)
    function point(t) {
      return [
        w*(x0+(x1-x0)*t) + L*swing*Math.sin(t*7+phase),
        h*(y0+(y1-y0)*t+4*droop*t*(1-t))
      ]
    }
    const length = Math.hypot(w*(x1-x0),h*(y1-y0)) + h*droop
    const n = Math.max(3,Math.round(length/(L*.77)))
    c.beginPath()
    for (let j=0;j<=n*3;j++) c.lineTo(...point(j/(n*3)))
    line(ink,L*.061)
    line(bark,L*.031)
    const row = []
    for (let i=0;i<n;i++) {
      const t = (i+rand(.05,.7))/n
      const [x,y] = point(t)
      const s = i%2===0 ? 1 : -1
      const ang = Math.PI/2 - s*rand(.35,1.27)
      const l = L * rand(.65,1.19) * (1-.52*t**4)
      const ax = x+s*l*.21, ay = y+l*rand(.04,.28)
      c.beginPath(); c.moveTo(x,y); c.quadraticCurveTo(x+l*s*.17,y,ax,ay)
      line(bark,L*.04)
      const shade = Math.min(3,level + (rand()>.72 ? 1 : 0))
      row.push([ax,ay,ang,l,shade,right ? .34*w : .66*w])
    }
    row.reverse().forEach(args=>pothos(...args))
    const [x,y] = point(1)
    pothos(x,y,rand(1.26,1.83),L*.37,level,right ? .34*w : .66*w)
  }

  // Wide split leaves. Curves and notches follow a shared arcing spine.
  function banana(x,y,u,v,B,level,curve) {
    const a=colors[level], L=Math.hypot(u-x,v-y)
    c.save()
    c.translate(x,y); c.rotate(Math.atan2(v-y,u-x))
    const axis=t => B*curve*4*t*(1-t)
    const edge=(t,s) => axis(t)+s*B*Math.pow(Math.max(0,Math.sin(Math.PI*t)),.83)*(.88+.14*t)
    for(const s of [-1,1]) {
      c.beginPath(); c.moveTo(0,0)
      for(let j=1;j<=48;j++) {
        const t=j/48
        if ((j===24 && s<0) || (j===33 && s>0) || (j===38 && s<0)) {
          const r=t-.12
          c.lineTo(r*L,axis(r)+s*.19*B)
        }
        c.lineTo(t*L,edge(t,s))
      }
      c.quadraticCurveTo(.5*L,B*curve*2,0,0)
      fill(s<0 ? gradient(0,0,L,0,ink,a[1],a[2],a[3]) : gradient(0,0,L,0,ink,a[0],a[1],a[2]))
      c.save()
      c.clip()
      for(let j=1;j<26;j++) {
        const t=j/26, r=Math.min(1,t+.16)
        c.beginPath(); c.moveTo(t*L,axis(t))
        c.quadraticCurveTo((r-.075)*L,axis(r-.075)+s*B*.1,r*L,edge(r,s))
        line(j%3 ? fine : ink,B*(j%3 ? .018 : .066),j%3 ? .22 : .25)
      }
      c.restore()
      if (s<0) {
        c.beginPath()
        for(let j=30;j<=48;j++) c.lineTo(j*L/48,edge(j/48,s))
        line(glint,.033*B,.54)
      }
    }
    c.beginPath(); c.moveTo(0,0); c.quadraticCurveTo(.5*L,B*curve*2,L,0)
    line(gradient(0,0,L,0,ink,a[1],a[2],fine),B*.05)
    c.restore()
  }

  function palm(W,H,y,level) {
    const p=t=>[W*(-.28+1.2*t*t),y-H*(1.61*t-.61*t*t)]
    const a=colors[level]
    c.beginPath()
    for(let j=0;j<=36;j++) c.lineTo(...p(j/36))
    line(ink,W*.023)
    line(a[2],W*.009)
    for(let j=0;j<15;j++) {
      for(const s of [-1,1]) {
        const t=(j+(s<0 ? .25 : .65))/15
        const [x,v]=p(t)
        const k=Math.sin(Math.PI*t)**.7*rand(.87,1.12)
        const dx=W*((s===1 ? .50:-.26)*k+.12*(1-t))
        const dy=H*(s===1?-.10+t*.06:-.36+t*.30)*k
        const taper=H*.035*k
        const bow=H*(s===1?-.13:-.04)*k
        c.beginPath(); c.moveTo(x,v)
        c.bezierCurveTo(x+dx*.25,v+dy*.3+bow-taper,x+dx*.72,v+dy*.9+bow,x+dx,v+dy)
        c.quadraticCurveTo(x+dx*.38,v+dy*.56+bow+taper,x,v)
        fill(gradient(x,v,x+dx,v+dy,a[0],a[1],s===1?a[2]:a[1]))
        c.beginPath(); c.moveTo(x+dx,v+dy)
        c.quadraticCurveTo(x+dx*.65,v+dy*.8+bow*.85,x+dx*.35,v+dy*.45+bow*.91)
        line(s===1 ? glint : fine,W*.004,rand(.25,.66))
      }
    }
  }

  c.save()
  c.lineCap='round'; c.lineJoin='round'
  for(const right of [false,true]) {
    c.save()
    if(right) { c.translate(w,0); c.scale(-1,1) }
    // Dark overlapping swags at the lintel, with light catching the new growth.
    vine(right,-.02,right ? .43 : .33,.006,-.024,.05,1.12,0)
    vine(right,.08,right ? .37 : .29,-.02,-.045,.059,.74,1)
    vine(right,.03,.012,-.025,right ? .34 : .30,.01,1.14,0)
    vine(right,.02,right ? .064 : .045,-.025,right ? .445 : .39,.03,.66,1)
    vine(right,.08,.093,-.01,right ? .286 : .146,.022,.72,1)
    if(right) vine(right,.158,.114,-.01,.177,.012,.60,2)
    vine(right,-.03,.031,.014,right ? .233 : .175,.01,1.05,0)
    vine(right,-.03,.12,.014,.037,.032,.87,1)
    const W=Math.min(w*.17,h*.26), H=.29*h
    c.save()
    // The two lower corners have different plant silhouettes.
    const shade=c.createRadialGradient(0,.74*h,0,0,.74*h,W*.86)
    shade.addColorStop(0,night?'#020913dd':'#041617cc')
    shade.addColorStop(1,'rgba(0,10,14,0)')
    c.fillStyle=shade; c.fillRect(0,.45*h,W,.50*h)
    if(right) {
      banana(-.19*W,.811*h,.33*W,.515*h,.225*W,1,-.55)
      palm(W,H*.78,.806*h,1)
      banana(-.18*W,.844*h,.94*W,.686*h,.182*W,0,-.85)
      banana(-.18*W,.865*h,.54*W,.642*h,.198*W,0,-.41)
    } else {
      palm(W*.94,H*.92,.804*h,1)
      banana(-.28*W,.842*h,.83*W,.624*h,.224*W,1,-.89)
      banana(-.31*W,.857*h,.19*W,.595*h,.227*W,0,-.59)
      banana(-.32*W,.865*h,.95*W,.746*h,.167*W,0,-.94)
    }
    c.restore()
    c.restore()
  }
  c.restore()
}
