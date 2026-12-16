import {drawIvy} from './ivy.mjs';
import {drawLandscape} from './landscape.mjs';
import {viewpoint} from './depth/potify-depth.mjs';

function random(seed){
  return ()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
}
function gradient(g,...colors) {
  colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));return g;
}
function poly(c, color, ...points) {
  c.fillStyle=color;c.beginPath();c.moveTo(...points[0]);
  for(let i=1;i<points.length;i++) c.lineTo(...points[i]);
  c.closePath();c.fill();
}
function ellipse(c, x,y,w,h,color,r=0) {
  c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,r,0,Math.PI*2);c.fill();
}
function line(c,color,width,...points){
  c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(...points[0]);
  for(let i=1;i<points.length;i++) c.lineTo(...points[i]); c.stroke();
}
function glow(c,x,y,r,color){
  const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,'rgba(255,151,42,0)');
  ellipse(c,x,y,r,r,g);
}
function sprout(c,x,y,s,color){
  c.save();c.translate(x,y);c.scale(s,s);
  c.fillStyle=color;c.beginPath();c.moveTo(-1,8);c.lineTo(-1,2);
  c.quadraticCurveTo(-10,2,-11,-7);c.quadraticCurveTo(-2,-7,0,1);
  c.quadraticCurveTo(1,-11,12,-11);c.quadraticCurveTo(11,-1,1,1);
  c.lineTo(1,8);c.fill();c.restore();
}
function lantern(c,x,y,scale,night){
  c.save();c.translate(x,y);c.scale(scale,scale);
  const metal=gradient(c.createLinearGradient(-24,0,24,0),'#10241f','#3c4737','#956039','#543724','#10241f');
  c.lineCap='round';
  line(c,'#1a241b',3,[0,-500],[0,-44]);line(c,'#a07946',.7,[1,-500],[1,-44]);
  for(let j=0;j<5;j++)ellipse(c,0,-52+j*3,5.5,2.6,metal);
  c.fillStyle=metal;c.fillRect(-8,-42,16,20);
  ellipse(c,0,-35,11,4,metal);
  glow(c,0,13,100,night?'#ffa836ba':'#ffb4446b');
  c.fillStyle=gradient(c.createLinearGradient(-25,0,25,0),'#d47222cf','#ffc65dbf','#fff7aeb0','#ffb742d9','#ce641cce');
  c.beginPath();c.moveTo(-14,-24);c.bezierCurveTo(-17,-2,-32,4,-22,23);
  c.bezierCurveTo(-12,43,12,43,22,23);c.bezierCurveTo(32,4,17,-2,14,-24);c.fill();
  ellipse(c,0,6,10.5,21,'#fff7be');
  ellipse(c,0,9,15,12,'#fffbd5');
  glow(c,0,6,35,'#ffffbabf');
  c.strokeStyle='#482919';c.lineWidth=1.75;
  for(const side of [-1,-.44,.44,1]){
    c.beginPath();c.moveTo(15*side,-24);c.bezierCurveTo(26*side,2,39*side,25,11*side,36);c.stroke();
  }
  poly(c,metal,[-33,-18],[-16,-30],[-11,-36],[11,-36],[16,-30],[33,-18]);
  ellipse(c,0,-18,34,4,metal);ellipse(c,0,-16,30,1.2,'#e7aa57');
  ellipse(c,0,36,15,4,metal);ellipse(c,0,40,8,2.8,metal);ellipse(c,0,44,3.5,3.5,metal);
  c.restore();
}
function frame(c,w,h,night) {
  const left=Math.max(w*.047,(w-h*1.17)*.5),right=w-left, mid=w*.5;
  const r=Math.min(.315*h,(right-left)*.5),t=h*.078,post=h*.023;
  // Timber and brass greenhouse ribs with a rounded transom
  c.lineJoin='round';
  for(const [v,thick,color] of [[0,1.15,'#11211f'],[.003,.85,'#302a22'],[.006,.51,'#122928'],[.011,.073,night?'#6f7a74':'#eeaa64'],[-.006,.056,'#87603d']]){
    c.beginPath();c.moveTo(left+h*v,h*.8);c.lineTo(left+h*v,t+r);
    c.arcTo(left+h*v,t+h*v,mid,t+h*v,r-h*v);
    c.lineTo(right-r,t+h*v);
    c.arcTo(right-h*v,t+h*v,right-h*v,t+r,r-h*v);c.lineTo(right-h*v,h*.8);
    c.strokeStyle=color;c.lineWidth=post*thick;c.stroke();
  }
  const g=gradient(c.createLinearGradient(0,0,0,h*.51), '#041617ed','#0a262237','#18453800');
  c.fillStyle=g;c.fillRect(-w*.5,-h*.25,2*w,h*.76);
  for(let x=left-.22*h;x>-w*.45;x-=h*.26) {
    for(const u of [x,w-x]){
      c.fillStyle='#192827';c.fillRect(u,0,post*.56,h);
      c.fillStyle=night?'#536474':'#d2914d';c.fillRect(u,0,post*.09,h);
    }
  }
  for(const [y,thick,color] of [[.586,.017,'#142523'],[.586,.002,night?'#86919a':'#ffbd74'],[.594,.0016,'#5e4f3c'],[.606,.043,'#1e343097']]){
    c.fillStyle=color;c.fillRect(-w*.5,h*y,w*2,h*thick);
  }
  for(let i=-12;i<=12;i++){
    const x=w/2+(i+.5)*.094*h;
    c.fillStyle='#172925';c.fillRect(x,h*.6,h*.006,h*.07);
  }
}

