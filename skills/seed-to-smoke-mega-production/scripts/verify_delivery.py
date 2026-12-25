#!/usr/bin/env python3
"""Reject truncated, gapped or desynchronized portrait MP4s before delivery."""
import argparse,json,math,subprocess,sys
from fractions import Fraction
def probe(path, *opts):
    return json.loads(subprocess.check_output(['ffprobe','-v','error',*opts,'-of','json',path]))
def rate_value(value):
    if isinstance(value,bool) or not isinstance(value,(int,float,str,Fraction)):
        raise ValueError('invalid frame rate')
    rate=Fraction(str(value))
    if rate<=0: raise ValueError('invalid frame rate')
    return rate

def check_profile(video,width,height,fps):
    errors=[]
    if type(width) is not int or type(height) is not int or width<=0 or height<=0 or width*16!=height*9:
        errors.append('invalid planned portrait dimensions')
    elif (video.get('width'),video.get('height'))!=(width,height):
        errors.append(f"planned dimensions mismatch: actual {video.get('width')}x{video.get('height')} vs planned {width}x{height}")
    try:
        actual=rate_value(video.get('avg_frame_rate')); wanted=rate_value(fps)
        if actual!=wanted: errors.append(f'planned frame rate mismatch: actual {actual} vs planned {wanted}')
    except (ValueError,ZeroDivisionError,OverflowError):
        errors.append('invalid planned or actual frame rate')
    return errors

def check(path, expected=None, decode=False, *, width=None,height=None,fps=None):
    profile=(width,height,fps)
    want_profile=all(x is not None for x in profile)
    if any(x is not None for x in profile) and not want_profile:
        return ['planned width, height and fps must be supplied together'],{}
    if expected is not None and (isinstance(expected,bool) or not isinstance(expected,(int,float)) or not math.isfinite(expected) or expected<=0):
        return ['planned duration must be finite and positive'],{}
    j=probe(path,'-show_streams','-show_format')
    streams=j['streams']
    errors=[]
    v=[s for s in streams if s['codec_type']=='video']; a=[s for s in streams if s['codec_type']=='audio']
    if len(v)!=1 or len(a)!=1:return ['expected exactly one video and one audio stream'],{}
    v,a=v[0],a[0]
    vd,ad=float(v.get('duration',0)),float(a.get('duration',0))
    rate=float(rate_value(v['avg_frame_rate']))
    if not all(math.isfinite(x) and x>0 for x in (vd,ad)): errors.append('invalid stream duration')
    if want_profile: errors.extend(check_profile(v,width,height,fps))
    if abs(vd-ad)>0.10:errors.append(f'picture/audio length mismatch: {vd:.3f}s vs {ad:.3f}s')
    if expected is not None and (abs(vd-expected)>.10 or abs(ad-expected)>.10):errors.append('streams do not cover planned timeline')
    if abs(float(v.get('start_time',0))-float(a.get('start_time',0)))>.10:errors.append('stream start mismatch')
    if v['width']*16!=v['height']*9 or v['codec_name']!='h264' or a['codec_name']!='aac' or v.get('pix_fmt')!='yuv420p':errors.append('unexpected playback format')
    p=probe(path,'-show_packets','-show_entries','packet=stream_index,pts_time,dts_time,duration_time')['packets']
    for s,step in [(v,1/rate),(a,1024/int(a['sample_rate']))]:
        k=s['index']; pp=[x for x in p if x['stream_index']==k]
        if not pp: errors.append(f'empty packet stream {k}'); continue
        ordered=sorted(pp,key=lambda x:float(x['pts_time'])); pts=[float(x['pts_time']) for x in ordered]; dts=[float(x['dts_time']) for x in pp]
        if any(b<=a for a,b in zip(dts,dts[1:])): errors.append(f'non-monotonic DTS stream {k}')
        if any(b<=a or abs((b-a)-float(q.get('duration_time',step)))>.006 for q,a,b in zip(ordered,pts,pts[1:])):errors.append(f'PTS gap/duplicate stream {k}')
        if s['codec_type']=='video':
            if abs(len(pp)-round(vd*rate))>1: errors.append('frame count mismatch')
            if want_profile:
                try:
                    target_step=float(1/rate_value(fps))
                    tolerance=max(.0001,min(.002,2*float(rate_value(v['time_base']))))
                    if any(abs((b-a)-target_step)>tolerance for a,b in zip(pts,pts[1:])):
                        errors.append('video presentation timestamps do not match planned CFR cadence')
                except (ValueError,ZeroDivisionError,OverflowError,KeyError):
                    errors.append('invalid video timing metadata')
    if decode:
        proc=subprocess.run(['ffmpeg','-v','error','-xerror','-i',path,'-map','0:v:0','-map','0:a:0','-f','null','-'],capture_output=True)
        if proc.returncode:errors.append('full decode failed')
    return errors,{'video_seconds':vd,'audio_seconds':ad,'fps':rate,'frames':int(v.get('nb_frames',0)),'width':v['width'],'height':v['height'],'fps_fraction':str(rate_value(v['avg_frame_rate'])),'planned_profile_checked':want_profile}
if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__);p.add_argument('files',nargs='+');p.add_argument('--expected',type=float);p.add_argument('--width',type=int);p.add_argument('--height',type=int);p.add_argument('--fps',help='exact rate, e.g. 30 or 30000/1001');p.add_argument('--decode',action='store_true');p.add_argument('--delivery',action='store_true',help='require planned profile, duration and decode');args=p.parse_args()
    if args.delivery and (args.expected is None or args.width is None or args.height is None or args.fps is None or not args.decode):
        p.error('--delivery requires --expected, --width, --height, --fps and --decode')
    failed=False
    for f in args.files:
        try: err,stats=check(f,args.expected,args.decode,width=args.width,height=args.height,fps=args.fps)
        except Exception as e: err,stats=[str(e)],{}
        print(json.dumps({'file':f,'pass':not err,'errors':err,**stats}),flush=True);failed|=bool(err)
    sys.exit(int(failed))
