# Sigla 7 «punk da curva» spinta (29/12). Melodia, accordi e riff nostri. Chitarre e basso MuseScore General (MIT) dentro un amplificatore fatto qui;
# batteria vera Colombo Acoustic Drumkit (Marcos Guglielmetti, GPL con eccezione per le composizioni); coro e mani sintetizzati qui.
# Servono: fluidsynth, musescore-general-soundfont-lossless, numpy, scipy, mido; i campioni della batteria (pacchetto hydrogen-drumkits, kit
# ColomboAcousticDrumkit) convertiti in WAV a 48 kHz nella cartella batteria/ qui accanto. La sigla del gioco: python3 sigla3.py x zero.pcm sigla.wav sigla
# Uso: python3 sigla3.py <x|y> <effetti.pcm> <uscita.wav> [video|sigla]   x circa 171 al minuto, y circa 200
import os, sys, glob
QUI = os.path.dirname(os.path.abspath(__file__)); testo = open(QUI + '/sigla.py').read(); VEL = sys.argv[1]
testa = testo[:testo.index('def ripeti(f)')].replace("'sigla': (20, .525, 1.2,", "'sigla': (21.4, .525, 2.8,").replace('FluidR3_GM.sf2', 'MuseScore_General_Full.sf2').replace("    ev = []\n", "    if p in DET: tr.append(mido.Message('pitchwheel', channel=0, pitch=DET[p]))\n    ev = []\n")
coda = testo[testo.index('mus /= np.sqrt('):].replace('np.tanh(mus * .2)', 'np.tanh(mus * .3)')
DET = {'g1': -260, 'g2': 240, 'g3': 420, 'g4': -400, 's1': -90, 's2': 200, 's3': -220}
exec(testa)
from scipy.signal import resample_poly, firwin2
STR.update(g1=27, g2=27, g3=25, g4=25, s1=27, s2=27, s3=27, basso=34, bonghi=None)
VID = sys.argv[4] if len(sys.argv) > 4 else 'v1'; Q = B * (.75 if VID == 'v2' else 2 / 3); BAT = 6
if VEL == 'y': BAT = 7; Q = Q * 6 / 7
if VID in ('v3a', 'v3b'): BAT = 5   # video corti: una battuta in meno
QB = BAT * 4; GIRI = 2 if VID == 'sigla' else 1; TOT = QB * GIRI; INIZIO = FINE - TOT * Q; ATT = int(INIZIO / Q * 2 + 1e-6) / 2; at = lambda q: INIZIO + q * Q
R = [45, 50, 42, 40, 50, 40]; MEL = [[(0,69,1),(1,73,1),(2,76,1.5),(3.5,73,.5)], [(0,74,1.5),(1.5,73,.5),(2,69,2)], [(0,69,1),(1,73,1),(2,76,1),(3,78,1)], [(0,76,1.5),(1.5,73,.5),(2,71,2)], [(0,74,1),(1,74,.5),(1.5,73,.5),(2,71,1),(3,69,1)], [(0,71,1.5),(1.5,73,.5),(2,76,1),(3,73,1)]]
if BAT == 7: R.insert(5, 42); MEL.insert(5, [(0,69,.5),(.5,71,.5),(1,73,1),(2,76,1),(3,78,1)])
if BAT == 5: R.pop(3); MEL.pop(3)
TR = lambda g: 2 * g   # la seconda volta sale di un tono
GCH = ('g1', 'g2', 'g3', 'g4'); pw = lambda m: (m, m + 7, m + 12)
def accordo(m, t, d, v): [nota(g, x, t, d, v) for g in GCH for x in pw(m)]
# ---- batteria vera, colpo per colpo
KIT = {k: [wavfile.read(f'{QUI}/batteria/{f}.wav')[1] / 32768 for f in fs] for k, fs in {'K': ['bassdrum-4mics-br-stereo-normal3'], 'S': ['snare-opaque-normal-mic-rimshot6', 'snare-opaque-normal-mic-rimshot7', 'snare-opaque-normal-mic-rimshot2'], 'T1': ['tom-hi-1'], 'T2': ['tom-mid-1'], 'T3': ['tom-low-1'], 'H': ['hihat-closed-1', 'hihat-closed-4'], 'O': ['hihat-open-4', 'hihat-semi-open-1'], 'C': ['crash16i__crash1'], 'C2': ['crash20i__crash'], 'R': ['crash20i__ride-cup1'], 'STK': ['stick-rim-9']}.items()}
KIT = {k: [x / np.abs(x).max() for x in v] for k, v in KIT.items()}
VOLK = {'K': 1, 'S': .95, 'T1': .8, 'T2': .85, 'T3': .95, 'H': .22, 'O': .26, 'C': .42, 'C2': .42, 'R': .3, 'STK': .5}; PANK = {'T1': -.4, 'T2': .1, 'T3': .5, 'H': -.35, 'O': -.35, 'C': -.5, 'C2': .55, 'R': .4}
BUS = {'colpi': np.zeros((N + SR * 6, 2)), 'piatti': np.zeros((N + SR * 6, 2))}
def dr(k, q, v=1.):
    t = at(q) + rng.normal(0, .003)
    if t < -.01 or t >= DUR: return
    x = KIT[k][rng.integers(len(KIT[k]))]; r = 1 + rng.normal(0, .008); i = np.arange(0, len(x) - 1, r); x = np.stack([np.interp(i, np.arange(len(x)), x[:, c]) for c in (0, 1)], 1)
    a = PANK.get(k, 0); s = max(0, int(t * SR)); x = x[:N + SR * 6 - s] * v * VOLK[k] * rng.uniform(.92, 1.05) * [1 - max(0, a), 1 + min(0, a)]; BUS['colpi' if k in ('K', 'S', 'T1', 'T2', 'T3', 'STK') else 'piatti'][s:s + len(x)] += x