// Draw one detailed, folded, serrated leaflet, with its midrib running along local +X.
function leaflet(c,x,y,length,angle,wide,shade,rand,night){
  c.save();c.translate(x,y);c.rotate(angle);c.scale(length,length*wide);
  const curve=(rand()-.5)*.23;
  const spine=t=>curve*t*t;
  const edge=t=>Math.pow(Math.sin(t*Math.PI),.82)*.139*(1.18-.52*t);
  const palette=night?
    [['#0b3437','#18706b','#36a184'],['#082b31','#115464','#248c82'],['#0a242a','#105654','#4a977d']]:
    [['#0b392f','#217540','#86b745'],['#0d3b2c','#42833b','#bacc4b'],['#052c2b','#106444','#70a839']];
  const p=palette[shade%3];
  for(const sign of [-1,1]){
    c.beginPath();c.moveTo(0,0);
    for(let i=1;i<=13;i++){
      let u=i/14;
      c.lineTo(u,spine(u)+sign*edge(u));
      u-=.026;c.lineTo(u,spine(u)+sign*edge(u)*.78);
    }
    c.lineTo(1,spine(1));c.quadraticCurveTo(.5,0,0,0);c.closePath();
    c.fillStyle=gradient(c.createLinearGradient(0,0,1,0),...p);c.fill();
    if(sign===1){c.fillStyle='#061e2c50';c.fill()}
    c.lineWidth=.007;c.strokeStyle=sign===-1?(night?'#80d4a58c':'#ffe485ad'):'#0e3e2d80';c.stroke();
    for(let i=2;i<13;i++){
      const u=i/14;
      line(c,sign===-1?'#dbe79057':'#062d2e6b',.006,[u-.12,spine(u-.12)],[u-.022,spine(u)+sign*edge(u)*.8]);
    }
  }
  c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(.5,0,1,spine(1));
  c.strokeStyle=night?'#71bdb9':'#b8ca68';c.lineWidth=.011;c.stroke();c.restore();
}
function fan(c,x,y,L,angle,shade,rand,night,s=1){
  c.save();c.translate(x,y);c.rotate(angle);c.scale(1,s);
  for(const j of [-3,3,-2,2,-1,1,0]){
    leaflet(c,0,0,L*[1,.85,.65,.39][Math.abs(j)],j*.44+.038*(rand()-.5),.79+rand()*.27,shade,rand,night);
  }
  c.restore();
}
// Cache small groups of leaves on different planes. Branches meet the stem in 3D each frame.
const branches=[
  [0,-228,88,-1.59,1,.26,.95,-205],
  [-43,-203,83,-2.36,0,.25,.81,-170],
  [54,-193,86,-.77,1,.225,.81,-161],
  [-66,-146,85,-2.91,2,.245,.86,-136],
  [79,-139,81,-.10,0,.24,.95,-126],
  [-35,-148,59,-1.94,0,.159,.92,-110],
  [32,-126,72,-1.06,1,.132,.92,-104],
  [60,-82,90,.26,2,.114,.69,-66],
  [-65,-94,87,3.1,0,.108,.69,-73],
  [-15,-67,64,-2.65,2,.085,.90,-46],
  [16,-63,68,-.35,0,.073,.93,-43],
  [5,-163,58,-1.45,2,.094,.84,-126],
  [2,-119,47,-1.64,1,.075,.78,-98]
];
function pot(c,night) {
  const rand=random(77);
  let body=gradient(c.createLinearGradient(-81,0,81,0),...(night?['#061b20','#123c40','#1d4546','#17484c','#788068']:['#112225','#24443d','#23564a','#377060','#da9153']));
  c.beginPath();c.moveTo(-79,0);c.lineTo(-62,86);c.bezierCurveTo(-56,106,56,106,62,86);c.lineTo(79,0);c.fillStyle=body;c.fill();
  ellipse(c,0,84,63,13,'#102a26a1');
  c.beginPath();c.moveTo(-82,-3);c.lineTo(-80,20);c.bezierCurveTo(-64,37,64,37,80,20);c.lineTo(82,-3);c.fillStyle='#061e1fd6';c.fill();
  c.fillStyle=body;c.fillRect(-84,-3,168,18);
  ellipse(c,0,15,84,13,body);
  for(let i=0;i<750;i++){
    const y=rand()*86,x=(rand()-.5)*(143-y*.38);
    ellipse(c,x,y,rand()*.8,rand()*.7,i%2?'#f8db9940':'#051c2560');
  }
  c.beginPath();c.ellipse(0,12,83,12,0,0,Math.PI);c.strokeStyle='#b99c60';c.lineWidth=1.8;c.stroke();
  ellipse(c,0,-3,84,13,gradient(c.createLinearGradient(-70,0,84,0),'#42776b','#eece85','#f9b55a'));
  ellipse(c,0,-3,77,10,'#152322');
  for(let i=0;i<162;i++){
    const a=rand()*6.28,r=rand()**.5;
    ellipse(c,73*Math.cos(a)*r,-2+9*Math.sin(a)*r,rand()*3.2,rand()*1.7,['#593927','#38291d','#cea268','#281d1a','#93603c'][i%5]);
  }
  c.lineWidth=1.6;c.strokeStyle='#e6c57f';c.beginPath();c.arc(0,60,20,0,Math.PI*2);c.stroke();
  sprout(c,0,62,1.1,'#f5d58c');
}
function desk(c,w,h,night) {
  const rand=random(99);
  c.fillStyle=gradient(c.createLinearGradient(0,.628*h,0,.80*h),...(night?['#48616b','#1d3743','#102933','#071c20']:['#e7a567','#ad6039','#673e2b','#13221e']));
  c.fillRect(-w*.5,h*.628,2*w,h*.24);
  for(let i=0;i<600;i++){
    const y=h*(.628+rand()*.164),x=(rand()*1.9-.43)*w,dx=h*rand()*.37;
    line(c,i%2?'#ffc97d30':'#280b142e',rand()*.002*h,[x,y],[x+dx*.61,y+.7],[x+dx,y]);
  }
  for(const y of [.63,.649,.679,.719,.772]){
    line(c,'#30191aba',h*.003,[-w*.5,y*h],[1.5*w,y*h]);
    line(c,'#ffe8a15c',h*.001,[-w*.5,y*h+1.4],[1.5*w,y*h+1.4]);
  }
  c.fillStyle='#11221e';c.fillRect(-w*.5,h*.775,w*2,h*.5);
  c.fillStyle='#523628';c.fillRect(-w*.5,h*.775,w*2,h*.013);
  c.fillStyle='#211b1c';c.fillRect(-w*.5,h*.789,w*2,h*.018);
  // shadow of the pot on the worktop
  for(let i=0;i<14;i++)ellipse(c,w/2-i*.003*h,h*.683,h*(.065+.005*i),h*(.013+i*.00082),'#18161a26');
}
// The workbench props are drawn in units of 1/1000th of screen height.
function props(c,w,h,night) {
  const offset=Math.min(.36*w/h,.276);
  c.save();c.translate(w*.5-offset*h,h*.678);c.scale(h*.001,h*.001);
  ellipse(c,-13,1,65,9,'#1c121894');
  c.lineWidth=8;c.strokeStyle=night?'#9e6342':'#cf743c';c.beginPath();c.ellipse(-39,-35,16,17,0,0,Math.PI*2);c.stroke();
  c.fillStyle=gradient(c.createLinearGradient(-38,0,36,0),'#602e23','#a0502f','#de753c',night?'#c29567':'#ffc97e');
  c.beginPath();c.moveTo(-36,-60);c.lineTo(-32,-11);c.quadraticCurveTo(-31,2,0,2);c.quadraticCurveTo(31,2,32,-11);c.lineTo(36,-60);c.fill();
  ellipse(c,0,-60,36,7,'#ffe0b0');ellipse(c,0,-59,32,5.2,'#4a291b');
  c.strokeStyle='#ffcd96';c.lineWidth=1.8;c.beginPath();c.ellipse(0,-16,33,7,0,0,Math.PI);c.stroke();
  c.restore();
  c.save();c.translate(w/2+offset*h,h*.67);c.scale(h*.001,h*.001);
  ellipse(c,0,5,92,8,'#170d178c');
  for(const [j,clr] of ['#563b2b','#355448','#a96231'].entries()){
    c.save();c.translate(j===1?9:0,-14*j);
    poly(c,clr,[-60,-12],[60,-12],[70,-22],[-49,-22]);
    c.fillStyle=clr;c.fillRect(-60,-12,120,16);
    c.fillStyle='#dfb988';c.fillRect(-42,-10,101,11);
    line(c,'#654432',1,[-42,-5],[59,-5]);c.restore();
  }
  c.save();c.translate(-8,-52);c.rotate(-.13);
  c.fillStyle='#102823';c.fillRect(-15,-22,30,29);
  ellipse(c,0,7,15,3,'#172a21');ellipse(c,0,-22,15,3,'#527766');
  c.fillStyle='#c99a58';c.fillRect(-9,-33,18,10);
  for(let i=-1;i<=1;i++)line(c,'#f6cb87',1.9,[-1,-28],[i*13,-72+5*i]);
  c.restore();c.restore();
}

