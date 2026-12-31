// Scena 3D (PO-171, D-287): il motore della scena. Costruisce tutto una volta, poi muove solo gente, bandiere, fumo e camera.
// Prestazioni (D-006): un'ombra sola ridisegnata quando cambia qualcosa, risoluzione che scende da sola se il telefono non tiene
// il passo, 30 fotogrammi al secondo a camera ferma, niente disegno con la pagina nascosta.
import { spento } from '../../interruttori.ts';
import {
  AdditiveBlending, BackSide, CircleGeometry, Color, CylinderGeometry, DirectionalLight, DoubleSide, Fog, HemisphereLight, Mesh, MeshBasicMaterial, PerspectiveCamera, PointLight,
  RingGeometry, Scene, ShaderMaterial, SphereGeometry, Vector3, WebGLRenderer,
} from 'three';
import type { Disposizione } from '../../logica/tipi.ts';
import type { Folla } from '../folla.ts';
import { CodaGrafica } from './codagrafica.ts';
import { Attori } from './attori.ts';
import { costruisciCitta, type Citta } from './citta3d.ts';
import { Fumo } from './fumo3d.ts';
import { Partita } from './calciatori3d.ts';
import { Corteo, Spalti } from './gente3d.ts';
import { Comparse, type Cose } from './comparse.ts';
import { RIPRESE, VIE, type Ripresa } from './luoghi.ts';
import { Sala, type ChiInSala } from './sala3d.ts';
import type { Umore } from './personaggi.ts';
import { molla } from './passaggi.ts';
import type { Pianta } from './pianta.ts';
import { costruisciLuoghi } from './scenografie.ts';
import type { Ingombro } from './ingombri.ts';
import { col, comuni, libera } from './materiali.ts';
import type { Momento, Scena3D } from './regia.ts';
import { costruisciStadio, FERMI_STADIO, type ClubDueColori, type Stadio3D } from './stadio3d.ts';
import { ARIA, Precipita, type Tempo } from './meteo.ts';
import { stradaLibera, Traffico } from './traffico.ts';
import { Vita } from './vita3d.ts';

export interface Riquadro { x: number; y: number; w: number; h: number }
/** PO-198: come sta ogni posto mentre si schiera. */
export type Tattica = Record<string, 'urgente' | 'attento' | 'regge' | 'calmo'>;
export interface StatoMondo { /** mentre si schiera: la città si abbassa e ogni posto si accende */ tattica?: Tattica | null; /** la scena cambia per una risposta appena data */ racconta?: boolean; /** chi si schiera arriva a piedi, le espressioni cambiano piano */ vivo?: boolean; /** in sala si parla */ parla?: boolean; /** che tempo fa */ tempo?: Tempo; momento: Momento; scena: Scena3D; folla: Folla; livelli: Record<string, number | null>; accesi: string[]; /** il posto scelto dello schieramento */ scelto?: string | null; presenze: Disposizione | null; cortina: boolean; film: boolean; cose: Cose; /** chi c'è in sala operativa e come sta */ chi?: ChiInSala | undefined; umore?: Umore | undefined; umoreVice?: Umore | undefined; /** luci che si spengono, 0-1 */ spento?: number; /** piovono coriandoli sullo stadio */ festa?: boolean }

interface Segno { anello: Mesh; fascio: Mesh; disco: Mesh; /** l'onda di quando arriva un'unità, 0-1 (1 = ferma) */ onda: Mesh; colpo: number; raggio: number; /** in che ordine si accende */ turno: number }
const COME = { urgente: '--magenta', attento: '--tensione-2', regge: '--tensione-0', calmo: '--bianco' } as const;
const CAMPO = 46; // apertura verticale della camera, in gradi
const LUCI = { 1: { sole: 2.5, cielo: 1.25, da: [-70, 46, 60], fari: 0, vetri: 0.55 }, 2: { sole: 0.9, cielo: 1.15, da: [50, 80, 40], fari: 1, vetri: 1 }, 3: { sole: 0.8, cielo: 1.0, da: [60, 70, -20], fari: 0.6, vetri: 0.9 } } as const;

// Telefoni che faticano (PO-178): 0 tutto, 1 meno gente sugli spalti, 2 anche senza ombre. Si riparte da un gradino più su di dove si era arrivati.
const LEGGERO = 'vandelfalls-leggero', GENTE = [1, 0.6, 0.4];
let leggero = (() => { try { return Math.min(2, Math.max(0, Number(localStorage.getItem(LEGGERO) ?? 0) - 1)) || 0; } catch { return 0; } })();

