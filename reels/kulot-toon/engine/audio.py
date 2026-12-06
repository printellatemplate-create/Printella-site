import numpy as np, wave
sr=44100; T=40.0; N=int(T*sr); rng=np.random.default_rng(7)
db=lambda d:10**(d/20)
tt=lambda d:np.arange(int(d*sr))/sr
def add(buf,sig,at,g_db=0):
    i=int(at*sr); n=min(len(sig),N-i); buf[i:i+n]+=sig[:n]*db(g_db)
def lp(x,a): # one-pole lowpass, a in (0,1)
    y=np.zeros_like(x); s=0.
    for i in range(len(x)): s+=a*(x[i]-s); y[i]=s
    return y
def norm(x): return x/ (np.abs(x).max()+1e-9)
# ---------- BGM: soft music-box lullaby (original), 72 bpm ----------
def note(f,d,amp=1):
    t=tt(d); env=np.exp(-t*3.2)*np.minimum(1,t/0.01)
    return amp*env*(np.sin(2*np.pi*f*t)+.35*np.sin(2*np.pi*2*f*t)+.12*np.sin(2*np.pi*3.01*f*t))
mid=lambda m:440*2**((m-69)/12)
bgm=np.zeros(N); beat=60/72; e8=beat/2
chords=[[48,55,60,64],[45,52,57,60],[41,48,53,57],[43,50,55,59]]  # C Am F G
melody=[[76,None,79,77,76,None,72,None],[72,None,74,76,72,None,69,None],[69,None,72,74,77,76,74,None],[74,None,71,72,74,None,67,None]]
t0=0.0; bar=0
while t0<T:
    ch=chords[bar%4]; mel=melody[bar%4]
    arp=[ch[0],ch[1],ch[2],ch[3],ch[2],ch[1],ch[2],ch[3]]
    for k in range(8):
        add(bgm,note(mid(arp[k]),1.6,.32),t0+k*e8)
        if mel[k]: add(bgm,note(mid(mel[k]),2.0,.55),t0+k*e8)
    t0+=8*e8; bar+=1
bgm=norm(bgm)
t=np.arange(N)/sr
fade=np.clip(t/0.4,0,1)*np.clip((27.0-t)/5.0,0,1)   # fades out as the narrator dozes off
bgm*=fade*db(-27)
# ---------- SFX ----------
sfx=np.zeros(N)
def click(f=2500,d=.03):
    x=rng.standard_normal(int(d*sr))*np.exp(-tt(d)*180); return lp(x,.5)+.5*np.sin(2*np.pi*f*tt(d))*np.exp(-tt(d)*200)
for k,at in enumerate(np.arange(0.0,2.05,0.5)): add(sfx,click(2200 if k%2 else 1600),at,-30)       # tick-tock
def bell(f=1568,d=1.4): x=tt(d); return np.exp(-x*3)*(np.sin(2*np.pi*f*x)+.5*np.sin(2*np.pi*f*2.01*x)+.25*np.sin(2*np.pi*f*3.0*x))
add(sfx,norm(bell()),3.30,-24)                                                                  # ding (badge)
def whoosh(d=.35):
    x=rng.standard_normal(int(d*sr)); env=np.sin(np.pi*np.linspace(0,1,len(x)))**2; return lp(x,.08)*env
for c in [2.1,6.3,11.5,15.9,18.3,20.2,30.4,36.0]: add(sfx,norm(whoosh()),c-0.12,-33)               # scene cuts
def gulp(): x=tt(.14); f=200-700*x; return np.sin(2*np.pi*np.cumsum(f)/sr)*np.sin(np.pi*x/.14)
add(sfx,gulp(),10.25,-24); add(sfx,gulp(),10.85,-25)                                             # gulps
def violin(f,d):
    x=tt(d); vib=1+.006*np.sin(2*np.pi*5.5*x); ph=np.cumsum(f*vib)/sr
    saw=sum(((-1)**(h+1))*np.sin(2*np.pi*h*ph)/h for h in range(1,9))
    env=np.minimum(1,x/.25)*np.minimum(1,(d-x)/.3); return lp(saw*env,.25)
v=np.concatenate([violin(mid(69),.8),violin(mid(67),.7),violin(mid(64),1.1)]); add(sfx,norm(v),12.65,-30)  # sad violin
def thud(d=.4):
    x=tt(d); return np.sin(2*np.pi*70*x)*np.exp(-x*14)+.4*lp(rng.standard_normal(len(x)),.05)*np.exp(-x*25)
add(sfx,norm(thud()),15.27,-17)                                                                  # door closes
add(sfx,norm(click(1200,.05)),16.99,-20)                                                          # light switch
def boing(d=.45):
    x=tt(d); f=180+90*np.sin(2*np.pi*9*x)*np.exp(-x*5); return np.sin(2*np.pi*np.cumsum(f)/sr)*np.exp(-x*6)
add(sfx,norm(thud(.3)),18.72,-19); add(sfx,norm(boing()),18.74,-27)                               # flop on mattress
def snore(d=2.2):
    x=tt(d); env=np.sin(np.pi*np.clip(x/1.1,0,1))**1.5*(x<1.1)+.35*np.sin(np.pi*np.clip((x-1.25)/.8,0,1))*(x>1.25)*(x<2.05)
    buzz=np.sign(np.sin(2*np.pi*38*x))*.6+np.sin(2*np.pi*76*x)*.4
    noise=lp(rng.standard_normal(len(x)),.12)
    return lp(buzz*.7+noise*.6,.08)*env
sn=np.zeros(N)
for at in np.arange(29.95,38.6,2.35): add(sn,norm(snore()),at,0)
duck=np.ones(N)
for a,b in [(33.0,35.6),(36.2,38.5)]: duck[int(a*sr):int(b*sr)]=db(-8)
duck=lp(duck,.0008); sn*=duck; sn[int(38.80*sr):]=0
add(sfx,sn,0,-21)                                                                                 # narrator snoring
cr=np.zeros(N)
for k,at in enumerate(np.arange(30.6,36.0,0.9)):
    for j in range(3):
        x=tt(.04); add(cr,np.sin(2*np.pi*4600*x)*np.sin(np.pi*x/.04),at+j*.07,0)
add(sfx,cr,0,-33)                                                                                 # crickets
add(sfx,norm(thud(.35)),37.08,-16)                                                                # stomp with GISING
def pop(): x=tt(.12); return np.sin(2*np.pi*np.cumsum(900+1800*x)/sr)*np.exp(-x*40)
add(sfx,pop(),38.84,-20)                                                                          # Zzz bubble pops
add(sfx,norm(whoosh(.7)),39.2,-27)                                                                # flash
voice=np.load("voice.npy")+np.load("tvoice.npy")
mix=voice+bgm+sfx
# gentle limiter
pk=np.abs(mix).max(); print("peak before",20*np.log10(pk))
mix=np.tanh(mix*1.05)/np.tanh(1.05) if pk>0.95 else mix
mix*= db(-1)/max(np.abs(mix).max(),1e-9) if np.abs(mix).max()>db(-1) else 1
st=np.stack([mix,mix],1)
with wave.open("mix.wav","wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(sr); w.writeframes((st*32767).astype(np.int16).tobytes())
for name,x in [("voice",voice),("bgm",bgm),("sfx",sfx)]:
    r=np.sqrt((x**2).mean()); print(name,"rms dB",round(20*np.log10(r+1e-12),1),"peak",round(20*np.log10(np.abs(x).max()+1e-12),1))
