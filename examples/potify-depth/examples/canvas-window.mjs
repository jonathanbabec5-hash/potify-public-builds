import { viewpoint } from '../dist/depth/potify-depth.mjs';

// Draw a scene using pre-rendered layers ordered from far to near, each with a
// CanvasImageSource, a neutral destination rectangle in CSS pixels and a depth.
// The parent owns canvas sizing, the main animation loop and onPose.
export function drawLayers(ctx, layers, pose, gain=1) {
  const {width, height, clientWidth:w, clientHeight:h}=ctx.canvas;
  if (!w || !h) return;
  const view=viewpoint(w,h,pose,gain);
  ctx.save();
  try {
    ctx.setTransform(width/w,0,0,height/h,0,0);
    ctx.clearRect(0,0,w,h);
    for(const {image,depth,x=0,y=0,width=w,height=h} of layers) {
      const {x:dx, y:dy, scale:s} = view.layer(depth);
      ctx.drawImage(image,dx+s*x,dy+s*y,s*width,s*height);
    }
  } finally {
    ctx.restore();
  }
}
