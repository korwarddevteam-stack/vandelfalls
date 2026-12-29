# Sigle «stadio + poliziesco» (29/12). Melodie e arrangiamenti nostri; strumenti da FluidR3 GM (Frank Wen, licenza MIT); coro, mani e fischietto sintetizzati qui.
# Uso: python3 sigla.py <c|q|d> <effetti.pcm> <uscita.wav> [v1|v2|v3|v3a|v3b|sigla]   c coro da curva, q squadra (funk), d derby (domanda e risposta)
import sys, os, subprocess, tempfile, numpy as np, mido
from scipy.signal import butter, sosfilt, fftconvolve, lfilter
from scipy.io import wavfile
GRIGLIE = {'sigla': (20, .525, 1.2, [0, 1, 2, 3] * 2, 4), 'v1': (11.5, .525, 1.5, [0, 1, 2, 3], 4), 'v2': (12, 2.8 / 6, 4 - 8 * 2.8 / 6, [0, 0, 1, 2, 3], 4), 'v3': (12, .5, 1, [0, 0, 1, 2, 3], 2), 'v3a': (11, .52, .92, [0, 1, 2, 3], 2), 'v3b': (11, 5 / 9, 3 - 20 / 9, [0, 1, 2, 3], 1)}
QUALE = sys.argv[1]; DUR, B, T0, BATTUTE, CODA = GRIGLIE[sys.argv[4] if len(sys.argv) > 4 else 'v1']
SR = 48000; N = int(SR * DUR); rng = np.random.default_rng(11); hz = lambda m: 440 * 2 ** ((m - 69) / 12)
SF = '/usr/share/sounds/sf2/FluidR3_GM.sf2'
def filt(x, tipo, f, o=2): return sosfilt(butter(o, f, tipo, fs=SR, output='sos'), x, axis=0)
bt = lambda n, q: T0 + (n * 4 + q) * B
ULT = len(BATTUTE) - 1; INTR = 1 if len(BATTUTE) == 5 else 0; FINE = bt(ULT, CODA); ECO = int((DUR - .7 - FINE) / B) if DUR - FINE > 1.8 else 0; ECO = ECO if ECO >= 3 else 0
# ---- piste: ogni strumento a parte, poi si equilibra misurando
P = {}
def nota(p, m, t, d, v=100):
    if t > -1e-6: P.setdefault(p, []).append((max(0, t), m, d, v))