export function garden(canvas) {
  const out=canvas.getContext('2d',{alpha:false});
  let w,h,d,night,sky,ribs,bench,foreground,items,leaves,bulb;
  let textures=[];
  function buffer(width,height,paint,density=d) {
    const b=document.createElement('canvas');
    textures.push(b);
    const densityLimit=Math.min(density,4096/width,4096/height);
    b.width=Math.ceil(width*densityLimit);b.height=Math.ceil(height*densityLimit);
    const c=b.getContext('2d');
    c.scale(b.width/width,b.height/height);paint(c);
    return {b,width,height};
  }
  function resize(dark){
    const W=canvas.clientWidth,H=canvas.clientHeight;
    if(!W||!H||W===w&&H===h&&night===dark)return;
    for(const tex of textures){tex.width=1;tex.height=1}
    textures=[];w=W;h=H;night=dark;
    d=Math.min(2,devicePixelRatio||1,Math.sqrt(1.85e6/(w*h)));
    canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);
    out.setTransform(d,0,0,d,0,0);
    const sw=w*1.67+.19*h,sh=h*1.25;
    sky=[0,1,2].map(i=>buffer(sw,sh,c=>drawLandscape(c,sw,sh,i,night),d*.83));
    ribs=buffer(w*1.4,h*.98,c=>{c.translate(w*.2,h*.15);frame(c,w,h,night)});
    bench=buffer(w*1.36,h*.48,c=>{c.translate(w*.18,-.6*h);desk(c,w,h,night)});
    items=buffer(w*1.2,h*.3,c=>{c.translate(.1*w,-.47*h);props(c,w,h,night)});
    foreground=buffer(w*1.14,h*1.12,c=>{c.translate(w*.07,h*.06);drawIvy(c,w,h,night)});
    bulb=buffer(h*.25,h*.52,c=>lantern(c,.125*h,.36*h,h*.001,night));
    const rnd=random(1927);
    leaves=branches.map(([x,y,l,a,shade,z,flat])=>buffer(2.2*l,2.2*l,c=>fan(c,1.1*l,1.1*l,l,a,shade,rnd,night,flat),Math.max(1.6,d*h/950)));
  }
  const rnd=random(1414);
  const dust=Array.from({length:46},()=>[rnd(),rnd(),rnd(),rnd()]);
  function draw(pose,gain,time) {
    if(!w)return;
    const view=viewpoint(w,h,pose,gain);
    function place(tex,z,x,y) {
      const {x:dx,y:dy,scale}=view.layer(z);
      out.drawImage(tex.b,x*scale+dx,y*scale+dy,tex.width*scale,tex.height*scale);
    }
    out.fillStyle=night?'#0b1830':'#ba6963';out.fillRect(0,0,w,h);
    const [cloud,mountain,tree]=sky;
    for(const [tex,z] of [[cloud,6],[mountain,1.72],[tree,.92]]){
      const {x,y,scale}=view.layer(z);
      const l=x+(w-tex.width)*scale*.5,t=y+(h-tex.height)*scale*.5;
      if(tex===cloud){
        if(t>0)out.drawImage(tex.b,0,0,tex.b.width,1,0,0,w,t+1);
        if(l>0){
          out.drawImage(tex.b,0,0,1,tex.b.height,0,t,l+1,tex.height*scale);
        }
        const right=l+tex.width*scale;
        if(right<w)out.drawImage(tex.b,tex.b.width-1,0,1,tex.b.height,right-1,t,w-right+1,tex.height*scale);
      }
      out.drawImage(tex.b,l,t,tex.width*scale,tex.height*scale);
    }
    place(ribs,.41,-w*.2,-h*.15);
    place(bench,.18,-w*.18,h*.6);
    place(items,.18,-w*.10,h*.47);
    const px=w*.5, py=h*.591;
    const unit=Math.min(h*.001,w*.00252);
    const coord=(x,y,z)=>view.point(px+x*unit,py+y*unit,z);
    const potAt=coord(0,0,.18);
    out.save();out.translate(potAt.x,potAt.y);
    const sc=unit*view.layer(.18).scale;
    out.scale(sc,sc);pot(out,night);out.restore();
    const root=coord(0,0,.18),base=coord(-6,-125,.211),tip=coord(3,-220,.235);
    function stem(y){
      const t=-y/220, u=1-t;
      return {x:u*u*root.x+2*u*t*base.x+t*t*tip.x, y:u*u*root.y+2*u*t*base.y+t*t*tip.y};
    }
    const green=night?'#114335':'#385126';
    out.lineCap='round';
    for(const [len,col] of [[9,green],[2,night?'#2d9a78':'#a8b950']]) {
      out.strokeStyle=col;out.lineWidth=unit*len;
      out.beginPath();out.moveTo(root.x,root.y);out.quadraticCurveTo(base.x,base.y,tip.x,tip.y);out.stroke();
    }
    for(let i=0;i<branches.length;i++){
      const [x,y,l,,,z,,joint]=branches[i];
      const a=stem(joint),b=coord(x,y,z);
      b.x+=unit*1.3*Math.sin(time*.0014+i);
      const mid={x:a.x*.6+b.x*.4,y:a.y*.3+b.y*.7};
      out.beginPath();out.moveTo(a.x,a.y);out.quadraticCurveTo(mid.x,mid.y,b.x,b.y);
      out.lineWidth=unit*4.2;out.strokeStyle=green;out.stroke();
      out.lineWidth=unit*1.4;out.strokeStyle=night?'#4e9466':'#9aa643';out.stroke();
      const span=unit*view.layer(z).scale*2.2*l;
      out.drawImage(leaves[i].b,b.x-span*.5,b.y-span*.5,span,span);
    }
    const bx=.5*w-Math.min(.316*w,.364*h);
    place(bulb,.064,bx-.125*h,-.12*h);
    for(const [i,j,size,offset] of dust){
      const p=view.point(w*i+Math.sin(time*.0005+offset*40)*.021*h, h*(.17+((j-time*.000015+1000)%1)*.49),offset*.38);
      out.globalAlpha=.45+.38*Math.sin(time*.002+offset*80);
      const r=h*(.00068+size*.0015);
      if(night)glow(out,p.x,p.y,r*6,'#ffdf59aa');
      ellipse(out,p.x,p.y,r,r,night?'#fffa91':'#fff7b7');
    }
    out.globalAlpha=1;
    place(foreground,-.081,-.07*w,-.06*h);
  }
  return {resize,draw};
}
