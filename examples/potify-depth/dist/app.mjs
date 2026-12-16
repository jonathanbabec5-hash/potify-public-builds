import {bindDrag,createTracker,neutral} from './depth/potify-depth.mjs';
import {garden} from './garden.mjs';
const el=id=>document.getElementById(id);
const canvas=el('garden'), scene=garden(canvas), stage=el('stage');
const camera=el('camera'), reset=el('reset'), light=el('light');
const hint=el('hint'),depth=el('depth'),reverse=el('reverse'),quiet=el('quiet');
const settings=el('settings'), defaultQuiet=matchMedia('(prefers-reduced-motion: reduce)').matches;
const initialHint=hint.textContent;
let pose={...neutral},goal={...neutral},state='idle',night=false;
let animation=0,drawNeeded=true,lastFrame=0,clock=0;
const active=()=>state!=='idle'&&state!=='error';
function render(now) {
  animation=0;
  const dt=Math.min(Math.max(1,now-lastFrame),70);
  let moving=false;
  for(const k in pose)if(Math.abs(goal[k]-pose[k])>.0003)moving=true;
  if(drawNeeded||moving||(!quiet.checked&&now-lastFrame>=49)){
    const f=1-Math.exp(-dt/(active()?28:47));
    for(const k in pose)pose[k]=moving?pose[k]+(goal[k]-pose[k])*f:goal[k];
    if(!quiet.checked)clock+=dt;
    scene.draw({...pose,x:pose.x*(reverse.checked?-1:1)},Number(depth.value)/100,clock);
    drawNeeded=false;lastFrame=now;
  }
  if(!document.hidden&&(moving||!quiet.checked))animation=requestAnimationFrame(render);
}
function request(){drawNeeded=true;if(!animation)animation=requestAnimationFrame(render)}
function resize(){scene.resize(night);request()}
let settle=0;
new ResizeObserver(()=>{clearTimeout(settle);settle=setTimeout(resize,110)}).observe(canvas);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)request()});
function setPose(p){goal=p;request()}
const drag=bindDrag(canvas,p=>{
  if(active())return;
  setPose(p);
  reset.hidden=!p.x&&!p.y&&!p.z;
  hint.textContent=reset.hidden?initialHint:'Pinch for depth. Tap the crosshair to reset.';
});
function status({state:next,message}){
  state=next;
  const using=active();
  stage.classList.toggle('active',using);
  camera.querySelector('span').textContent=using?(['requesting','loading'].includes(state)?'Cancel':'Stop tracking'):state==='error'?'Try camera again':'Start head tracking';
  camera.querySelector('use').setAttribute('href',using?'#off':'#face');
  if(state==='idle'||state==='error'||state==='requesting'){
    drag.set(neutral);setPose(neutral);
  }
  reset.hidden=!['tracking','calibrating','lost'].includes(state);
  hint.textContent=state==='idle'?initialHint:state==='tracking'?'Lean left or right. Keep your phone still.':message;
}
const tracker=createTracker({onPose:setPose,onStatus:status});
camera.onclick=()=>{if(active())tracker.stop();else tracker.start()};
reset.onclick=()=>{if(active())tracker.recenter();else drag.recenter()};
canvas.ondblclick=()=>{if(!active())drag.recenter()};
canvas.onkeydown=e=>{
  if(active())return;
  const step=({ArrowLeft:['x',-.17],ArrowRight:['x',.17],ArrowUp:['y',.17],ArrowDown:['y',-.17],'+':['z',.18],'=':['z',.18],'-':['z',-.18]})[e.key];
  if(e.key==='Home'){e.preventDefault();drag.recenter();return}
  if(!step)return;
  e.preventDefault();
  const [axis,delta]=step;
  setPose({...goal,[axis]:Math.max(-1,Math.min(1,goal[axis]+delta))});
  drag.set(goal);reset.hidden=false;
};
light.onclick=()=>{
  night=!night;
  light.querySelector('use').setAttribute('href',night?'#sun':'#moon');
  light.title=night?'Switch to daylight':'Switch to night';
  light.setAttribute('aria-label',light.title);
  resize();
};
el('tune').onclick=()=>settings.showModal();
el('done').onclick=()=>settings.close();
settings.onclick=e=>{if(e.target===settings){
  const r=settings.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)settings.close();
}};
function update(){el('amount').value=depth.value+'%';request()}
[depth,reverse,quiet].forEach(control=>control.oninput=update);
el('restore').onclick=()=>{depth.value='100';quiet.checked=defaultQuiet;reverse.checked=false;update()};
quiet.checked=defaultQuiet;
resize();
