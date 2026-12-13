# Dec 12, 2026 (Jacob: "bullet hit needs to change in scrap dome"): writes the oil-barrel hammer hits he picked
# for Wreck Rally (Pole Position, Metal Hit Sweeteners) over the hit1-3 slots of sfx2.mp3. Every other sound,
# including the 0.14.7 guns he kept, is left as it is. Run after sfx_gen.py if that is ever re-run.
# uv run --with numpy --with imageio-ffmpeg python src/hits_barrel.py ../wreck-rally/sfx3.mp3
import sys, json, subprocess, numpy as np, imageio_ffmpeg
FF = imageio_ffmpeg.get_ffmpeg_exe(); SR = 32000
dec = lambda p: np.frombuffer(subprocess.run([FF, '-v', 'error', '-i', p, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).astype(float)
src = dec(sys.argv[1]); wri = {"hit1": [1.56, 0.2], "hit2": [1.91, 0.2], "hit3": [2.26, 0.2]}  # Wreck Rally 0.9.12 index
sp = dec('sfx2.mp3').copy(); I = json.load(open('src/sfx.json'))
for k in ('hit1', 'hit2', 'hit3'):
    a, d = I[k]; i0, n = int(a * SR), int(d * SR); w = wri[k]
    y = src[int(w[0] * SR):int(w[0] * SR) + n].copy(); f = int(.03 * SR); y[-f:] *= np.linspace(1, 0, f) ** 2
    old = sp[i0:i0 + n]; y *= np.sqrt(np.mean(old ** 2) / (np.mean(y ** 2) + 1e-12)); y = np.tanh(y * 1.2) / 1.2
    sp[i0:i0 + n] = 0; sp[i0:i0 + len(y)] = y; print(k, 'peak %.2f' % np.max(np.abs(y)))
pcm = (sp / .9388).astype(np.float32).tobytes()  # this ffmpeg/lame re-encode measures 0.55 dB quieter across every band, so make it up  # float, unclipped: the guns and crashes keep their original peaks
subprocess.run([FF, '-y', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-b:a', '80k', 'sfx2.mp3'], input=pcm, check=True)