def rullata(q, n, su=False):  # n sedicesimi
    giro = ['S'] * n if su else (['S'] * 4 + ['T1'] * 4 + ['T2'] * 4 + ['T3'] * 4)[-n:] if n >= 12 else (['S', 'S', 'T1', 'T1', 'T2', 'T2', 'T3', 'T3'])[-n:] if n > 4 else ['S', 'T1', 'T2', 'T3'][:n]
    for i, k in enumerate(giro): dr(k, q + i / 4, (.35 + .65 * i / n) if su else .85 + .15 * (i % 2 == 0))
GRIDI = []   # «hey!»
G = [(60, 118), (61, 70), (60, 80), (61, 104), (60, 84), (61, 72), (64, 116), (61, 76), (60, 112), (61, 70), (60, 108), (61, 80), (62, 104), (61, 72), (64, 120), (63, 108)]
def bong(da, a): [nota('bonghi', G[i % 16][0], at(da + i / 4), .15, G[i % 16][1]) for i in range(int(round((a - da) * 4)))]
# attacco: botta, chitarra che resta accesa, rullo che cresce, la curva grida
q0 = -min(ATT, 8); q0 = int(q0) if q0 == int(q0) else q0
accordo(45, at(q0), (min(4, -q0) if -q0 > 4 else 1.9) * Q, 122); dr('C', q0); dr('C2', q0); dr('K', q0, 1.1); dr('S', q0)
for i in range(int(-q0 * 2)):
    q = q0 + i / 2
    if q >= -2.01 or (-q0 > 4 and q >= q0 + 4): accordo(45, at(q), Q * .4, 112); nota('basso', 33, at(q), Q * .42, 116); dr('T3', q, .8); dr('K', q, .8)
