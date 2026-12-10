# Recorded engine: four seamless loops cut from muted.io "Performance Cars" field recordings (CC0)
# (loops prepared by karljayg/geodrive from files 019, 025, 028 and 034). Packed into ../eng.wav;
# the game crossfades and pitches them with revs. Refs are game RPM where each loop plays at its own pitch,
# matched so the firing note follows one line (~0.064 Hz per RPM) and the crossfades don't jump.
import numpy as np, subprocess, wave, json, sys
SR = 44100
L = [('lo', 'muscle-idle', 900), ('lm', 'muscle-mid', 1400), ('mid', 'sports-mid', 2550), ('hi', 'muscle-high', 5170)]
def load(p):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-f', 's16le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True).stdout
    return np.frombuffer(r, np.int16).astype(np.float64) / 32768
def steady(a, ms=45, k=.8):
    # even out level swings without touching the loop seam: circular moving RMS
    w = int(SR * ms / 1000); p = np.concatenate([a[-w:], a, a[:w]]) ** 2
    c = np.cumsum(np.insert(p, 0, 0)); env = np.sqrt((c[2 * w:] - c[:-2 * w]) / (2 * w))[:len(a)] + 1e-4
    env = np.roll(env, -0)  # centred enough at this window
    return a / env ** k
if __name__ == '__main__':
    parts, idx, pos = [], {}, 0
    for k, f, ref in L:
        a = steady(load(f'rec/eng/{f}.flac')); a -= a.mean()
        a *= .36 / np.sqrt(np.mean(a ** 2)); a = np.tanh(a * 1.1) / 1.1
        idx[k] = [pos, len(a), ref]; parts.append(a); pos += len(a)
    x = (np.clip(np.concatenate(parts), -1, 1) * 32767).astype(np.int16)
    w = wave.open('../eng.wav', 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(x.tobytes()); w.close()
    print(json.dumps(idx))
