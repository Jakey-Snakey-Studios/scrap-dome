# Recorded engine, one car: Chevrolet Corvette Z06 (LT4 V8), "Chevrolet Corvette Z06 - engine and exhaust sound"
# by Odonnell Chevy Buick (YouTube), via Wikimedia Commons, CC BY 3.0 (credited in CREDITS.md).
# Five layers: the steady idle, plus four stretches of free revs, each "pitch-flattened" (read faster where the
# note dips, slower where it climbs) so the note holds still, then looped with an equal-power crossfade.
# Packed into ../eng.wav; the game crossfades and pitches them with revs.
import numpy as np, subprocess, wave, json
SR = 44100
K = 324 / 5170   # Hz of the firing note per game RPM (the top layer plays at its own pitch at 5170)
LAYERS = [  # key, start s, end s, note range (Hz) to look in
    ('idle', 82.0, 86.0, (38, 52)),
    ('low', 99.3, 100.95, (50, 95)),
    ('mid', 32.5, 33.5, (115, 175)),
    ('hi', 39.3, 41.0, (195, 275)),
    ('top', 35.5, 36.3, (300, 345)),
]
def load(p):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-f', 's16le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True).stdout
    return np.frombuffer(r, np.int16).astype(np.float64) / 32768
def track(x, lo, hi, hop=.01, win=.06):
    H, W = int(hop * SR), int(win * SR); t, f = [], []
    for i in range(0, len(x) - W, H):
        s = x[i:i + W] - x[i:i + W].mean(); n = len(s); F = np.fft.rfft(s, 2 * n); ac = np.fft.irfft(F * np.conj(F))[:n]
        a, b = int(SR / hi), int(SR / lo) + 1; k = a + np.argmax(ac[a:b])
        if 0 < k < n - 1:  # parabolic peak
            y0, y1, y2 = ac[k - 1], ac[k], ac[k + 1]; d = .5 * (y0 - y2) / (y0 - 2 * y1 + y2 + 1e-12); k = k + d
        t.append((i + W / 2) / SR); f.append(SR / k)
    f = np.array(f); m = np.median(f)
    f = np.convolve(np.pad(f, 3, mode='edge'), np.ones(7) / 7, 'valid')  # smooth the track
    return np.array(t), f
def flatten(x, lo, hi):
    t, f = track(x, lo, hi); F = float(np.median(f))
    fs = np.interp(np.arange(len(x)) / SR, t, f)
    pos, out = 0.0, []
    while pos < len(x) - 2:
        i = int(pos); fr = pos - i; out.append(x[i] * (1 - fr) + x[i + 1] * fr); pos += F / fs[i]
    return np.array(out), F
def loopify(y, F, xf=.05):
    # whole number of firing cycles, then crossfade the tail into the head
    per = SR / F; n = int(len(y) - xf * SR); n = int(round(int(n / per) * per)); X = int(xf * SR)
    body = y[:n].copy(); tail = y[n:n + X]; w = np.linspace(0, np.pi / 2, X)
    body[:X] = body[:X] * np.sin(w) + tail * np.cos(w); return body
def steady(a, ms=110, k=.6):
    w = int(SR * ms / 1000); p = np.concatenate([a[-w:], a, a[:w]]) ** 2
    c = np.cumsum(np.insert(p, 0, 0)); env = np.sqrt((c[2 * w:] - c[:-2 * w]) / (2 * w))[:len(a)] + 1e-4
    return a / env ** k
if __name__ == '__main__':
    src = load('rec/eng/corvette-z06.opus')
    # gentle high-pass for rumble from the camera mic
    from scipy.signal import butter, sosfiltfilt
    src = sosfiltfilt(butter(2, 30, 'highpass', fs=SR, output='sos'), src)
    parts, idx, pos, info = [], {}, 0, {}
    for k, a, b, (lo, hi) in LAYERS:
        x = src[int(a * SR):int(b * SR)]
        y, F = flatten(x, lo, hi) if k != 'idle' else (x, float(np.median(track(x, lo, hi)[1])))
        y = steady(loopify(y, F), k=.85 if k == 'hi' else .6); y -= y.mean(); y *= .3 / np.sqrt(np.mean(y ** 2))
        y = np.clip(y, -.98, .98)
        idx[k] = [pos, len(y), int(round(F / K))]; info[k] = round(F, 1); parts.append(y); pos += len(y)
    x = (np.concatenate(parts) * 32767).astype(np.int16)
    w = wave.open('../eng.wav', 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(x.tobytes()); w.close()
    print(json.dumps(idx)); print(info)