STR = {'trombe': 56, 'tromboni': 57, 'sezione': 61, 'sax': 66, 'basso': 33, 'slap': 36, 'clav': 7, 'organo': 16, 'chit': 28, 'power': 29, 'batt': None, 'tamb': None}
def suona(p):
    mid = mido.MidiFile(ticks_per_beat=1000); tr = mido.MidiTrack(); mid.tracks.append(tr); tr.append(mido.MetaMessage('set_tempo', tempo=1000000)); ch = 9 if STR[p] is None else 0
    if ch == 0: tr.append(mido.Message('program_change', channel=0, program=STR[p]))
    ev = []
    for t, m, d, v in P[p]: t = max(0, t + rng.normal(0, .004)); ev += [(t, 1, m, int(np.clip(v + rng.normal(0, 4), 1, 127))), (t + d, 0, m, 0)]
    ora = 0
    for t, on, m, v in sorted(ev): k = round(t * 1000); tr.append(mido.Message('note_on' if on else 'note_off', channel=ch, note=int(m), velocity=v, time=k - ora)); ora = k
    with tempfile.TemporaryDirectory() as d:
        mid.save(d + '/a.mid'); subprocess.run(['fluidsynth', '-ni', '-R', '0', '-C', '0', '-g', '0.5', '-r', str(SR), '-F', d + '/a.wav', SF, d + '/a.mid'], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        x = wavfile.read(d + '/a.wav')[1] / 32768
    return np.pad(x[:N], ((0, max(0, N - len(x))), (0, 0)))
CORO, MANI, NOTE = [], [], []
def coro(note, quante=26, ottave=(-12, -12, -12, 0)):  # tante voci stonate e fuori tempo di poco: «oh»
    out = np.zeros((N + SR, 2))
    for i in range(quante):
        ot = ottave[i % len(ottave)]; det = rng.normal(0, 14) / 1200; rit = rng.normal(.02, .022); pan = rng.uniform(-.9, .9); sc = rng.normal(1, .06)
        for t, m, d in note:
            n = int((d + .12) * SR); tt = np.arange(n) / SR; f = hz(m + ot) * 2 ** det * (1 - .06 * np.exp(-tt / .05)) * (1 + .006 * np.sin(2*np.pi*rng.uniform(4.5, 6)*tt + rng.random() * 6)); fa = np.cumsum(f) / SR + rng.random()
            x = 2 * (fa % 1) - 1 + .05 * rng.normal(0, 1, n)
            y = sum(g * filt(x, 'band', [F * sc * (1 - w), F * sc * (1 + w)], 1) for F, w, g in ((480, .16, 1), (820, .12, .75), (2500, .1, .16), (3300, .1, .08)))
            y *= np.minimum(1, tt / rng.uniform(.03, .06)) * np.where(tt < d, 1, np.exp(-(tt - d) / .05)); k = max(0, int((t + rit) * SR)); y = y[:len(out) - k]; a = (pan + 1) * np.pi / 4; out[k:k + len(y)] += y[:, None] * [np.cos(a), np.sin(a)]
    return out[:N]
def mani(lista, quante=22):
    out = np.zeros((N + SR, 2)); n = int(.12 * SR); tt = np.arange(n) / SR
    for t, v in lista:
        for i in range(quante): f = rng.uniform(900, 2100); x = filt(rng.normal(0, 1, n), 'band', [f, f * 2.1]) * np.exp(-tt / .012) * v * rng.uniform(.5, 1); k = max(0, int((t + rng.normal(.004, .011)) * SR)); a = rng.uniform(0, np.pi / 2); x = x[:len(out) - k]; out[k:k + len(x)] += x[:, None] * [np.cos(a), np.sin(a)]
    return out[:N]
def fischietto(t, d):  # fischietto d'arbitro con la pallina
    out = np.zeros((N + SR, 2)); n = int((d + .06) * SR); tt = np.arange(n) / SR; tr = np.sin(2*np.pi*38*tt)
    x = (np.sin(2*np.pi*np.cumsum(2750 + 70 * tr) / SR) + .7 * np.sin(2*np.pi*np.cumsum(3080 + 70 * tr) / SR) + .12 * rng.normal(0, 1, n)) * (.62 + .38 * tr) * np.minimum(1, tt / .012) * np.where(tt < d, 1, np.exp(-(tt - d) / .012)); k = int(t * SR); out[k:k + n] += x[:, None]; return out[:N]
K, S, HH, OH, CR, SC, TL, TM = 36, 40, 42, 46, 49, 39, 41, 45
def ripeti(f):  # chiama f(n, battuta, limite in quarti, pieno, solo ritmo)
    for n, b in enumerate(BATTUTE): f(n, b, CODA if n == ULT else 4, n >= 4 and not INTR, n < INTR)
def melodia(MEL, come, TAG, fine):
    for n, b in enumerate(BATTUTE):
        if n < INTR: continue
        for e in MEL[b]:
            if e[0] < (CODA - 1 if n == ULT else 4) - 1e-6: come(bt(n, e[0]), *e[1:3], n >= 4 and not INTR, *e[3:])
    for f in ([FINE, FINE + ECO * B] if ECO else [FINE]):
        for (q, d), m in zip(((-1, .45), (-.5, .45), (0, 1.4)), TAG): fine(f + q * B, m, d * B)
        CORO_FINE(f)
def CORO_FINE(f):
    nota('batt', K, f, .3, 120); nota('batt', CR, f, 2, 105); nota('tamb', TL, f, .4, 120); MANI.append((f, 1))
def appello(t):  # il battimani delle curve, senza nome di nessuno: 1, 2, 3-e-4
    for q in (0, 1, 2, 2.5, 3): MANI.append((t + q * B * .5, .9)); nota('tamb', TL, t + q * B * .5, .2, 105)

def curva():  # c: coro cantato dalla curva, tamburoni, basso e clavinet da telefilm. Sol
    ACC = [[59, 62, 67], [60, 65, 69], [60, 64, 67], [57, 62, 66]]; R = [31, 29, 36, 38]
    MEL = [[(0,67,1),(1,67,.5),(1.5,69,.5),(2,71,1.4),(3.5,69,.5)], [(0,69,1),(1,67,.5),(1.5,65,.5),(2,69,1.8)], [(0,67,1),(1,67,.5),(1.5,69,.5),(2,72,1.4),(3.5,71,.5)], [(0,69,1),(1,71,.5),(1.5,69,.5),(2,66,.8)]]
    def base(n, b, L, pieno, solo):
        for q in (0, .75, 1.5, 2, 2.75, 3.5):
            if q < L: nota('basso', R[b] + (12 if q in (.75, 1.5, 3.5) else 0), bt(n, q), .3 * B, 112 if q in (0, 2) else 92)
        for q in (0, .5, 2, 2.5):
            if q < L: nota('batt', K, bt(n, q), .2, 118); nota('tamb', TL, bt(n, q), .3, 112)
        for q in (1, 3):
            if q < L: nota('batt', S, bt(n, q), .2, 112); MANI.append((bt(n, q), 1))
        for i in range(L * 2): nota('batt', HH if i % 4 != 3 else OH, bt(n, i / 2), .2, 78 if i % 2 == 0 else 60)
        for q in (.5, 1.25, 2.5, 3.25):
            if q < L: [nota('clav', m, bt(n, q), .1, 90) for m in ACC[b]]
        for q in ((2, 2.75) if b in (1,) else (3,) if b == 0 else ()):
            if q < L: [nota('sezione', m + 12, bt(n, q), .16, 112) for m in ACC[b]]
        if n in (0, 4): nota('batt', CR, bt(n, 0), 2, 95)
    ripeti(base); appello(T0 - 2.5 * B if T0 > 2.5 * B else T0 - 2 * B)
    def come(t, m, d, pieno):
        CORO.append((t, m, d * B * .9)); NOTE.append((t, m, d * B)); nota('organo', m, t, d * B * .9, 80); nota('tromboni', m - 12, t, d * B * .85, 88)
        if pieno: nota('trombe', m + 12, t, d * B * .8, 100)
    def fine(t, m, d):
        CORO.append((t, m, d * .9)); NOTE.append((t, m, d)); nota('trombe', m + 12, t, d * .8, 115); nota('tromboni', m, t, d * .8, 108); nota('organo', m, t, d * .9, 85); nota('basso', m - 24 if m < 67 else 31, t, d * .8, 115); [nota('sezione', x, t, d * .8, 108) for x in ((59, 62, 67, 71) if m == 67 else ())]
    melodia(MEL, come, (62, 62, 67), fine)
    return {'coro': 0, 'tromboni': -9, 'trombe': -6, 'organo': -8, 'basso': -5, 'batt': 1, 'tamb': -6, 'mani': -3, 'clav': -6, 'sezione': -4}

def squadra():  # q: funk da telefilm poliziesco, fiati all'unisono, chitarra con il wah, la curva risponde. Mi dorico, chiude in maggiore
    ACC = [[62, 66, 67, 71], [61, 64, 67, 69], [62, 66, 67, 71], [61, 64, 67, 69]]; R = [40, 33, 31, 33]
    MEL = [[(0,64,.4),(.75,67,.25),(1,69,.5),(1.5,71,1),(2.75,69,.25),(3,67,.4),(3.5,69,.5)], [(0,73,.9),(1,71,.5),(1.5,69,1),(2.75,67,.25),(3,64,.9)], [(0,67,.4),(.75,71,.25),(1,74,.5),(1.5,76,1),(2.75,74,.25),(3,71,.4),(3.5,74,.5)], [(0,73,.9),(1,69,.5),(1.5,71,1),(2.75,69,.2)]]
    def base(n, b, L, pieno, solo):
        for q, k, v in ((0, 0, 118), (.75, 12, 95), (1, 0, 90), (1.75, 10, 95), (2, 12, 105), (2.75, 7, 92), (3, 10, 95), (3.5, 12, 95)):
            if q < L: nota('slap' if k == 12 else 'basso', R[b] + k, bt(n, q), .22 * B, v)
        for q in (0, .75, 2.25, 2.5):
            if q < L: nota('batt', K, bt(n, q), .2, 118)
        for q in (1, 3):
            if q < L: nota('batt', S, bt(n, q), .2, 115); MANI.append((bt(n, q), .9))
        for i in range(L * 4): nota('batt', OH if i % 16 == 14 else HH, bt(n, i / 4), .1, (88, 50, 70, 52)[i % 4]); (nota('tamb', 63 if i % 8 in (2, 3, 7) else 64, bt(n, i / 4), .1, 80) if i % 8 in (2, 3, 6, 7) else None)
        for i in range(L * 4):
            if i % 8 in (0, 2, 3, 5, 6): [nota('chit', m + 0, bt(n, i / 4), .07 if i % 8 != 6 else .14, 105 if i % 8 in (2, 6) else 82) for m in ACC[b][1:]]
        [nota('organo', m, bt(n, 0), min(L, 4) * B * .95, 60) for m in ACC[b]]
        if n in (0, 4): nota('batt', CR, bt(n, 0), 2, 100)
        if b in (1, 3) and L > 3:   # la curva risponde in fondo alla frase
            for q, m in ((2.75, 67), (3, 69)) if b == 1 else (): CORO.append((bt(n, q), m, .3 * B if q < 3 else .8 * B))
    ripeti(base); appello(T0 - 2.5 * B if T0 > 2.5 * B else T0 - 2 * B)
    def come(t, m, d, pieno):
        NOTE.append((t, m, d * B)); nota('trombe', m, t, d * B * .8, 112); nota('sax', m - 12, t, d * B * .8, 104); nota('tromboni', m - 12, t, d * B * .8, 100)
        if pieno: nota('sezione', m + 12, t, d * B * .7, 95); nota('sezione', m + (3 if m in (71, 64, 69, 76) else 4), t, d * B * .7, 90)
    def fine(t, m, d):
        NOTE.append((t, m, d)); CORO.append((t, m - (12 if m > 74 else 0), d * .9)); nota('trombe', m, t, d * .8, 120); nota('sax', m - 12, t, d * .8, 110); nota('tromboni', m - 12, t, d * .8, 110); nota('basso', {71: 35, 74: 38, 76: 40}[m], t, d * .8, 118); [nota('sezione', x, t, d * .8, 110) for x in ((64, 68, 71, 73) if m == 76 else ())]
    melodia(MEL, come, (71, 74, 76), fine)
    return {'trombe': 0, 'sax': -5, 'tromboni': -7, 'sezione': -8, 'basso': -2, 'slap': -5, 'batt': 0, 'tamb': -11, 'chit': -6, 'organo': -15, 'coro': -4, 'mani': -9}

def derby():  # d: botta e risposta, i fiati della centrale chiamano e la curva risponde. Re
    ACC = [[62, 66, 69], [60, 64, 67], [62, 67, 71], [61, 64, 69]]; R = [38, 36, 31, 33]
    CH = [[(0,74,.25),(.5,74,.25),(.75,72,.25),(1,74,.6)], [(0,72,.25),(.5,72,.25),(.75,71,.25),(1,72,.6)], [(0,71,.25),(.5,71,.25),(.75,69,.25),(1,71,.6)], [(0,69,.25),(.5,69,.25),(.75,71,.25),(1,73,.6)]]
    RI = [[(2,69,.5),(2.5,71,.5),(3,74,.9)], [(2,67,.5),(2.5,69,.5),(3,72,.9)], [(2,71,.5),(2.5,69,.5),(3,67,.9)], [(2,69,.5),(2.5,69,.4)]]
    MEL = [[(*e, 'f') for e in c] + [(*e, 'c') for e in r] for c, r in zip(CH, RI)]
    def base(n, b, L, pieno, solo):
        for q, k in ((0, 0), (.5, 0), (.75, 12), (1.5, 7), (2, 0), (2.5, 12), (3, 0), (3.5, 7)):
            if q < L: nota('basso', R[b] + k, bt(n, q), .24 * B, 115 if k == 0 else 95)
        for q in (0, .5, 1.5, 2, 3):
            if q < L: nota('batt', K, bt(n, q), .2, 116)
        for q in (2, 2.5, 3): 
            if q < L: nota('tamb', TL, bt(n, q), .3, 118)
        for q in (1, 3):
            if q < L: nota('batt', S, bt(n, q), .2, 114); MANI.append((bt(n, q), 1))
        for i in range(L * 2): nota('batt', HH if i % 8 != 7 else OH, bt(n, i / 2), .1, 82 if i % 2 == 0 else 62)
        for q in (.25, .75, 1.25, 2.25, 2.75, 3.25):
            if q < L: [nota('chit', m, bt(n, q), .09, 95) for m in ACC[b]]
        for q in (0, 2):
            if q < L: [nota('organo', m, bt(n, q), 1.6 * B, 70) for m in ACC[b]]
        if n in (0, 4): nota('batt', CR, bt(n, 0), 2, 98)
    ripeti(base); appello(T0 - 2.5 * B if T0 > 2.5 * B else T0 - 2 * B)
    def fiati(t, m, d, v=112):
        nota('trombe', m, t, d, v); nota('tromboni', m - 12, t, d, v - 6); nota('sax', m - 5 if m in (74, 72, 71) else m - 12, t, d, v - 14)
    def come(t, m, d, pieno, chi):
        NOTE.append((t, m, d * B))
        if chi == 'f': fiati(t, m, d * B * .8)
        else: CORO.append((t, m, d * B * .9)); nota('organo', m, t, d * B * .9, 95); (nota('trombe', m, t, d * B * .7, 80) if pieno else None)
    def fine(t, m, d):
        NOTE.append((t, m, d)); CORO.append((t, m, d * .9)); fiati(t, m, d * .8, 120); nota('basso', 33 if m == 69 else 38, t, d * .8, 118); [nota('sezione', x, t, d * .8, 112) for x in ((62, 66, 69, 74) if m == 74 else ())]
    melodia(MEL, come, (69, 69, 74), fine)
    return {'trombe': 0, 'tromboni': -4, 'sax': -7, 'sezione': -6, 'coro': 0, 'basso': -2, 'batt': -1, 'tamb': -5, 'chit': -10, 'organo': -11, 'mani': -7}

LIV = {'c': curva, 'q': squadra, 'd': derby}[QUALE]()
ST = {p: suona(p) for p in P}; ST['coro'] = coro(CORO); ST['mani'] = mani(MANI)
if 'chit' in ST:  # wah: filtro che si apre e si chiude a tempo
    c = ST['chit'].mean(1); cent = 700 + 1100 * (.5 - .5 * np.cos(2*np.pi*(np.arange(N) / SR - T0) / B)); bande = [filt(c, 'band', [f * .75, f * 1.35]) for f in (600, 950, 1400, 2000)]; ST['chit'] = np.stack([sum(b * np.exp(-((np.log2(cent / f)) / .45) ** 2) for b, f in zip(bande, (600, 950, 1400, 2000)))] * 2, 1)
def forza(x): r = np.sqrt((x[:N // 2400 * 2400].reshape(-1, 2400, 2) ** 2).mean((1, 2))); return np.sqrt((r[r > r.max() * .1] ** 2).mean())  # solo dove suona
PAN = {'trombe': .15, 'tromboni': -.2, 'sax': -.1, 'clav': -.45, 'chit': .5, 'organo': -.3, 'tamb': .1}; RIV = {'coro': .5, 'mani': .4, 'trombe': .3, 'tromboni': .3, 'sax': .25, 'sezione': .35, 'tamb': .3, 'batt': .1, 'organo': .15, 'chit': .12, 'clav': .12}
ir = np.stack([filt(rng.normal(0, 1, int(1.6 * SR)), 'band', [250, 5500]) * np.exp(-np.arange(int(1.6 * SR)) / SR / .32) for _ in 'sd'], 1); ir /= np.sqrt((ir ** 2).sum(0))
mix = np.zeros((N, 2)); rev = np.zeros((N, 2))
for p, x in ST.items():
    if p in ('trombe', 'sezione', 'coro'): x = filt(x, 'high', 160)
    g = 10 ** (LIV[p] / 20) * .12 / forza(x); a = PAN.get(p, 0); y = x * g * [1 - max(0, a), 1 + min(0, a)]; ST[p] = y; mix += y; rev += y * RIV.get(p, 0)
if T0 >= 1.2: f = fischietto(max(0, T0 - 2.8 * B), .16); mix += f * .05; rev += f * .02
mix += .8 * np.stack([fftconvolve(rev[:, c], ir[:, c])[:N] for c in (0, 1)], 1); mus = filt(mix, 'high', 35).T
mus /= np.sqrt((mus[:, int(T0*SR):int(FINE*SR)] ** 2).mean()); mus = np.tanh(mus * .2) ; mus[:, -int(.35 * SR):] *= np.linspace(1, 0, int(.35 * SR))
fx = np.fromfile(sys.argv[2], '<i2')[:N] / 32768 * 2.0; fx = np.pad(fx, (0, N - len(fx)))
pre = lfilter([1 - np.exp(-1 / (SR * .08))], [1, -np.exp(-1 / (SR * .08))], np.abs(fx)); out = mus * (1 - .45 * np.minimum(1, pre / .04)) + fx
out *= min(1, .89 / np.abs(out).max()); wavfile.write(sys.argv[3], SR, (out.T * 32767).astype(np.int16))
ms = mus.mean(0); ok = 0; no = []
for t, m, d in NOTE:
    i = int((t + .04) * SR); x = ms[i:i + int(min(d, .5) * SR * .8)]; X = np.abs(np.fft.rfft(x * np.hanning(len(x)), 1 << 17)); e = {}
    for k in range(m - 5, m + 6): e[k] = sum(X[int(hz(k + o) * 2.7307 * .985):int(hz(k + o) * 2.7307 * 1.015) + 2].max() for o in (0, 12))
    g = max(e, key=e.get); ok += g == m; no += [(round(t, 2), m, g)] if g != m else []
r = np.sqrt((ms[:N // 4800 * 4800].reshape(-1, 4800) ** 2).mean(1)); sp = np.abs(np.fft.rfft(ms)) ** 2; f = np.fft.rfftfreq(N, 1 / SR)
print('melodia', ok, 'su', len(NOTE), no, '| buchi', [float(round(i / 10, 1)) for i in np.where(r < .005)[0]], '| bande', [round(float(sp[(f >= a) & (f < b)].sum() / sp.sum()), 2) for a, b in ((0, 80), (80, 250), (250, 1000), (1000, 4000), (4000, 24000))])
