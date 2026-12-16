export type Pose = {x:number; y:number; z:number};
export type TrackerState = 'idle' | 'requesting' | 'loading' | 'calibrating' | 'tracking' | 'lost' | 'error';
export interface TrackingStatus { state:TrackerState; message:string }
export interface TrackerOptions {
  onPose?:(pose:Pose)=>void;
  onStatus?:(status:TrackingStatus)=>void;
  assetsURL?:string|URL;
}
export interface Tracker {
  start(): Promise<boolean>;
  stop():void;
  recenter():boolean;
  destroy():void;
}
export function createTracker(options?:TrackerOptions):Tracker;
export const neutral:Readonly<Pose>;
export interface ProjectedPoint {x:number; y:number}
export interface Viewpoint {
  width:number; height:number; x:number; y:number; distance:number;
  point(x:number, y:number, depth:number):ProjectedPoint;
  layer(depth:number):ProjectedPoint & {scale:number};
}
export function viewpoint(width:number,height:number,pose?:Pose,gain?:number):Viewpoint;
export function cssTransform(view:Viewpoint,depth:number):string;
export function applyThreeCamera<T extends {position:object; quaternion:object; near:number; far:number; projectionMatrix:object; projectionMatrixInverse:object; updateMatrixWorld():void}>(camera:T,view:Viewpoint,options?:{height?:number;distance?:number}):T;
export function bindDrag(element:HTMLElement,onPose:(pose:Pose)=>void):{set(pose:Pose):void;recenter():void;destroy():void};