rullata(-2, 8, True); bong(q0, 0)
for q in range(int(q0) + 1 - (q0 % 1 > 0), 0): GRIDI.append((at(q), 1)); MANI.append((at(q), .8))
for g in range(GIRI):
    for n in range(BAT):
        b = g * BAT + n; o = b * 4; r = R[n] + TR(g); ultima = b == TOT / 4 - 1; L = 2 if ultima else 4
        for i in range(L * 2):
            lungo = i in (0, 3); d = Q * (.98 if i in (0,) else .49)
            if i == 1 and n % 2 == 0: continue   # la prima botta di ogni coppia resta aperta
            accordo(r, at(o + i / 2), d if n % 2 == 0 else Q * .49, 124 if i % 2 == 0 else 112)
        for i in range(L * 2): nota('basso', r - 12 + ((0, 0, 0, 0, 0, 0, 7, 12)[i] if n % 2 else 0), at(o + i / 2), Q * .46, 124 if i % 2 == 0 else 108)
        fill = 0 if ultima else 8 if n % 2 and n != BAT - 1 else 4 if n % 2 == 0 and n else 0
        if n == BAT - 1 and not ultima: fill = 12
        lim = L - fill / 4
        for q in ((0, 1.5, 2, 2.5) if VEL == 'x' else (0, .5, 1.5, 2, 2.5)) if n % 2 == 0 else (0, .5, 1.5, 2, 3.5):
            if q < lim: dr('K', o + q, 1.05)
        for q in (1, 3):
            if q < lim: dr('S', o + q, 1.05)
        if not n % 2 and 2.75 < lim: dr('S', o + 2.75, .3)
        for i in range(int(lim * 2)):
            if n >= BAT - 2 or n < 2: (dr('C' if i % 4 == 0 else 'C2', o + i / 2, .75) if i % 2 == 0 else dr('O', o + i / 2, .8))  # piatti a manetta
            else: dr('O', o + i / 2, 1.1 if i % 2 == 0 else .8)
        if fill: rullata(o + L - fill / 4, fill); [dr('K', o + L - fill / 4 + j, .9) for j in range(fill // 4)]
        if n % 2 == 0: dr('C', o, 1.1); dr('C2', o, .9)
        for q in ((1, 3) if n % 2 else ()):
            if q < L: GRIDI.append((at(o + q), .9))
        for q, m, d in MEL[n]:
            if o + q >= TOT - 2 - 1e-6: continue
            m += TR(g); NOTE.append((at(o + q), m, d * Q)); CORO.append((at(o + q), m, d * Q * .92))
            for j in range(max(1, int(round(d * 2)))):  # la solista ribatte a ottavi
                resto = d * 2 - j
                if j >= 2 and m in (69 + TR(g), 71 + TR(g)): continue
                D = Q * (.5 if not (j == 1 and d == 2) else 1.4) * .95
                for s, k in (('s1', 0), ('s2', 12)): nota(s, m + k, at(o + q + j / 2), D, 122 if j == 0 else 108)
                if g or n >= 2: nota('s3', m + {69: 4, 71: 5, 73: 3, 74: 4, 76: 5, 78: 3}[m - TR(g)], at(o + q + j / 2), D, 108)   # seconda voce
bong(0, TOT - 2)
def tag(f, tr):
    for (dq, d), m, r in zip(((-2, .8), (-1, .8), (0, 4)), (71, 71, 69), (40, 40, 45)):
        q = (f - INIZIO) / Q + dq; t = at(q); D = min(d * Q, DUR - t - .15); m += tr; r += tr; NOTE.append((t, m, D)); CORO.append((t, m, D * .8 if dq else min(D, 1.0))); CORO.append((t, m + (5 if dq else 7), D * .8 if dq else min(D, 1.0)))
        accordo(r, t, D, 127); nota('basso', r - 12, t, D, 126); [nota(s, m + k, t, D, 124) for s, k in (('s1', 0), ('s2', 12), ('s3', 5 if dq else 4))]
        for k in ('K', 'S', 'C', 'C2', 'T3'): dr(k, q, 1.15 if k in 'KS' else 1)
        GRIDI.append((t, 1.1)); MANI.append((t, 1))
        if dq: rullata(q + .5, 2, False)
        else: accordo(r - 0, t, D, 127)
e = int((DUR - .6 - FINE) / Q); tag(FINE, TR(GIRI - 1))
if DUR - FINE > 1.8 and e >= 6:
    f0 = (FINE - INIZIO) / Q
    for i in range(int((e - 4) * 2)): dr('T3' if i % 2 == 0 else 'T2', f0 + 2 + i / 2, .8); dr('K', f0 + 2 + i / 2, .8)
    bong(f0 + 1, f0 + e - 2); tag(FINE + e * Q, 0)
LIV = {'colpi': 2, 'piatti': -6, 'bonghi': -4, 'g1': 2.5, 'g2': 2.5, 'g3': 0, 'g4': 0, 'basso': -2, 's1': -1, 's2': -4, 's3': -5, 'coro': -2, 'gridi': -2, 'mani': -9}
ST = {p: suona(p) for p in P}; ST['coro'] = np.tanh(coro(CORO, 34) * 2.2); ST['mani'] = mani(MANI); ST.update({k: v[:N] for k, v in BUS.items()})
def gridi(lista, quante=30):
    out = np.zeros((N + SR, 2)); n = int(.34 * SR); tt = np.arange(n) / SR
    for t, v in lista:
        for i in range(quante):
            f = rng.uniform(150, 330) * (1 + .25 * np.exp(-((tt - .07) / .06) ** 2) - .3 * tt / .34); fa = np.cumsum(f) / SR; x = np.tanh(3 * (2 * (fa % 1) - 1)) + .35 * rng.normal(0, 1, n); s = rng.normal(1, .07); mu = np.clip(tt / .14, 0, 1)
            y = sum(g * filt(x, 'band', [F * s * .88, F * s * 1.12], 1) for F, g in ((560, 1), (1750, .8), (2600, .45), (3500, .2))) * (1 - .5 * mu) + .5 * mu * filt(x, 'band', [330 * s, 480 * s], 1)
            y *= np.minimum(1, tt / .015) * np.where(tt < .15, 1, np.exp(-(tt - .15) / .05)); k = max(0, int((t + rng.normal(.005, .014)) * SR)); a = rng.uniform(0, np.pi / 2); y = y[:len(out) - k]; out[k:k + len(y)] += y[:, None] * v * [np.cos(a), np.sin(a)]
    return np.tanh(out[:N] / np.abs(out).max() * 2)
ST['gridi'] = gridi(GRIDI)
def forza(x): r = np.sqrt((x[:N // 2400 * 2400].reshape(-1, 2400, 2) ** 2).mean((1, 2))); return np.sqrt((r[r > r.max() * .1] ** 2).mean())
CASSA = {c: firwin2(1023, [0, 60, 110, 250, 450, 900, 1800, 2800, 3800, 5200, 7000, 10000, 24000], [10 ** (d / 20) for d in g], fs=SR) for c, g in (('scura', (-40, -12, 2, 0, -5, -2, 2, 4, 3, -8, -28, -60, -80)), ('chiara', (-40, -14, 0, -1, -4, -1, 3, 5, 5, -3, -22, -50, -80)))}
def ampli(x, g1, g2, cassa):  # due stadi di valvole a 192 kHz, poi il cono
    y = filt(filt(x.mean(1), 'high', 130), 'low', 7000); y = y + 1.2 * filt(y, 'band', [600, 1600], 1); y /= np.percentile(np.abs(y), 99.5) + 1e-9; u = resample_poly(y, 4, 1)
    u = np.tanh(g1 * u + .2) - np.tanh(.2); s = butter(1, [70, 9000], 'band', fs=SR * 4, output='sos'); u = np.tanh(g2 * sosfilt(s, u)); z = resample_poly(u, 1, 4)[:N]
    return np.stack([fftconvolve(z, CASSA[cassa])[511:511 + N]] * 2, 1)
for p, a, b, c in (('g1', 7, 2.2, 'scura'), ('g2', 6, 2.4, 'scura'), ('g3', 5, 2, 'chiara'), ('g4', 5, 2.2, 'chiara'), ('s1', 9, 2.5, 'chiara'), ('s2', 7, 2, 'chiara'), ('s3', 8, 2.2, 'scura')): ST[p] = ampli(ST[p], a, b, c)
y = ST['basso']; ST['basso'] = filt(y, 'low', 300) + .5 * ampli(y, 4, 1.5, 'scura') * np.abs(y).max()
def stringi(x, soglia, rap, att=.002, ril=.09):  # compressore
    l = np.abs(x).max(1); k = int(.001 * SR); e = np.maximum.reduceat(l, np.arange(0, len(l), k)); r = np.zeros(len(e)); s = 0
    for i, v in enumerate(e): s = v + (s - v) * np.exp(-.001 / (att if v > s else ril)); r[i] = s
    g = np.minimum(1, (np.maximum(r, 1e-6) / soglia) ** (1 / rap - 1)); return x * np.interp(np.arange(len(x)), np.arange(len(g)) * k, g)[:, None]
c = ST['colpi']; c = c / np.abs(c).max(); c = c + .5 * filt(c, 'band', [2200, 6000], 1) + .35 * filt(c, 'low', 95); scal = np.tanh(stringi(c, .08, 8) * 7); ST['colpi'] = c * .8 + .45 * scal   # schiacciamento parallelo
PAN = {'g1': -1, 'g2': 1, 'g3': -.7, 'g4': .7, 's1': 0, 's2': .15, 's3': -.3, 'bonghi': .35}; RIV = {'colpi': .3, 'piatti': .1, 'coro': .4, 'gridi': .4, 'mani': .3, 's1': .16, 's2': .16, 's3': .16, 'bonghi': .15, 'g1': .05, 'g2': .05}
ir = np.stack([filt(rng.normal(0, 1, int(.6 * SR)), 'band', [200, 7000]) * np.exp(-np.arange(int(.6 * SR)) / SR / .16) for _ in 'sd'], 1); ir /= np.sqrt((ir ** 2).sum(0))
mix = np.zeros((N, 2)); rev = np.zeros((N, 2)); sotto = 1 - .3 * np.clip(np.interp(np.arange(N), np.arange(0, N, 480), [np.abs(ST['coro'][i:i + 480]).mean() for i in range(0, N, 480)]) / .1, 0, 1)
for p, x in ST.items():
    g = 10 ** (LIV[p] / 20) * .12 / forza(x); a = PAN.get(p, 0); y = x * g * [1 - max(0, a), 1 + min(0, a)]
    if p in ('g1', 'g2', 'g3', 'g4'): y = y * sotto[:, None]   # le chitarre fanno posto alla melodia
    ST[p] = y; mix += y; rev += y * RIV.get(p, 0)
mix += np.stack([fftconvolve(rev[:, c], ir[:, c])[:N] for c in (0, 1)], 1); mix = filt(mix, 'high', 38); mix = stringi(mix / np.abs(mix).max(), .25, 2.2, .01, .12); mus = mix.T
T0 = INIZIO
exec(coda)
tt = sum((x ** 2).mean() for x in ST.values()); print({p: round(float(10 * np.log10((x ** 2).mean() / tt)), 1) for p, x in ST.items()}, 'attacco', round(INIZIO, 2), 'al minuto', round(60 / Q), 'picco/media dB', round(float(20 * np.log10(np.abs(mus).max() / np.sqrt((mus ** 2).mean()))), 1))
