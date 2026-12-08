import numpy as np, subprocess, sys
O='/workspace/ambiloop/out/'
def readwav(fn):
    raw=subprocess.run(['ffmpeg','-v','error','-i',fn,'-f','f32le','-ac','2','-ar','48000','-'],capture_output=True).stdout
    return np.frombuffer(raw,dtype=np.float32).reshape(-1,2)[:,0]
def run(dec,clipf,unitf,label):
    d=readwav(dec); clip=np.fromfile(O+clipf,dtype=np.float32); unit=np.fromfile(O+unitf,dtype=np.float32); L=len(unit); N=len(clip)
    exp=np.tile(unit,int(np.ceil(len(d)/L))+1)[:len(d)]
    # alignment: search lag in +-2000 samples using first 5s
    seg=slice(48000,48000*6); best=None
    for lag in range(-1500,1500,1):
        a=d[seg.start+lag:seg.stop+lag]; c=np.dot(a,exp[seg])
        if best is None or c>best[0]: best=(c,lag)
    lag=best[1]; print(f'[{label}] decoded {len(d)} samples ({len(d)/48000:.3f}s); best alignment lag = {lag} samples')
    d=d[lag:] if lag>0 else d
    n=min(len(d),len(exp)); d=d[:n]; e=exp[:n]
    err=d-e
    # SNR of codec in 100ms blocks, near joins vs elsewhere
    B=4800; joins=[k*L for k in range(1,n//L+1) if k*L+B<n]
    snr=lambda a,b: 10*np.log10(np.sum(b**2)/max(1e-20,np.sum((a-b)**2)))
    near=[snr(d[j-2400:j+2400],e[j-2400:j+2400]) for j in joins]
    allb=[snr(d[i:i+B],e[i:i+B]) for i in range(B,n-B,B)]
    print(f'  Opus SNR near joins: {np.round(near,1)} dB; overall blocks median {np.median(allb):.1f} dB (min {min(allb):.1f})')
    D=np.diff(d); typ=np.sqrt(np.mean(D*D))
    for j in joins:
        w=D[j-3:j+3]; print(f'  join @ {j/48000:.3f}s: max |step| within +-3 samples = {np.max(np.abs(w)):.4f}  (global rms step {typ:.4f}, global max {np.max(np.abs(D)):.4f})')
        # 10ms RMS env across join (+-100ms)
        w=480; env=np.array([np.sqrt(np.mean(d[j+(i-10)*w:j+(i-9)*w]**2)) for i in range(20)])
        print(f'  RMS envelope +-100ms around join (10ms windows): min {env.min():.4f} max {env.max():.4f}  max window-to-window change {np.max(np.abs(np.diff(env)))/env.mean()*100:.1f}% of mean')
    # naive loop of raw clip decoded-equivalent for comparison
    nv=np.tile(clip,3); Dn=np.diff(nv); jn=N
    print(f'  [naive loop, no crossfade] step at join = {abs(nv[jn]-nv[jn-1]):.4f} vs rms step {np.sqrt(np.mean(Dn**2)):.4f}; RMS env 10ms before/after join = {np.sqrt(np.mean(nv[jn-480:jn]**2)):.3f} / {np.sqrt(np.mean(nv[jn:jn+480]**2)):.3f}')
    # also energy before/after in crossfaded
    return
run(O+'mm_dec.wav','mm_clip0.f32','mm_unit0.f32','mismatched-level test clip, 3 s crossfade')
