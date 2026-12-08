import numpy as np, sys
O='/workspace/ambiloop/out/'
def f32(n): return np.fromfile(O+n,dtype=np.float32)
clip=f32('clip0.f32'); unit=f32('unit0.f32'); L=len(unit); N=len(clip); X=N-L
print('clip N',N,'unit L',L,'X',X)
def rough(x,i,w=48): # rms of first difference in window
    d=np.diff(x[max(0,i-w):i+w]); return np.sqrt(np.mean(d*d))
def report(name,x,j):
    d=np.diff(x); step=abs(x[j]-x[j-1])
    typ=np.sqrt(np.mean(d*d)); mx=np.max(np.abs(d))
    print(f'{name}: step at join={step:.5f}  typical rms step={typ:.5f}  ratio={step/typ:.2f}  max step anywhere={mx:.4f}  local roughness(+-1ms)/global={rough(x,j)/typ:.2f}')
# 1. the exact unit tiled twice (what the exporter feeds the encoder)
t=np.tile(unit,3); report('crossfaded loop (exact)',t,L)
# 2. naive loop of raw clip (no crossfade) for comparison
t2=np.tile(clip,3); report('naive loop of raw clip',t2,N)
# 3. RMS envelope around the join, 10ms windows
def env(x,j,k=30,w=480):
    return np.array([np.sqrt(np.mean(x[j+(i-k)*w:j+(i-k+1)*w]**2)) for i in range(2*k)])
e=env(t,L); print('RMS env 10ms windows around join: min/max/mean/std = %.4f %.4f %.4f %.4f  (rel std %.1f%%)'%(e.min(),e.max(),e.mean(),e.std(),100*e.std()/e.mean()))
e2=env(t2,N); print('naive: rel std %.1f%%'%(100*e2.std()/e2.mean()))
# 4. long-term smoothness of RMS inside the fade zone vs outside
w=2400; r=np.array([np.sqrt(np.mean(unit[i:i+w]**2)) for i in range(0,L-w,w)])
print('unit RMS (50ms) in crossfade zone mean %.4f vs outside %.4f'%(r[:X//w].mean(), r[X//w+1:].mean()))
