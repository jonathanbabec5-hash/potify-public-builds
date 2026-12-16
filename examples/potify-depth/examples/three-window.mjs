// Example adapter for an existing Three.js game. Plug into your existing render loop.
// Put the tracker directly under your public asset root or adjust this import.
import {applyThreeCamera, bindDrag, createTracker, neutral, viewpoint} from '../dist/depth/potify-depth.mjs';

export function mountWindow({canvas, camera, gain=1, height=2, distance=2, onStatus=()=>{}}) {
  let pose=neutral, live=false;
  const action=canvas.style.touchAction;
  canvas.style.touchAction='none';
  const touch=bindDrag(canvas, p=>{if(!live)pose=p});
  const tracker=createTracker({
    onPose(p){ pose=p },
    onStatus(status){
      live=!['idle','error'].includes(status.state);
      if(!live){pose=neutral;touch.set(neutral)}
      onStatus(status);
    }
  });
  return {
    start:tracker.start,
    stop:tracker.stop,
    recenter(){if(live)tracker.recenter();else touch.recenter()},
    update(){
      const w=canvas.clientWidth,h=canvas.clientHeight;
      if(w && h)applyThreeCamera(camera,viewpoint(w,h,pose,gain),{height,distance});
    },
    destroy(){
      tracker.destroy();touch.destroy();canvas.style.touchAction=action;
    }
  };
}
