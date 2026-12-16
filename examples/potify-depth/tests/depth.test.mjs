import {test} from 'node:test';
import assert from 'node:assert/strict';
import {viewpoint,bindDrag,cssTransform,applyThreeCamera} from '../dist/depth/potify-depth.mjs';

test('neutral and glass-plane coordinates stay fixed',()=>{
  for(const [w,h] of [[390,844],[375,667],[932,430],[1440,960]]){
    for(const z of [-.08,0,1,3,6]) {
      const v=viewpoint(w,h), uv=v.point(33,80,z);
      assert.deepEqual(uv,{x:33,y:80});
    }
    const v=viewpoint(w,h,{x:1,y:1,z:.6});
    assert.deepEqual(v.point(33,80,0),{x:33,y:80});
    assert.equal(cssTransform(v,0),'matrix(1,0,0,1,0,0)');
  }
});
test('a right/up lean displaces the far field farther than the near field',()=>{
  const v=viewpoint(393,852,{x:1,y:1,z:0});
  const sample=z=>v.point(196,426,z);
  assert.ok(sample(5).x>sample(1).x && sample(1).x>196);
  assert.ok(sample(5).y<sample(1).y && sample(1).y<426);
  assert.ok(sample(-.1).x<196);
  assert.ok(viewpoint(393,852,{z:.8}).layer(4).scale<1);
});
test('sanitizes invalid coordinates and bounds near layers',()=>{
  assert.deepEqual(viewpoint(375,667,{x:NaN,y:Infinity,z:999}).layer(.22),viewpoint(375,667,{z:1}).layer(.22));
  assert.throws(()=>viewpoint(0,200));assert.throws(()=>viewpoint(100,200).layer(-1));
});
test('Three camera frustum agrees with the off-axis canvas transform',()=>{
  const cam={near:.1,far:1000,position:{set(x,y,z){Object.assign(this,{x,y,z})}},quaternion:{identity(){}},projectionMatrix:{makePerspective(...args){this.values=args}},
    projectionMatrixInverse:{copy(){return this},invert(){}},updateMatrixWorld(){}};
  const w=390,h=844;
  const v=viewpoint(w,h,{x:.63,y:.73,z:-.48});
  applyThreeCamera(cam,v);
  const [l,r,t,b]=cam.projectionMatrix.values;
  const {x,y,z}=cam.position;
  for(const d of [-.12,0,1,6]){
    const worldX=(82-w/2)*2/h*(1+d),worldY=(h/2-123)*2/h*(1+d);
    const u=w*((worldX-x)*.1/(z+2*d)-l)/(r-l);
    const a=h*(t-(worldY-y)*.1/(z+2*d))/(t-b);
    const p=v.point(82,123,d);
    assert.ok(Math.abs(p.x-u)<1e-9 && Math.abs(p.y-a)<1e-9);
  }
});
test('single drag, two-finger pinch, reset and destroy',()=>{
  const el=new EventTarget();el.getBoundingClientRect=()=>({width:390,height:844});
  let p;const bind=bindDrag(el,pose=>p=pose);
  function send(type,i,x,y){el.dispatchEvent(Object.assign(new Event('pointer'+type),{button:0,pointerId:i,clientX:x,clientY:y}))}
  send('down',1,100,200);send('move',1,180,180);assert.ok(p.x>0&&p.y>0);
  send('down',2,200,180);send('move',2,320,180);assert.ok(p.z>.5);
  send('up',2,320,180);send('up',1,180,180);
  bind.recenter();bind.destroy();send('down',1,200,200);send('move',1,20,100);assert.deepEqual(p,{x:0,y:0,z:0});
});
