# Step 1 of a Kulot Toon episode: place the voiceover clips on the video timeline.
# Usage: python3 prep_voice.py   (run inside a build folder that has vo/narrator.mp3 and vo/tonyo.mp3)
# Edit PLACEMENTS for each episode: (buffer, file, source_start, source_end, timeline_at).
# Writes voice.npy / tvoice.npy (for audio.py) and env.json (mouth movement for scene.js).
import subprocess, json, numpy as np

SR = 44100
T = 40.0  # video length in seconds
N = int(T * SR)

PLACEMENTS = [
    ("nar", "narrator", 0.0, 30.40, 0.0),
    ("nar", "narrator", 30.45, None, 38.70),
    ("ton", "tonyo", 0.0, 2.60, 33.0),
    ("ton", "tonyo", 2.65, None, 36.20),
]


def load(name):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", f"vo/{name}.mp3", "-ac", "1", "-ar", str(SR), "-f", "s16le", "-"], capture_output=True).stdout
    return np.frombuffer(raw, np.int16).astype(np.float64) / 32768


def active_rms(x):
    fr = x[: len(x) // 441 * 441].reshape(-1, 441)
    r = np.sqrt((fr ** 2).mean(1))
    r = r[r > 10 ** (-38 / 20)]
    return np.sqrt((r ** 2).mean())


def segments(x, thresh_db=-38, min_gap=0.12):
    """Print spoken chunks (start-end in seconds) so captions can be timed to the voice."""
    hop = SR // 100
    db = np.array([20 * np.log10(np.sqrt(np.mean(x[i * hop:(i + 1) * hop] ** 2)) + 1e-9) for i in range(len(x) // hop)])
    segs, s, gap, e = [], None, 0, 0
    for i, v in enumerate(db > thresh_db):
        if v:
            s = i if s is None else s
            gap, e = 0, i
        elif s is not None:
            gap += 1
            if gap > min_gap * 100:
                segs.append((s / 100, e / 100))
                s = None
    if s is not None:
        segs.append((s / 100, e / 100))
    return segs


src = {n: load(n) for n in {p[1] for p in PLACEMENTS}}
for n, x in src.items():
    print("==", n, "chunks:")
    for a, b in segments(x):
        print(f"  {a:6.2f} - {b:6.2f}")
gain = {n: 10 ** (-20 / 20) / active_rms(x) for n, x in src.items()}  # level-match voices
bufs = {"nar": np.zeros(N), "ton": np.zeros(N)}
for buf, name, s0, s1, at in PLACEMENTS:
    x = src[name]
    seg = x[int(s0 * SR): int((s1 if s1 else len(x) / SR) * SR)] * gain[name]
    f = int(0.01 * SR)
    seg[:f] *= np.linspace(0, 1, f)
    seg[-f:] *= np.linspace(1, 0, f)
    i = int(at * SR)
    bufs[buf][i:i + len(seg)] += seg[: N - i]
np.save("voice.npy", bufs["nar"])
np.save("tvoice.npy", bufs["ton"])


def env(b):
    hop = SR // 30
    e = np.array([np.sqrt((b[k * hop:(k + 1) * hop] ** 2).mean()) for k in range(int(T * 30))])
    return [round(float(v), 3) for v in np.clip((20 * np.log10(e + 1e-9) + 45) / 30, 0, 1)]


json.dump({"nar": env(bufs["nar"]), "ton": env(bufs["ton"])}, open("env.json", "w"))
print("ok: voice.npy, tvoice.npy, env.json")
