// POTIFY Depth — coordinates and rendering are independent of the camera provider.
export { createTracker } from './potify-tracker.mjs';

export const neutral = Object.freeze({x:0,y:0,z:0});
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const axis = value => Number.isFinite(value) ? clamp(value, -1, 1) : 0;

/**
 * Off-axis projection for a window fixed at z=0. Screen coordinates in pixels.
 * Positive layer distances go into the page. Depth zero never moves.
 * Scene coordinates in layer() are authored as the neutral projected view.
 */
export function viewpoint(width, height, pose=neutral, gain=1) {
  if(!(width>0 && height>0)) throw new RangeError('A non-empty viewport is required');
  const reach = Math.min(width*.255,height*.155) * clamp(gain,0,1.5);
  const x = axis(pose.x)*reach, y = -axis(pose.y)*reach*.76;
  const distance = 1-axis(pose.z)*.22*clamp(gain,0,1.5);
  function layer(depth) {
    if(!Number.isFinite(depth) || depth<=-.6) throw new RangeError('Layer too close to viewer');
    const k=depth/(distance+depth), s=distance*(1+depth)/(distance+depth);
    return {x:width*.5*(1-s)+x*k, y:height*.5*(1-s)+y*k, scale:s};
  }
  function point(u,v,depth) {
    const o=layer(depth);
    return {x:o.x+u*o.scale, y:o.y+v*o.scale};
  }
  return {width,height,x,y,distance,point,layer};
}

/** Apply to a CSS layer filling a stage, with transform-origin: top left. */
export function cssTransform(view, depth) {
  const {x,y,scale}=view.layer(depth);
  return 'matrix('+[scale,0,0,scale,x,y].join(',')+')';
}

/** Reposition a Three.js PerspectiveCamera without toe-in. Local +Z faces the viewer.
 * Parent the camera under a Group to place the screen plane anywhere in the world.
 * Do not call lookAt() or updateProjectionMatrix() after this function in the same frame.
 */
export function applyThreeCamera(camera, view, {height=2, distance=2}={}) {
  const {near,far}=camera;
  if(!(height>0 && distance>0 && near>0 && far>near)) throw new RangeError('Invalid frustum');
  const unit=height/view.height, a=unit*view.width/2,b=height/2;
  const ex=view.x*unit,ey=-view.y*unit,ez=distance*view.distance;
  const f=near/ez;
  camera.position.set(ex,ey,ez);
  camera.quaternion.identity();
  camera.projectionMatrix.makePerspective((-a-ex)*f,(a-ex)*f,(b-ey)*f,(-b-ey)*f,near,far,camera.coordinateSystem);
  camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
  camera.updateMatrixWorld();
  return camera;
}

/** Pointer alternative. Single-finger drag and two-finger distance use the same pose contract. */
export function bindDrag(element,onPose) {
  let current={...neutral},anchor=null;
  const pointers=new Map();
  const point=e=>({x:e.clientX,y:e.clientY});
  function begin(){
    const [a,b]=pointers.values();
    anchor=a?{...a,pose:current,span:b?Math.hypot(a.x-b.x,a.y-b.y):0}:null;
  }
  function down(e) {
    if(e.button!==0||pointers.size===2)return;
    element.setPointerCapture?.(e.pointerId);
    pointers.set(e.pointerId,point(e));begin();
  }
  function move(e){
    if(!pointers.has(e.pointerId))return;
    pointers.set(e.pointerId,point(e));
    const [a,b]=pointers.values(),r=element.getBoundingClientRect();
    const len=Math.max(1,Math.min(r.width,r.height));
    const p=anchor.pose;
    current=b?{...p,z:axis(p.z+(Math.hypot(a.x-b.x,a.y-b.y)-anchor.span)/(.35*len))}
    :{x:axis(p.x+(a.x-anchor.x)/(.36*len)),y:axis(p.y-(a.y-anchor.y)/(.36*len)),z:p.z};
    onPose(current);
  }
  function end(e){if(pointers.delete(e.pointerId)) begin()}
  const handlers={pointerdown:down,pointermove:move,pointerup:end,pointercancel:end,lostpointercapture:end};
  for(const [name,handler] of Object.entries(handlers))element.addEventListener(name,handler);
  return {
    set(pose){current={x:axis(pose.x),y:axis(pose.y),z:axis(pose.z)};begin()},
    recenter(){current={...neutral};begin();onPose(current)},
    destroy(){pointers.clear();for(const [name,handler] of Object.entries(handlers))element.removeEventListener(name,handler)}
  };
}