export class Mondo {
  readonly #r: WebGLRenderer; readonly #scena = new Scene(); readonly #cam = new PerspectiveCamera(CAMPO, 1, 1, 900);
  readonly #sole = new DirectionalLight(); readonly #cielo = new HemisphereLight(); readonly #fari = new PointLight(0xffffff, 0, 95, 1.1);
  readonly #volta: ShaderMaterial; #citta: Citta; #stadio: Stadio3D; #spalti: Spalti; #partita: Partita; #cortei: Record<string, Corteo>; #scorta: Corteo; #attori: Attori; #comparse: Comparse; readonly #pianta: Pianta; readonly #fermi: Ingombro[];
  #camini: Fumo; #fumogeni: Fumo; #cortina: Fumo; #api: Fumo; #segni: Record<string, Segno> = {}; #tribuna: Mesh; readonly #sala = new Sala(); #vita: Vita;
  #stato: StatoMondo | null = null; #firma = ''; #firme: Record<string, string> = {}; #fumoA = 0; #foschia = 0; readonly #precipita = new Precipita(); readonly #traffico = new Traffico(); #vive = false; #eraFilm = true; #W = 1; #H = 1; #libero: Riquadro = { x: 0, y: 0, w: 1, h: 1 };
  #ora: Ripresa = RIPRESE.tutto; #da: Ripresa = RIPRESE.tutto; #a: Ripresa = RIPRESE.tutto; #k = 1; #coni = 0; #giro = 0; #alza = 0; #zoom = 1; #deriva = 0; #segue = 0; // PO-200: quanto la camera è andata dietro al pallone
  readonly #fermo: boolean; #luce = { sole: 1, cielo: 1 }; #scuro = 0; #acceso = 0; // PO-198: quanto è scura la città (0-1) e da quanti secondi si accendono i posti
  #versoSala = false; #nebbia = new Fog(0, 1, 2); #cupola: Mesh; #t = 0; #lenti = 0; #qualita: number; readonly #coda: CodaGrafica; #errori = 0;

