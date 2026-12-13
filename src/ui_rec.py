# Dec 12, 2026 sound sweep: recorded UI and heal sounds for Scrap Dome (assets/ui.mp3), replacing the tone() fallbacks and the
# embedded pick/cash/click/rank clips (synthesised notes) and the five-tone heal jingle.
# click, pick, cash, rank: the same recordings Wreck Rally 0.9.8 uses (taken from its sfx3.mp3). heal: a short steam release
# (Justsoundeffects, Steampunk Gadgets, Sonniss GDC bundle).
#   uv run --with numpy --with imageio-ffmpeg python src/ui_rec.py ../wreck-rally/sfx3.mp3 "<Game Assets/Audio>"
import sys, json, subprocess, numpy as np, imageio_ffmpeg
FF = imageio_ffmpeg.get_ffmpeg_exe(); SR = 32000
dec = lambda p: np.frombuffer(subprocess.run([FF, '-v', 'error', '-i', p, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).astype(float)
WR = dec(sys.argv[1]); WRI = {"click": [43.4942, .14], "pick": [43.7842, .3], "cash": [44.2342, .55], "rank": [46.2342, 1.2]}  # Wreck Rally 0.9.12 index
def fade(y, a=.002, b=.05):
    y = y.copy(); A, B = int(a * SR), int(b * SR); y[:A] *= np.linspace(0, 1, A); y[-B:] *= np.linspace(1, 0, B) ** 2; return y
parts, idx, pos = [np.zeros(3200)], {}, 3200
def add(k, y):
    global pos; idx[k] = [round(pos / SR, 4), round(len(y) / SR, 4)]; parts.extend([y, np.zeros(3200)]); pos += len(y) + 3200
for k, (o, d) in WRI.items(): add(k, fade(WR[int(o * SR):int((o + d) * SR)]))
st = dec(sys.argv[2] + '/Mechanical and Steampunk/Justsoundeffects - Steampunk Gadgets/AIRBrst_Steam Release Short 03_JSE_SG_Mono.wav')
e = np.convolve(np.abs(st), np.ones(160) / 160, 'same'); i = max(0, int(np.argmax(e > e.max() * .1)) - 64); y = st[i:i + int(1.1 * SR)]
add('heal', fade(y / np.max(np.abs(y)) * .8, .002, .3))
subprocess.run([FF, '-y', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-b:a', '80k', 'assets/ui.mp3'], input=np.concatenate(parts).astype(np.float32).tobytes(), check=True)
print(json.dumps(idx))