  constructor(tela: HTMLCanvasElement, pianta: Pianta, club: Record<string, ClubDueColori> & { sx: ClubDueColori; dx: ClubDueColori }, fermo = false) {
    this.#pianta = pianta; this.#fermo = fermo;
    this.#r = new WebGLRenderer({ canvas: tela, antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: fermo }); // immagine ferma (riduci movimento): il disegno resta finché non cambia
    this.#coda = new CodaGrafica(this.#r.getContext() as WebGL2RenderingContext);
    tela.addEventListener('webglcontextrestored', () => { if (spento('C215G01')) return; this.#coda.svuota(); this.#r.shadowMap.needsUpdate = true; if (this.#fermo) this.disegna(); }); // PO-215: three ha già rifatto le sue cose, qui si riparte subito, ombre comprese
    this.#r.debug.checkShaderErrors = navigator.webdriver; // il controllo ferma tutto a ogni effetto: serve solo alle prove automatiche
    this.#r.shadowMap.enabled = true; this.#r.shadowMap.autoUpdate = false;
    this.#qualita = leggero ? 1 : Math.min(2, window.devicePixelRatio || 1);
    this.#volta = new ShaderMaterial({ side: BackSide, depthWrite: false, fog: false, uniforms: { uAlto: { value: new Color() }, uBasso: { value: new Color() }, uAstro: { value: new Color() }, uDa: { value: new Vector3(0, 1, 0) }, uNotte: { value: 0 }, uTempo: comuni.uTempo },
      vertexShader: 'varying vec3 vD; void main() { vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: `uniform vec3 uAlto, uBasso, uAstro, uDa; uniform float uNotte, uTempo; varying vec3 vD;
        float caso(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5); }
        float rumore(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(caso(i), caso(i + vec2(1., 0.)), f.x), mix(caso(i + vec2(0., 1.)), caso(i + 1.), f.x), f.y); }
        void main() { vec3 d = normalize(vD); float k = floor(clamp(d.y * 3.2, 0., 1.) * 9.) / 9.; vec3 c = mix(uBasso, uAlto, k);
          float a = acos(clamp(dot(d, normalize(uDa)), -1., 1.)); c += uAstro * (.32 * smoothstep(.5, .06, a)); c = mix(c, uAstro, 1. - smoothstep(.052, .056, a));
          float giro = atan(d.x, -d.z); vec2 g = vec2(giro * 38., d.y * 46.), q = fract(g) - .5; float s = caso(floor(g)); c += uNotte * step(.955, s) * smoothstep(.16, .02, length(q)) * step(.03, d.y) * (.55 + .45 * sin(uTempo * 1.6 + s * 90.));
          vec2 n = vec2(giro * 3.2 + uTempo * .006, d.y * 13.); float nube = rumore(n) * .6 + rumore(n * 2.3) * .3 + rumore(n * 5.1) * .1, banda = smoothstep(.02, .12, d.y) * smoothstep(.62, .25, d.y);
          c = mix(c, mix(uBasso, uAstro, .35) * mix(1.06, .62, uNotte), step(.57, nube) * banda * .5); c = mix(c, mix(uBasso, uAstro, .6) * mix(1.1, .75, uNotte), step(.66, nube) * banda * .5);
          gl_FragColor = vec4(c, 1.);
        #include <colorspace_fragment>
      }` });
    this.#citta = costruisciCitta(pianta); this.#stadio = costruisciStadio(club); this.#spalti = new Spalti(club); this.#partita = new Partita(club); this.#attori = new Attori(club, pianta); this.#comparse = new Comparse(pianta, club); this.#vita = new Vita(club);
    const lungo = pianta.id === 'e01' ? { strada_cinderwick: 110, strada_larkspire: 46 } as Record<string, number> : {};
    this.#cortei = Object.fromEntries(Object.entries(pianta.vie).map(([id, via]) => { const n = lungo[id] ?? 80; return [id, new Corteo(via, n, club[`@${id}`]!, Math.round(n / 7.3))]; }));
    this.#scorta = new Corteo(VIE.strada_cinderwick!, 14, { primario: col('divisa'), secondario: col('divisa') }, 0, 5.4);
    this.#camini = new Fumo(this.#citta.ciminiere.map((dove) => ({ dove, largo: 0.8, sale: 24, lato: 7.5, n: 13, colore: col('fumo-chiaro'), vento: 0.55 })));
    this.#fumogeni = new Fumo([-9, -4, 1, 6].map((z) => ({ dove: [-27, 6, z], largo: 2.4, sale: 15, lato: 7, n: 18, colore: col('fumo-rosso'), vento: 0.3 })), 6); this.#fumogeni.quanto.value = 0;
    this.#cortina = new Fumo([-34, -12, 12, 34].map((x) => ({ dove: [x, 2, 34], largo: 13, sale: 30, lato: 26, n: 22, colore: col('fumo-chiaro'), vento: 0.1 })), 7, true);
    this.#api = new Fumo([{ dove: [-24.3, 9.6, -4.2], largo: 1.8, sale: 2.6, lato: 0.75, n: 60, colore: col('--giallo'), vento: 0.3 }], 8); this.#api.punti.visible = false;
    this.#sole.castShadow = leggero < 2; this.#sole.shadow.mapSize.set(2048, 2048); this.#sole.shadow.bias = -0.0008; this.#sole.shadow.normalBias = 0.5;
    Object.assign(this.#sole.shadow.camera, { left: -115, right: 115, top: 100, bottom: -100, near: 1, far: 320 });
    this.#fari.position.set(0, 34, 0);
    this.#tribuna = this.#fascio(4, 26); this.#tribuna.position.set(0, 9, -21); (this.#tribuna.material as ShaderMaterial).uniforms.uTinta!.value = col('--giallo');
    this.#cupola = new Mesh(new SphereGeometry(400, 24, 16), this.#volta); this.#cupola.frustumCulled = false; this.#cupola.renderOrder = -1; this.#scena.fog = this.#nebbia;
    const luoghi = costruisciLuoghi(pianta); this.#fermi = [...FERMI_STADIO, ...this.#citta.arredo.ingombri, ...luoghi.ingombri];
    this.#scena.add(this.#cupola, this.#sole, this.#cielo, this.#fari, this.#tribuna, this.#citta.gruppo, this.#stadio.gruppo, ...this.#spalti.lista, this.#partita.gruppo,
      ...Object.values(this.#cortei).flatMap((x) => x.lista), ...this.#scorta.lista, this.#attori.gruppo, this.#comparse.gruppo, luoghi.gruppo, this.#sala.gruppo, this.#precipita.maglia, this.#traffico.gruppo, this.#camini.punti, this.#fumogeni.punti, this.#cortina.punti, this.#api.punti, ...this.#vita.lista);
    for (const [id, p] of Object.entries(pianta.posti)) {
      const curva = p.alto, anello = new Mesh(new RingGeometry(curva ? 5 : 6.4, curva ? 6.4 : 8, 40).rotateX(-Math.PI / 2), new MeshBasicMaterial({ transparent: true, opacity: 0.85, depthWrite: false, side: DoubleSide, depthTest: !curva }));
      anello.position.set(p.x, curva ? 15 : 0.35, p.z); const fascio = this.#fascio(curva ? 5.6 : 7, 30); fascio.position.set(p.x, curva ? 8 : 0.3, p.z);
      const piano = (g: CircleGeometry | RingGeometry, opacity: number) => { const x = new Mesh(g.rotateX(-Math.PI / 2), new MeshBasicMaterial({ transparent: true, opacity, depthWrite: false, side: DoubleSide, depthTest: !curva })); x.position.copy(anello.position); x.visible = false; return x; };
      const disco = piano(new CircleGeometry(curva ? 5 : 6.4, 40), 0.42), onda = piano(new RingGeometry(0.86, 1, 48), 0);
      this.#segni[id] = { anello, fascio, disco, onda, colpo: 1, raggio: curva ? 6.4 : 8, turno: 0 }; this.#scena.add(anello, fascio, disco, onda);
    }
  }

  /** Colonna di luce che sfuma verso l'alto (tensione del settore, D-055: solo colore). */
  #fascio(r: number, h: number): Mesh {
    const m = new ShaderMaterial({ transparent: true, depthWrite: false, side: DoubleSide, blending: AdditiveBlending, uniforms: { uTinta: { value: new Color() }, uForza: { value: 0.3 } },
      vertexShader: 'varying float vK; void main() { vK = uv.y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: 'uniform vec3 uTinta; uniform float uForza; varying float vK; void main() { gl_FragColor = vec4(uTinta, uForza * (1. - vK) * (1. - vK)); }' });
    return new Mesh(new CylinderGeometry(r, r, h, 28, 1, true).translate(0, h / 2, 0), m);
  }
  imposta(s: StatoMondo) {
    const prima = this.#stato, quanti = (d: Disposizione | null | undefined, id: string) => Object.values(d ?? {}).reduce((a, x) => a + (x[id] ?? 0), 0);
    if (s.tattica && !prima?.tattica) { this.#acceso = 0; Object.values(this.#segni).forEach((x, i) => { x.turno = i; }); }
    if (s.tattica && prima?.tattica && s.vivo) for (const [id, x] of Object.entries(this.#segni)) if (quanti(s.presenze, id) > quanti(prima.presenze, id)) x.colpo = -0.3; // l'unità arriva: un'onda a terra quando la figura tocca il posto
    this.#stato = s;
    this.#sala.chi(s.chi ?? 'm'); this.#sala.umore(s.umore ?? 'calmo', s.umoreVice, !s.vivo || !this.#sala.gruppo.visible); this.#sala.chiacchiera(!!s.parla);
    const firma = JSON.stringify([s.momento, s.scena, s.folla, s.presenze, s.film, s.cose, s.spento, s.festa, s.tempo, s.accesi]);
    if (firma !== this.#firma) { this.#firma = firma; this.#allestisci(s, !!s.racconta); }
    for (const [id, { anello, fascio, disco, onda }] of Object.entries(this.#segni)) {
      const liv = s.livelli[id] ?? null, acceso = s.accesi.includes(id), scelto = s.scelto === id, c = scelto ? col('--ciano') : liv === null ? col('--giallo') : col(`--tensione-${liv}`);
      anello.visible = fascio.visible = !s.film && (liv !== null || acceso);
      (anello.material as MeshBasicMaterial).color = c; const u = (fascio.material as ShaderMaterial).uniforms; u.uTinta!.value = c; u.uForza!.value = scelto ? 1.1 : acceso ? 0.6 : 0.16 + 0.07 * (liv ?? 0);
      const come = s.tattica?.[id]; disco.visible = !!come && !s.film; if (!disco.visible) onda.visible = false; if (!come) continue;
      const tinta = col(COME[come]); (disco.material as MeshBasicMaterial).color = tinta; (onda.material as MeshBasicMaterial).color = scelto ? col('--bianco') : tinta; if (!scelto) (anello.material as MeshBasicMaterial).color = tinta; u.uTinta!.value = scelto ? c : tinta; u.uForza!.value = scelto ? 1.7 : come === 'calmo' ? 0.4 : 1.15;
    }
    this.#cortina.quanto.value = s.cortina ? 1 : 0; this.#cortina.punti.visible = s.cortina;
  }

  #allestisci(s: StatoMondo, racconta = false) {
    const nuova = (k: string, ...x: unknown[]) => { const f = JSON.stringify(x), si = this.#firme[k] !== f; this.#firme[k] = f; return si; };
    const aria = ARIA[s.tempo ?? 'sereno'], luci = { ...LUCI[s.momento], sole: LUCI[s.momento].sole * aria.sole }, via = 1 - (s.spento ?? 0), l = { ...luci, fari: luci.fari * via, vetri: luci.vetri * via, sole: luci.sole * (0.55 + 0.45 * via) }, c = (x: string) => col(`${x}-${s.momento}`), notte = s.momento > 1;
    this.#sole.color = c('sole'); this.#sole.intensity = l.sole; this.#sole.position.set(l.da[0], l.da[1], l.da[2]); this.#cielo.color = c('sole').lerp(new Color(1, 1, 1), 0.55); this.#cielo.groundColor = c('ombra'); this.#cielo.intensity = l.cielo; this.#luce = { sole: l.sole, cielo: l.cielo }; this.#abbassa();
    this.#volta.uniforms.uAlto!.value = c('cielo-alto'); this.#volta.uniforms.uBasso!.value = c('cielo-basso'); this.#nebbia.color = c('cielo-basso');
    if (aria.foschia) { const grigio = col('fumo-chiaro').multiplyScalar(notte ? 0.42 : 0.9), q = 0.3 + 0.5 * aria.foschia; this.#nebbia.color.lerp(grigio, q); (this.#volta.uniforms.uBasso!.value as Color).lerp(grigio, q); (this.#volta.uniforms.uAlto!.value as Color).lerp(grigio, q * 0.6); }
    this.#foschia = aria.foschia; comuni.uBagnato.value = aria.bagnato; comuni.uBianco.value = aria.bianco; this.#precipita.tempo(s.tempo ?? 'sereno', notte, GENTE[leggero]!);
    this.#traffico.apri(s.scena.corteo === 'cammina' && !s.scena.incrocio && !s.scena.pullman && stradaLibera(this.#pianta, { cortei: s.folla.cortei.map((x) => x.settore), accesi: s.accesi, cose: s.cose, presenze: s.film ? null : s.presenze }), notte); this.#traffico.muovi(this.#t);
    this.#volta.uniforms.uAstro!.value = c('sole'); this.#volta.uniforms.uNotte!.value = notte ? 1 : 0; (this.#volta.uniforms.uDa!.value as Vector3).set(...(notte ? [0.55, 0.3, -1] : [-0.75, 0.16, -1]) as [number, number, number]);
    this.#fari.color = col('--mappa-faro'); this.#fari.intensity = 95 * l.fari; this.#coni = 0.05 * l.fari; this.#sfumaConi(); this.#stadio.notte(l.fari > 0); this.#stadio.lampade.color = l.fari ? col('--mappa-faro') : col('cemento-scuro');
    this.#citta.finestre.color = col('finestra').lerp(col('inchiostro'), 1 - l.vetri); comuni.uSole.value = notte ? 0.4 : 1; comuni.uOrlo.value.copy(c('cielo-basso')).multiplyScalar(notte ? 0.5 : 0.35);
    const lume = s.momento === 1 ? 0 : via; this.#citta.arredo.pozze.opacity = 0.6 * lume; this.#citta.arredo.aloni.opacity = 0.55 * lume; this.#citta.arredo.bulbi.color = col(lume > 0.2 ? 'lampione' : 'cemento');
    const velo = notte ? new Color(0.62, 0.62, 0.86) : new Color(1, 0.94, 0.88); this.#camini.luce(velo); this.#cortina.luce(velo); this.#fumogeni.luce(new Color(1, 1, 1));
    const sc = s.scena, f = s.folla.spalti, quota = f === 'pieni' ? 1 : f === 'arrivo' ? 0.5 : f === 'deflusso' ? 0.24 : 0, vivo = f === 'pieni' ? 0.34 : 0.1;
    this.#spalti.imposta(quota * GENTE[leggero]!, { sx: vivo * (1 + sc.fumo * 0.4 + (sc.capo ? 0.6 : 0)), dx: vivo * (sc.striscione ? 1.7 : 1) });
    this.#spalti.ombra(sc.buio ? new Color(0.16, 0.16, 0.26) : new Color(1, 1, 1));
    this.#partita.gruppo.visible = f === 'pieni' || (f === 'deflusso' && !sc.gioco); /* al fischio finale le squadre sono ancora lì */ this.#vita.scena({ pieni: f === 'pieni' && !sc.buio, festa: !!s.festa, notte });
    for (const [id, k] of Object.entries(this.#cortei)) k.visibile(s.film && s.momento === 1 && this.#pianta.id === 'e01' ? true : s.folla.cortei.some((x) => x.settore === id));
    this.#scorta.visibile(sc.corteo === 'scortato' && !!this.#cortei.strada_cinderwick?.gente.visible);
    this.#fumoA = [0, 0.35, 0.62, 1][sc.fumo] ?? 0; if (!racconta) this.#fumogeni.quanto.value = this.#fumoA; this.#fumogeni.punti.visible = this.#fumogeni.quanto.value + this.#fumoA > 0; this.#tribuna.visible = sc.tribuna; this.#api.punti.visible = sc.api === 'sciame' || sc.api === 'ammainato';
    const muta = s.film !== this.#eraFilm; this.#eraFilm = s.film;
    const cose = nuova('cose', s.cose); if (cose) this.#comparse.scena(s.cose, racconta, this.#fermi);
    const regia = nuova('regia', sc, s.momento, s.cose); if (regia) this.#attori.scena(sc, s.momento, racconta, [...this.#fermi, ...this.#comparse.ingombri]);
    for (const x of this.#comparse.fumi) { x.misura.value = this.#camini.misura.value; x.luce(velo); } const unita = nuova('unita', s.film, s.presenze); if (unita) this.#attori.schiera(s.film ? null : s.presenze, !!s.vivo && !muta);
    if (cose || regia || unita) for (const k of [...Object.values(this.#cortei), this.#scorta]) k.strada([...this.#fermi, ...this.#comparse.ingombri, ...this.#attori.ingombri], [...this.#comparse.gente.chi, ...this.#attori.comparse.chi, ...this.#attori.unita.chi], racconta || !!s.vivo);
    this.#r.shadowMap.needsUpdate = true;
  }

  /** PO-198: mentre si schiera la città resta in ombra, così si leggono i posti accesi. */
  #abbassa() { const k = 1 - 0.5 * this.#scuro; this.#sole.intensity = this.#luce.sole * k; this.#cielo.intensity = this.#luce.cielo * k; }
  #tattica(s: StatoMondo, dt: number, vivo: boolean) {
    const verso = s.tattica && !s.film ? 1 : 0; if (this.#scuro !== verso) { const d = verso - this.#scuro; this.#scuro = vivo ? this.#scuro + Math.sign(d) * Math.min(Math.abs(d), dt / 0.7) : verso; this.#abbassa(); }
    this.#acceso += dt;
    for (const [id, x] of Object.entries(this.#segni)) {
      if (!s.tattica || s.film) { x.fascio.scale.x = x.fascio.scale.z = 1; continue; }
      const su = vivo ? Math.max(0.001, molla((this.#acceso - 0.25 - x.turno * 0.13) / 0.6)) : 1, urge = vivo && s.tattica[id] === 'urgente' ? 0.5 + 0.5 * Math.sin(this.#t * 5) : 0.5;
      x.fascio.scale.set(su, su * (s.scelto === id ? 1.25 : 0.85), su); x.anello.scale.multiplyScalar(su); x.disco.scale.setScalar(su); (x.disco.material as MeshBasicMaterial).opacity = 0.26 + 0.34 * urge;
      if (x.colpo < 1) { x.colpo = Math.min(1, x.colpo + dt / 0.7); const k = Math.max(0, x.colpo); x.onda.visible = x.colpo > 0 && x.colpo < 1; x.onda.scale.setScalar(x.raggio * (0.6 + 1.7 * k)); (x.onda.material as MeshBasicMaterial).opacity = 0.95 * (1 - k); }
    }
  }

  misura(W: number, H: number, libero: Riquadro) {
    if (W !== this.#W || H !== this.#H) { this.#W = W; this.#H = H; this.#r.setPixelRatio(this.#qualita); this.#r.setSize(W, H, false); }
    this.#libero = libero; this.#camera();
  }
  /** Inquadratura nuova: ci si arriva volando, o di scatto. */
  inquadra(nome: string, scatto: boolean): boolean {
    const dentro = nome.startsWith('sala') || nome === 'bar', stacco = dentro !== this.#versoSala; scatto ||= stacco; // fra città e sala mai in volo: la camera attraverserebbe la stanza
    const r = this.#pianta.riprese[nome] ?? this.#pianta.riprese.tutto!; this.#giro = this.#alza = this.#segue = 0; this.#zoom = 1; this.#deriva = 0;
    this.#camini.punti.visible = !this.#pianta.posti[nome]?.buca?.startsWith('dietro'); // dietro lo stadio le ciminiere sono addosso alla camera
    this.#versoSala = dentro; this.#vita.stormo(!dentro); if (this.#versoSala) this.#sala.posto(nome === 'bar'); this.#sala.gruppo.visible ||= this.#versoSala;
    if (scatto) { this.#ora = this.#da = this.#a = r; this.#k = 1; this.#sala.gruppo.visible = this.#versoSala; } else { this.#da = this.#ora; this.#a = r; this.#k = 0; }
    this.#camera(); return stacco;
  }
  get girata() { return this.#giro !== 0 || this.#alza !== 0 || this.#zoom !== 1; }
  get inVolo() { return this.#k < 1; }
  ruota(dx: number, dy: number) { this.#giro = Math.max(-0.75, Math.min(0.75, this.#giro - dx * 0.006)); this.#alza = Math.max(-0.35, Math.min(0.4, this.#alza + dy * 0.004)); this.#camera(); }
  ingrandisci(k: number) { this.#zoom = Math.max(0.55, Math.min(1.35, this.#zoom / k)); this.#camera(); }

  /** Col teleobiettivo la camera sta fuori dai coni dei fari: guardarci attraverso schiarirebbe tutto. */
  #sfumaConi() { this.#stadio.coni.opacity = this.#coni * Math.max(0, Math.min(1, ((this.#ora.tele ?? CAMPO) - 26) / (CAMPO - 26))); }
  #camera() {
    const e = this.#k < 0.5 ? 4 * this.#k ** 3 : 1 - (-2 * this.#k + 2) ** 3 / 2, m = (a: number, b: number) => a + (b - a) * e, { x, y, w, h } = this.#libero;
    const d = this.#da, a = this.#a;
    this.#ora = { centro: [m(d.centro[0], a.centro[0]), m(d.centro[1], a.centro[1]), m(d.centro[2], a.centro[2])], raggio: m(d.raggio, a.raggio), az: m(d.az, a.az), el: m(d.el, a.el), tele: m(d.tele ?? CAMPO, a.tele ?? CAMPO) };
    const o = this.#ora, tan = Math.tan(((o.tele ?? CAMPO) * Math.PI) / 360), mezzo = Math.atan(tan * (Math.min(w, h * 1.12) / this.#H)), dist = (o.raggio * this.#zoom) / Math.sin(mezzo);
    const az = o.az + this.#giro + this.#deriva, el = Math.max(0.06, Math.min(1.35, o.el + this.#alza)), c = new Vector3(o.centro[0] + this.#segue, o.centro[1], o.centro[2]);
    this.#cam.fov = o.tele ?? CAMPO; this.#cam.aspect = this.#W / this.#H; this.#cam.setViewOffset(this.#W, this.#H, this.#W / 2 - (x + w / 2), this.#H / 2 - (y + h / 2), this.#W, this.#H);
    this.#cam.position.set(c.x + dist * Math.sin(az) * Math.cos(el), c.y + dist * Math.sin(el), c.z + dist * Math.cos(az) * Math.cos(el)); this.#cam.lookAt(c); this.#cam.updateProjectionMatrix(); this.#cam.updateMatrixWorld();
    // La foschia parte dietro a quello che si guarda: da vicino e da lontano il soggetto resta nitido
    const largo = o.raggio < 6 ? 130 : 0, q = this.#foschia; this.#nebbia.near = dist + largo + 45 - 60 * q; this.#nebbia.far = dist + largo + 260 - 165 * q; this.#precipita.centro(o.centro[0], o.centro[2]); this.#cupola.position.copy(this.#cam.position);
    // Da vicino la colonna di luce si abbassa a un bordo che segna il posto senza coprire la scena
    const vicino = Math.max(0.12, Math.min(1, (o.raggio - 18) / 26)); for (const { fascio } of Object.values(this.#segni)) fascio.scale.y = vicino;
    this.#sfumaConi(); const punto = (this.#H * this.#r.getPixelRatio()) / (2 * tan); this.#camini.misura.value = this.#fumogeni.misura.value = this.#cortina.misura.value = this.#api.misura.value = this.#vita.misura.value = punto; for (const x of this.#comparse.fumi) x.misura.value = punto; comuni.uPunto.value = 3 * this.#r.getPixelRatio();
  }
  /** Dove cade un settore sullo schermo, in pixel della tela, con l'inquadratura «tutto» o con quella di adesso. */
  dove(id: string): { x: number; y: number } {
    const p = this.#pianta.posti[id]!, v = new Vector3(p.x, p.y + (p.alto ? 6 : 1), p.z).project(this.#cam);
    return { x: ((v.x + 1) / 2) * this.#W, y: ((1 - v.y) / 2) * this.#H };
  }

  /** Il punto della città sotto un punto dello schermo (a terra), e ritorno: i segnaposto degli episodi girano con la scena. */
  aTerra(x: number, y: number): [number, number] {
    const v = new Vector3((x / this.#W) * 2 - 1, 1 - (y / this.#H) * 2, 0.5).unproject(this.#cam).sub(this.#cam.position), k = -this.#cam.position.y / Math.min(-0.05, v.y);
    return [this.#cam.position.x + v.x * k, this.#cam.position.z + v.z * k];
  }
  aSchermo(x: number, z: number): { x: number; y: number } { const v = new Vector3(x, 0, z).project(this.#cam); return { x: ((v.x + 1) / 2) * this.#W, y: ((1 - v.y) / 2) * this.#H }; }

  /** Avanza di dt secondi; «vivo» falso (riduci movimento) = niente deriva della camera. */
  avanza(dt: number, vivo = true) {
    const s = this.#stato; if (!s) return;
    this.#t += dt; comuni.uTempo.value = this.#t;
    if (this.#k < 1) { this.#k = Math.min(1, this.#k + dt / 1.15); this.#camera(); if (this.#k === 1) this.#sala.gruppo.visible = this.#versoSala; }
    else if (vivo && this.#a === this.#pianta.riprese.campo) { const verso = s.scena.gioco ? this.#partita.calcio.palla.x * 0.6 : 0; this.#segue += (verso - this.#segue) * Math.min(1, dt * 1.1); this.#camera(); }
    else if (vivo && this.#a !== this.#pianta.riprese.tutto && this.#a !== this.#pianta.riprese.panorama) { this.#deriva = Math.sin(this.#t * 0.22) * (this.#versoSala ? 0.05 : 0.09); this.#camera(); }
    const esce = s.momento === 3, fermo = s.scena.corteo === 'fermo'; this.#scorta.muovi(dt, 0.2, 0.84, esce ? -1 : 1, 1); this.#comparse.muovi(this.#t, dt);
    for (const [id, k] of Object.entries(this.#cortei)) { const via = s.folla.cortei.find((x) => x.settore === id)?.verso === 'esce' || (this.#pianta.id === 'e01' && esce), sta = fermo && id === 'strada_cinderwick'; k.muovi(dt, 0.04, sta ? 0.71 : 0.9, via ? -1 : 1, sta ? 0 : 1); }
    { const f = this.#fumogeni, d = this.#fumoA - f.quanto.value; if (d) { f.quanto.value += Math.sign(d) * Math.min(Math.abs(d), dt / 2.4); f.punti.visible = f.quanto.value > 0; } }
    const vive = this.#attori.vivi || this.#comparse.vive; if (vive || this.#vive) this.#r.shadowMap.needsUpdate = !vive || leggero === 0; this.#vive = vive;
    this.#traffico.muovi(this.#t); this.#partita.muovi(this.#t, dt, s.scena.gioco); this.#stadio.muovi(this.#t); this.#attori.muovi(this.#t, dt); this.#sala.muovi(this.#t);
    for (const [id, { anello }] of Object.entries(this.#segni)) anello.scale.setScalar(s.accesi.includes(id) && vivo ? (s.scelto === id ? 1.15 : 1) + 0.16 * (0.5 + 0.5 * Math.sin(this.#t * 4)) : s.scelto === id ? 1.2 : 1);
    this.#tattica(s, dt, vivo && !this.#fermo);
  }
  /** PO-215: il telefono si è ripreso la scheda grafica (l'avviso arriva dopo): finché non torna non si disegna, o il motore va in errore. Rosso C215G01 */
  get #persa() { return !spento('C215G01') && this.#r.getContext().isContextLost(); }
  disegna() {
    if (this.#persa) return;
    try { this.#r.render(this.#scena, this.#cam); this.#errori = 0; } catch (e) { // iPhone: la scheda sparisce a metà di un disegno e WebKit non l'ha ancora detto. Si lascia perdere il fotogramma e si riparte puliti
      if (spento('C215G01') || ++this.#errori > 60) throw e; // se non passa mai è un difetto vero: si deve vedere
      this.#r.setRenderTarget(null); this.#r.shadowMap.needsUpdate = true; return;
    }
    this.#coda.segna(performance.now());
  }
  /** La scheda grafica ha finito quello che aveva da disegnare? (PO-212) */
  get puoDisegnare() { return !this.#persa && this.#coda.libera(performance.now()); }
  /** Il telefono non tiene il passo: un quarto di risoluzione in meno, fino a 1. Restituisce la qualità in uso. */
  tempo(ms: number): number {
    this.#lenti = ms > 40 ? this.#lenti + 1 : Math.max(0, this.#lenti - 0.5);
    if (this.#lenti > 24 && this.#qualita > 1) { this.#qualita = Math.max(1, this.#qualita - 0.35); this.#lenti = 0; this.#r.setPixelRatio(this.#qualita); this.#r.setSize(this.#W, this.#H, false); this.#camera(); }
    else if (this.#lenti > 60 && leggero < 2) { // anche a risoluzione piena non ce la fa: meno gente, poi niente ombre
      leggero++; this.#lenti = 0; try { localStorage.setItem(LEGGERO, String(leggero)); } catch { /* vale per questa volta */ }
      this.#sole.castShadow = leggero < 2; if (this.#stato) this.#allestisci(this.#stato);
    }
    return this.#qualita;
  }
  get conti() { const i = this.#r.info.render; return { chiamate: i.calls, triangoli: i.triangles, ...this.#coda.conti }; }
  distruggi() { libera(this.#scena); this.#sole.shadow.map?.dispose(); this.#r.dispose(); }
}
