/* QCM Scrum : logique de l'application (script simple, sans dépendance).
   Plan : configuration, utilitaires, progression, synchronisation, export et import, sessions, vues, clavier, démarrage.
   Les questions viennent de data/*.js (window.SP_BANKS), leurs traductions de data/fr-*.js (window.SP_FR),
   l'explication de chaque mauvaise option de data/why-*.js (window.SP_WHY). */
(() => {
  'use strict';

  /* ---------- Configuration ---------- */
  // exam : l'examen réel. sizes : les longueurs d'examen blanc proposées, au même rythme que l'examen réel.
  const BANKS = [
    { id: 'pspo1', code: 'PSPO I', name: 'Professional Scrum Product Owner I', sets: ['core', 'po'], exam: { n: 80, min: 60, pass: 85, sizes: [20, 40, 80] } },
    { id: 'psm1', code: 'PSM I', name: 'Professional Scrum Master I', sets: ['core', 'sm'], exam: { n: 80, min: 60, pass: 85, sizes: [20, 40, 80] } },
    {
      id: 'psm2', code: 'PSM II', name: 'Professional Scrum Master II', sets: ['sm2'], exam: { n: 30, min: 90, pass: 85, sizes: [10, 20, 30] },
      note: 'Ce sont des mises en situation : la réponse applique le Scrum Guide à un cas concret, elle ne le cite pas mot pour mot.'
    },
    {
      id: 'psk1', code: 'PSK I', name: 'Professional Scrum with Kanban I', sets: ['psk'], exam: { n: 45, min: 60, pass: 85, sizes: [15, 30, 45] },
      note: 'Cette banque porte sur le Kanban Guide for Scrum Teams. Il complète le Scrum Guide, qui continue de s\'appliquer en entier.'
    },
    {
      id: 'psfs', code: 'PSF Skills', name: 'Professional Scrum Facilitation Skills', sets: ['psf'], exam: { n: 20, min: 30, pass: 85, sizes: [10, 20] },
      note: 'Cette banque porte sur les principes de facilitation, la posture du facilitateur et les techniques appliquées aux événements Scrum. Elle s\'appuie sur le Scrum Guide et sur les ressources de facilitation de Scrum.org, reformulées sans citation.'
    },
    {
      id: 'psmai', code: 'PSM-AI', name: 'Professional Scrum Master - AI Essentials', sets: ['ai', 'aism'], exam: { n: 40, min: 60, pass: 85, sizes: [20, 40] },
      note: 'Cette banque porte sur les notions d\'IA, la sécurité et l\'éthique, l\'IA dans le travail du Scrum Master et le prompting. Les questions s\'appuient sur les ressources publiques de Scrum.org, sur les documents que Scrum.org recommande et, pour une partie, sur des notions générales d\'IA. Elles ont été écrites sans accès au support de cours officiel.'
    },
    {
      id: 'pspoai', code: 'PSPO-AI', name: 'Professional Scrum Product Owner - AI Essentials', sets: ['ai', 'aipo'], exam: { n: 40, min: 60, pass: 85, sizes: [20, 40] },
      note: 'Cette banque porte sur les notions d\'IA, la sécurité et l\'éthique, et l\'IA dans le travail du Product Owner' + '\u00a0' + ': postures, découverte produit et Product Backlog. Les questions s\'appuient sur les ressources publiques de Scrum.org, sur les documents que Scrum.org recommande et, pour une partie, sur des notions générales d\'IA. Elles ont été écrites sans accès au support de cours officiel.'
    }
  ];
  // Sources, par jeu de questions : guide cité quand ce n'est pas le Scrum Guide, et repère des réponses "interp".
  // Une question avec src s'appuie sur une ressource ou une notion, sans citation : SOURCES donne le libellé affiché.
  const SCRUM_GUIDE = 'Scrum Guide 2020';
  const GUIDES = { psk: 'Kanban Guide for Scrum Teams 2021' };
  const SOURCES = { scrumorg: 'Ressource Scrum.org', prep: 'Ressource recommandée par Scrum.org', gen: 'Notion générale d\'IA' };
  const PRACTICE = 'Réponse fondée sur la pratique courante';
  const DEDUCED = { psf: PRACTICE, ai: PRACTICE, aism: PRACTICE, aipo: PRACTICE };
  const CATS = {
    theory: 'Théorie et valeurs',
    team: 'Scrum Team',
    events: 'Événements',
    artifacts: 'Artefacts et engagements',
    value: 'Valeur du produit',
    backlog: 'Gestion du Product Backlog',
    stake: 'Parties prenantes et prévisions',
    service: 'Rôle du Scrum Master',
    selfmgmt: 'Auto-gestion et coaching',
    scaling: 'Timebox, Done et plusieurs équipes',
    m_frame: 'Empirisme et cadre Scrum en situation',
    m_stance: 'Posture du Scrum Master et facilitation',
    m_teams: 'Équipes auto-gérées',
    m_done: 'Done, qualité et dette technique',
    m_product: 'Produit et parties prenantes',
    m_org: 'Organisation et plusieurs équipes',
    k_theory: 'Kanban, flux et empirisme',
    k_metrics: 'Mesures de flux et Little\'s Law',
    k_practices: 'Pratiques Kanban et Definition of Workflow',
    k_sle: 'Gestion active du travail et SLE',
    k_events: 'Sprint, événements et Increment en flux',
    f_principles: 'Principes et valeurs de facilitation',
    f_stance: 'Posture et compétences du facilitateur',
    f_events: 'Faciliter les événements Scrum',
    f_techniques: 'Techniques de facilitation',
    ai_theory: 'Notions d\'IA',
    ai_ethics: 'Sécurité et éthique de l\'IA',
    sa_role: 'L\'IA au service du Scrum Master',
    sa_prompt: 'Prompting efficace',
    pa_stances: 'IA et postures du Product Owner',
    pa_product: 'IA, découverte produit et Product Backlog'
  };
  const MODES = { learn: 'Apprentissage', exam: 'Examen blanc', review: 'Revoir mes erreurs' };
  const LEARN_SIZES = [10, 20, 40, 0]; // 0 = toutes
  const PASS = 85;
  const LETTERS = 'ABCDEF';
  const KEY_PROGRESS = 'scrumqcm.progress.v1';
  const KEY_SESSION = 'scrumqcm.session.v1';
  const KEY_PREFS = 'scrumqcm.prefs.v1';
  const HIST_MAX = 50;
  const EXPORT_APP = 'qcm-scrum'; // marqueur des fichiers d'export
  const EXPORT_FORMAT = 1;
  const EXPORT_MAX = 500000; // taille maximale d'un import, en caractères
  const NB = '\u00a0'; // espace insécable

  const QUESTIONS = new Map();
  const SET_OF = new Map(); // jeu de questions, par identifiant de question
  for (const bank of BANKS) {
    bank.questions = bank.sets.flatMap(set => (window.SP_BANKS || {})[set] || []);
    for (const q of bank.questions) QUESTIONS.set(q.id, q);
    for (const set of bank.sets) for (const q of (window.SP_BANKS || {})[set] || []) SET_OF.set(q.id, set);
  }

  const FRENCH = window.SP_FR || {};
  const WHY = window.SP_WHY || {};

  /* ---------- Utilitaires ---------- */
  const app = document.getElementById('app');
  const dlg = document.getElementById('dlg');
  const live = document.getElementById('live');

  const bankOf = id => BANKS.find(b => b.id === id);
  const copy = value => JSON.parse(JSON.stringify(value));
  const plural = (n, one, many) => n + NB + (n > 1 ? many : one);

  // Texte français à afficher : l'espace avant : ; ? ! » et après « devient insécable, pour qu'aucun de ces
  // signes ne se retrouve seul en début ou en fin de ligne. Seul l'affichage change, jamais les données.
  const typo = text => (typeof text === 'string' ? text.replace(/ (?=[:;?!»])/g, NB).replace(/« /g, '«' + NB) : text);

  // Crée un élément. Les clés "on…" sont des écouteurs, "key" sert à retrouver le focus après un rendu.
  function el(tag, props, ...children) {
    const node = document.createElement(tag);
    for (const [name, value] of Object.entries(props || {})) {
      if (value === undefined || value === null || value === false) continue;
      if (name.startsWith('on')) node.addEventListener(name.slice(2), value);
      else if (name === 'key') node.dataset.key = value;
      else if (name === 'width') node.style.width = value;
      else if (name === 'checked') node.checked = value;
      else node.setAttribute(name, value === true ? '' : value);
    }
    for (const child of children.flat()) {
      if (child !== undefined && child !== null && child !== false) node.append(child);
    }
    return node;
  }

  function button(label, key, onclick, cls, disabled) {
    return el('button', { type: 'button', class: 'btn' + (cls ? ' ' + cls : ''), key, onclick, disabled }, label);
  }

  function shuffle(list) {
    const out = list.slice();
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  }

  const reached = (ok, n) => n > 0 && ok * 100 >= PASS * n;

  function percent(ok, n) {
    const value = n ? (ok / n) * 100 : 0;
    return new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 1 }).format(value) + NB + '%';
  }

  function clock(ms) {
    const s = Math.max(0, Math.ceil(ms / 1000));
    return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
  }

  function duration(seconds) {
    if (seconds < 60) return seconds + NB + 's';
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    if (h) return h + NB + 'h ' + m + NB + 'min';
    return m + NB + 'min' + (s ? ' ' + s + NB + 's' : '');
  }

  const longDate = t => new Date(t).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });

  const store = {
    get(key) {
      try { return JSON.parse(localStorage.getItem(key)); } catch { return null; }
    },
    set(key, value) {
      try { localStorage.setItem(key, JSON.stringify(value)); return true; } catch { return false; }
    },
    remove(key) {
      try { localStorage.removeItem(key); } catch { /* stockage indisponible */ }
    }
  };

  /* ---------- Traduction française ---------- */
  // Réglage retenu séparément pour l'examen blanc, où l'examen réel n'a pas de traduction.
  const prefs = { v: 1, tr: { learn: true, exam: false } };
  const savedTr = store.get(KEY_PREFS)?.tr;
  for (const kind of ['learn', 'exam']) if (typeof savedTr?.[kind] === 'boolean') prefs.tr[kind] = savedTr[kind];

  const prefKind = mode => (mode === 'exam' ? 'exam' : 'learn');
  const hasFrench = ids => ids.some(id => FRENCH[id]?.q);
  const showsFrench = mode => prefs.tr[prefKind(mode)];

  function flipFrench(mode) {
    const kind = prefKind(mode);
    prefs.tr[kind] = !prefs.tr[kind];
    store.set(KEY_PREFS, prefs);
    render();
  }

  // Bouton de la traduction, absent si aucune des questions n'est traduite.
  function frenchToggle(mode, ids) {
    return hasFrench(ids) && toggle('french', showsFrench(mode), () => flipFrench(mode), 'Traduction française');
  }

  function frenchText(tag, cls, text) {
    return typeof text === 'string' && text && el(tag, { class: cls, lang: 'fr' }, typo(text));
  }

  /* ---------- Progression ---------- */
  const emptyProgress = () => ({ v: 1, r: 0, q: {}, hist: [] });
  const isNum = value => typeof value === 'number' && Number.isFinite(value);

  // Remet au bon format une progression lue (navigateur ou compte) et retire ce qui précède la remise à zéro.
  function cleanProgress(raw) {
    const out = emptyProgress();
    if (!raw || typeof raw !== 'object') return out;
    if (isNum(raw.r)) out.r = raw.r;
    for (const [id, e] of Object.entries(raw.q || {})) {
      if (e && isNum(e.t) && e.t > out.r) out.q[id] = { s: Number(e.s) || 1, c: Number(e.c) || 0, l: e.l ? 1 : 0, t: e.t };
    }
    for (const h of Array.isArray(raw.hist) ? raw.hist : []) {
      if (h && isNum(h.t) && h.t > out.r && isNum(h.n) && isNum(h.ok)) {
        out.hist.push({ b: String(h.b), m: String(h.m), n: h.n, ok: h.ok, t: h.t, d: Number(h.d) || 0 });
      }
    }
    out.hist.sort((a, b) => a.t - b.t);
    out.hist = out.hist.slice(-HIST_MAX);
    return out;
  }

  // Fusion : la réponse la plus récente gagne pour chaque question, les historiques s'additionnent.
  function mergeProgress(a, b) {
    const q = { ...a.q };
    for (const [id, e] of Object.entries(b.q)) if (!q[id] || e.t > q[id].t) q[id] = e;
    const hist = new Map([...b.hist, ...a.hist].map(h => [h.t, h]));
    return cleanProgress({ r: Math.max(a.r, b.r), q, hist: [...hist.values()] });
  }

  // Forme texte indépendante de l'ordre des clés, pour comparer deux progressions.
  function fingerprint(p) {
    const q = Object.keys(p.q).sort().map(id => [id, p.q[id].s, p.q[id].c, p.q[id].l, p.q[id].t]);
    return JSON.stringify([p.r, q, p.hist.map(h => [h.b, h.m, h.n, h.ok, h.t, h.d])]);
  }

  let progress = cleanProgress(store.get(KEY_PROGRESS));
  let storageOk = store.set(KEY_PROGRESS, progress);

  function saveProgress() {
    // Un autre onglet a pu enregistrer entre-temps : on fusionne avant d'écrire.
    progress = mergeProgress(progress, cleanProgress(store.get(KEY_PROGRESS)));
    storageOk = store.set(KEY_PROGRESS, progress);
    syncLater(2000);
  }

  function recordAnswer(id, ok) {
    const e = progress.q[id] || { s: 0, c: 0 };
    progress.q[id] = { s: e.s + 1, c: e.c + (ok ? 1 : 0), l: ok ? 1 : 0, t: Date.now() };
  }

  function bankStats(bank) {
    let good = 0, bad = 0;
    for (const q of bank.questions) {
      const e = progress.q[q.id];
      if (e) e.l ? good++ : bad++;
    }
    return { good, bad, unseen: bank.questions.length - good - bad };
  }

  /* ---------- Synchronisation avec le compte Claude (facultative) ---------- */
  const sync = { ref: null, ok: false, busy: false, again: false, timer: 0, fails: 0 };
  let imported = null; // dernier import, tant que le compte ne l'a pas reçu
  let stale = false; // l'accueil est à redessiner dès que le dialogue se ferme

  function withLimit(promise, ms) {
    let timer;
    const limit = new Promise((_, reject) => { timer = setTimeout(() => reject(new Error('timeout')), ms); });
    return Promise.race([promise, limit]).finally(() => clearTimeout(timer));
  }

  async function connect() {
    if (!window.claude?.use) return;
    try {
      const [db, user] = await Promise.all([window.claude.use('db'), window.claude.use('user')]);
      if (!db || !user) return;
      const id = await user.id();
      if (!id) return;
      sync.ref = db.doc('data/users/' + id + '/progress');
      syncNow();
    } catch { /* on reste sur l'enregistrement local */ }
  }

  function syncLater(ms) {
    if (!sync.ref) return;
    clearTimeout(sync.timer);
    sync.timer = setTimeout(syncNow, ms);
  }

  // Lit la version du compte, fusionne, puis écrit seulement si le résultat diffère. Un seul passage à la fois.
  async function syncNow() {
    clearTimeout(sync.timer);
    sync.timer = 0;
    if (!sync.ref) return;
    if (sync.busy) { sync.again = true; return; }
    sync.busy = true;
    sync.again = false;
    const wasOk = sync.ok;
    const before = fingerprint(progress);
    try {
      const snap = await withLimit(sync.ref.get(), 10000);
      if (snap.metadata?.fromCache) throw new Error('cache');
      const theirs = cleanProgress(snap.exists ? copy(snap.data()) : null);
      const newerReset = theirs.r > progress.r;
      progress = mergeProgress(progress, theirs);
      if (imported && newerReset) progress = addImport(progress, imported); // remise à zéro faite ailleurs, avant l'import
      const sending = imported;
      storageOk = store.set(KEY_PROGRESS, progress);
      if (fingerprint(progress) !== fingerprint(theirs)) await sync.ref.set(copy(progress));
      if (imported === sending) imported = null;
      sync.ok = true;
      sync.fails = 0;
    } catch {
      sync.ok = false;
      sync.fails++;
      if (sync.fails <= 5) syncLater(Math.min(60000, 5000 * 2 ** (sync.fails - 1)));
    }
    sync.busy = false;
    if (sync.again) syncLater(2000);
    if (state.view === 'home' && (wasOk !== sync.ok || before !== fingerprint(progress))) {
      if (dlg.open) stale = true;
      else render();
    }
  }

  /* ---------- Export et import ---------- */
  // Capacité de téléchargement de la page hébergée. Reste à null hors de Claude.
  let downloads = null;

  function connectDownloads() {
    if (window.claude?.use) downloads = window.claude.use('downloads').catch(() => null);
  }

  function exportText() {
    return JSON.stringify({ app: EXPORT_APP, format: EXPORT_FORMAT, date: new Date().toISOString(), progress }, null, 1);
  }

  function exportName() {
    const d = new Date();
    const two = n => String(n).padStart(2, '0');
    return 'progression-qcm-scrum-' + d.getFullYear() + '-' + two(d.getMonth() + 1) + '-' + two(d.getDate()) + '.json';
  }

  async function exportProgress() {
    if (!Object.keys(progress.q).length && !progress.hist.length) {
      return openDialog('Rien à exporter', 'Tu n\'as pas encore de réponse enregistrée. Réponds à quelques questions, puis reviens exporter.', [['Fermer', 'primary', null]]);
    }
    const text = exportText();
    const name = exportName();
    if (!window.claude?.use) {
      try {
        saveBlob(name, text);
        return showSent(name, text);
      } catch {
        return showText(text, 'Le téléchargement n\'a pas fonctionné.');
      }
    }
    // Page hébergée : seul l'outil de téléchargement de Claude peut créer un fichier.
    try {
      const tool = await withLimit(downloads, 3000);
      if (!tool) throw new Error('unavailable');
      await tool.save({ filename: name, data: text });
      showSent(name, text);
    } catch (e) {
      showText(text, e?.code === 'declined' ? 'Tu as refusé le téléchargement, aucun fichier n\'a été créé.' : 'Le téléchargement n\'est pas possible ici.');
    }
  }

  function saveBlob(name, text) {
    const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
    const link = el('a', { href: url, download: name });
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
  }

  // Le navigateur ne dit pas si le fichier est bien arrivé : on invite à vérifier.
  function showSent(name, text) {
    openDialog('Export lancé', 'Le téléchargement de « ' + name + ' » est lancé. Vérifie que le fichier est bien dans tes téléchargements.', [
      ['Fermer', 'primary', null],
      ['Copier le texte à la place', '', () => showText(text, '')]
    ]);
  }

  function showText(text, reason) {
    const area = el('textarea', { id: 'export-text', readonly: true, rows: '8', 'aria-label': 'Texte de l\'export', spellcheck: 'false' });
    area.value = text;
    area.setSelectionRange(0, 0);
    const status = el('p', { role: 'status' });
    openDialog('Copie ta progression', [
      el('p', null, (reason ? reason + ' ' : '') + 'Copie ce texte et garde-le dans un fichier ou une note. Tu pourras le coller dans « Importer une progression ».'),
      area, status
    ], [
      ['Copier', 'primary', async () => {
        try {
          await navigator.clipboard.writeText(text);
          status.textContent = 'Texte copié.';
        } catch {
          area.focus();
          area.select();
          status.textContent = 'La copie automatique est bloquée. Le texte est sélectionné, copie-le avec ton clavier ou le menu.';
        }
      }, true],
      ['Fermer', '', null]
    ]);
  }

  // Lit un export. Renvoie { data, ignored } ou { error } : rien n'est modifié ici.
  function parseExport(text) {
    const damaged = { error: 'Cet export est abîmé, certaines données ne sont pas valides. Rien n\'a été importé.' };
    if (!text.trim()) return { error: 'Il n\'y a rien à importer. Choisis un fichier ou colle le texte de l\'export.' };
    if (text.length > EXPORT_MAX) return { error: 'Ce contenu est trop gros pour être un export de cette application.' };
    let raw;
    try { raw = JSON.parse(text.replace(/^\uFEFF/, '')); } catch {
      return { error: 'Ce contenu est illisible. Ce n\'est pas un export de cette application, ou il est incomplet.' };
    }
    const isObj = value => !!value && typeof value === 'object' && !Array.isArray(value);
    if (!isObj(raw) || raw.app !== EXPORT_APP) return { error: 'Ce contenu n\'est pas un export de cette application.' };
    if (raw.format !== EXPORT_FORMAT) return { error: 'Cet export vient d\'une autre version de l\'application, elle ne sait pas le lire.' };

    const latest = Date.now() + 86400000; // un jour de marge pour les horloges mal réglées
    const whole = (value, min, max) => Number.isInteger(value) && value >= min && value <= max;
    const p = raw.progress;
    if (!isObj(p) || p.v !== 1 || !whole(p.r, 0, latest) || !isObj(p.q) || !Array.isArray(p.hist) || p.hist.length > HIST_MAX) return damaged;
    const data = emptyProgress();
    let ignored = 0;
    for (const [id, e] of Object.entries(p.q)) {
      if (!QUESTIONS.has(id)) { ignored++; continue; }
      if (!isObj(e) || !whole(e.s, 1, 1e6) || !whole(e.c, 0, e.s) || !whole(e.l, 0, 1) || !whole(e.t, 1, latest)) return damaged;
      data.q[id] = { s: e.s, c: e.c, l: e.l, t: e.t };
    }
    for (const h of p.hist) {
      if (!isObj(h) || typeof h.b !== 'string' || typeof h.m !== 'string' || !whole(h.n, 1, 1e4) || !whole(h.ok, 0, h.n) || !whole(h.t, 1, latest) || !whole(h.d, 0, 1e8)) return damaged;
      if (bankOf(h.b) && Object.hasOwn(MODES, h.m)) data.hist.push({ b: h.b, m: h.m, n: h.n, ok: h.ok, t: h.t, d: h.d });
    }
    return { data, ignored };
  }

  // Ajoute un import à une progression, avec les règles de la synchronisation. Deux précautions :
  // - la remise à zéro notée dans le fichier n'est pas reprise, elle effacerait des réponses d'ici ;
  // - les réponses antérieures à la dernière remise à zéro d'ici sont replacées juste après elle, dans
  //   le même ordre. Sinon la fusion, ici ou sur un autre appareil, les effacerait à nouveau.
  function addImport(base, data) {
    const old = [...new Set([...Object.values(data.q), ...data.hist].map(e => e.t).filter(t => t <= base.r))].sort((a, b) => a - b);
    const place = e => (e.t <= base.r ? { ...e, t: base.r + 1 + old.indexOf(e.t) } : e);
    const same = (a, b, keys) => a && keys.every(k => a[k] === b[k]) && a.t <= base.r + 1000;
    const out = emptyProgress();
    for (const [id, e] of Object.entries(data.q)) {
      // Déjà replacée par un import précédent : ne pas la compter deux fois.
      if (e.t > base.r || !same(base.q[id], e, ['s', 'c', 'l'])) out.q[id] = place(e);
    }
    out.hist = data.hist.filter(h => h.t > base.r || !base.hist.some(x => same(x, h, ['b', 'm', 'n', 'ok', 'd']))).map(place);
    return mergeProgress(base, out);
  }

  function importText(text) {
    const { data, ignored, error } = parseExport(text);
    if (error) return error;
    progress = mergeProgress(progress, cleanProgress(store.get(KEY_PROGRESS)));
    const before = progress;
    const moved = data.hist.some(h => h.t <= before.r);
    progress = addImport(before, data);
    imported = data;
    saveProgress();
    let added = 0, updated = 0;
    for (const [id, e] of Object.entries(progress.q)) {
      if (!before.q[id]) added++;
      else if (before.q[id].t !== e.t) updated++;
    }
    const known = new Set(before.hist.map(h => h.t));
    const sessions = progress.hist.filter(h => !known.has(h.t)).length;
    const parts = [];
    if (added) parts.push(plural(added, 'question ajoutée', 'questions ajoutées'));
    if (updated) parts.push(plural(updated, 'question mise à jour', 'questions mises à jour'));
    if (sessions) parts.push(plural(sessions, 'session ajoutée', 'sessions ajoutées') + ' à l\'historique');
    let message = parts.length ? parts.join(', ') + '.' : 'Rien de nouveau, ta progression contenait déjà tout.';
    if (sessions && moved) message += ' Les sessions d\'avant ta remise à zéro portent maintenant la date de cette remise à zéro.';
    if (ignored) message += ' ' + plural(ignored, 'question inconnue ignorée', 'questions inconnues ignorées') + '.';
    if (!storageOk && !sync.ok) message += ' Attention, ce navigateur bloque l\'enregistrement.';
    render();
    openDialog('Import terminé', message, [['Fermer', 'primary', null]]);
    return '';
  }

  function askImport() {
    const area = el('textarea', { id: 'import-text', rows: '6', spellcheck: 'false' });
    const error = el('p', { class: 'dlg-error', role: 'alert' });
    const file = el('input', {
      type: 'file', id: 'import-file', accept: '.json,application/json',
      onchange: async () => {
        const chosen = file.files[0];
        if (!chosen) return;
        error.textContent = '';
        area.value = '';
        try {
          if (!chosen.size) error.textContent = 'Ce fichier est vide.';
          else if (chosen.size > EXPORT_MAX) error.textContent = 'Ce fichier est trop gros pour être un export de cette application.';
          else area.value = await chosen.text();
        } catch {
          error.textContent = 'Ce fichier n\'a pas pu être lu.';
        }
      }
    });
    openDialog('Importer une progression', [
      el('p', null, 'L\'import complète ta progression actuelle, il n\'efface rien. Pour chaque question, la réponse la plus récente est gardée.'),
      el('label', { for: 'import-file' }, 'Fichier d\'export'), file,
      el('label', { for: 'import-text' }, 'Ou texte de l\'export'), area,
      error
    ], [
      ['Importer', 'primary', () => { error.textContent = importText(area.value); }, true],
      ['Annuler', '', null]
    ]);
  }

  /* ---------- État et sessions ---------- */
  // État en JSON simple : il est repris tel quel quand la page est republiée.
  const state = { view: 'home', setup: null, session: null, result: null };
  let activeSince = Date.now(); // début de la période active, pour mesurer le temps d'apprentissage

  function loadSession() {
    return validSession(store.get(KEY_SESSION));
  }

  function validSession(s) {
    if (!s || !bankOf(s.bank) || !MODES[s.mode] || !Array.isArray(s.items) || !s.items.length) return null;
    const ok = s.items.every(it => {
      const q = QUESTIONS.get(it?.id);
      return q && Array.isArray(it.sel) && Array.isArray(it.ord) && it.ord.length === q.o.length && it.ord.every(i => i in q.o);
    });
    return ok && s.i >= 0 && s.i < s.items.length ? s : null;
  }

  function saveSession() {
    const s = state.session;
    if (!s) return;
    const now = Date.now();
    s.ms += now - activeSince;
    activeSince = now;
    store.set(KEY_SESSION, s);
  }

  function dropSession() {
    state.session = null;
    store.remove(KEY_SESSION);
  }

  function makeSession(bankId, mode, questions, minutes) {
    const now = Date.now();
    return {
      v: 1, bank: bankId, mode, i: 0, start: now, ms: 0,
      end: minutes ? now + minutes * 60000 : 0,
      items: questions.map(q => {
        const order = q.o.map((_, i) => i);
        return { id: q.id, ord: q.tf ? order : shuffle(order), sel: [], done: false, ok: false, flag: false };
      })
    };
  }

  // Démarre une session, en demandant confirmation si une autre est en attente.
  function launch(build) {
    const start = () => {
      state.session = build();
      state.result = null;
      activeSince = Date.now();
      saveSession();
      go('quiz');
    };
    if (!loadSession()) return start();
    openDialog('Remplacer la session en cours ?', 'Tu as une session non terminée. Si tu en commences une nouvelle, elle sera abandonnée.', [
      ['Commencer la nouvelle', 'primary', start],
      ['Annuler', '', null]
    ]);
  }

  function pickLearnQuestions(setup) {
    const pool = shuffle(bankOf(setup.bank).questions.filter(q => setup.cats.includes(q.cat)));
    if (setup.prio) {
      const rank = q => { const e = progress.q[q.id]; return !e ? 0 : e.l ? 2 : 1; };
      pool.sort((a, b) => rank(a) - rank(b) || (rank(a) === 2 ? progress.q[a.id].t - progress.q[b.id].t : 0));
    }
    return setup.n ? pool.slice(0, setup.n) : pool;
  }

  function startReview(bankId, ids) {
    const questions = shuffle(ids).map(id => QUESTIONS.get(id));
    if (questions.length) launch(() => makeSession(bankId, 'review', questions));
  }

  function resume() {
    const s = loadSession();
    if (!s) return go('home');
    state.session = s;
    activeSince = Date.now();
    if (s.end && Date.now() >= s.end) return finish(true);
    go('quiz');
  }

  const isRight = (q, sel) => sel.length === q.a.length && q.a.every(i => sel.includes(i));
  // Pourquoi une mauvaise option ne convient pas, quand ce texte existe (les questions Vrai/Faux n'en ont pas).
  const whyText = (q, index) => (q.a.includes(index) ? null : WHY[q.id]?.[index]) || null;
  // À la correction, l'explication des mauvaises options cochées est déjà ouverte.
  const wrongPicks = (q, sel) => sel.filter(i => whyText(q, i));
  const current = () => state.session.items[state.session.i];
  const answeredCount = s => s.items.filter(it => (s.mode === 'exam' ? it.sel.length : it.done)).length;

  function toggleOption(index) {
    const it = current();
    if (it.done) return;
    const q = QUESTIONS.get(it.id);
    if (q.a.length === 1) it.sel = [index];
    else it.sel = it.sel.includes(index) ? it.sel.filter(i => i !== index) : [...it.sel, index];
    saveSession();
    render();
  }

  function validate() {
    const it = current();
    if (it.done || !it.sel.length) return;
    const q = QUESTIONS.get(it.id);
    it.done = true;
    it.ok = isRight(q, it.sel);
    it.open = wrongPicks(q, it.sel);
    recordAnswer(it.id, it.ok);
    saveProgress();
    saveSession();
    render();
    live.textContent = it.ok ? 'Bonne réponse' : 'Mauvaise réponse';
    app.querySelector('.q-actions')?.scrollIntoView({ block: 'nearest' });
    app.querySelector('.verdict')?.scrollIntoView({ block: 'nearest' });
  }

  // Affiche ou masque l'explication d'une mauvaise option, en session comme dans la correction finale.
  function toggleWhy(it, index) {
    const open = it.open || [];
    it.open = open.includes(index) ? open.filter(i => i !== index) : [...open, index];
    if (state.view === 'quiz') saveSession();
    render();
  }

  function moveTo(index) {
    const s = state.session;
    if (index < 0 || index >= s.items.length || index === s.i) return;
    s.i = index;
    saveSession();
    render('top');
  }

  // Termine la session et prépare le résultat. En apprentissage, seules les questions validées comptent.
  function finish(timeUp) {
    const s = state.session;
    const exam = s.mode === 'exam';
    saveSession();
    if (exam) {
      for (const it of s.items) {
        const q = QUESTIONS.get(it.id);
        it.ok = isRight(q, it.sel);
        it.open = wrongPicks(q, it.sel);
        if (it.sel.length) recordAnswer(it.id, it.ok);
      }
    }
    const items = exam ? s.items : s.items.filter(it => it.done);
    dropSession();
    if (!items.length) return go('home');
    const now = Date.now();
    const seconds = Math.round((exam ? Math.min(now, s.end) - s.start : s.ms) / 1000);
    const ok = items.filter(it => it.ok).length;
    progress.hist.push({ b: s.bank, m: s.mode, n: items.length, ok, t: now, d: seconds });
    saveProgress();
    state.result = { bank: s.bank, mode: s.mode, items, ok, d: seconds, timeUp: !!timeUp, onlyKo: ok < items.length };
    go('result');
  }

  function askFinish() {
    const s = state.session;
    if (s.mode !== 'exam') return finish();
    const left = s.items.length - answeredCount(s);
    const text = left
      ? (left > 1 ? left + ' questions sont sans réponse. Elles compteront comme fausses.' : 'Une question est sans réponse. Elle comptera comme fausse.')
      : 'Tu as répondu à toutes les questions.';
    openDialog('Terminer l\'examen ?', text, [
      ['Terminer l\'examen', 'primary', () => finish()],
      ['Continuer', '', null],
      ['Abandonner sans enregistrer', 'danger', () => { dropSession(); go('home'); }]
    ]);
  }

  /* ---------- Dialogue ---------- */
  // Chaque action : [libellé, classe, fonction, reste ouvert]. Le contenu est un texte ou une liste d'éléments.
  function openDialog(title, content, actions) {
    if (dlg.open) dlg.close();
    dlg.replaceChildren(
      el('h2', { id: 'dlg-title' }, typo(title)),
      ...(typeof content === 'string' ? [el('p', null, typo(content))] : content),
      el('div', { class: 'dlg-actions' }, actions.map(([label, cls, fn, stay]) =>
        button(label, null, () => { if (!stay) dlg.close(); if (fn) fn(); }, cls)))
    );
    dlg.showModal();
  }

  /* ---------- Rendu ---------- */
  function go(view) {
    state.view = view;
    render('top');
  }

  // Reconstruit la vue. Sans "top", le focus revient sur l'élément qui l'avait et la page ne bouge pas.
  function render(top) {
    const key = document.activeElement?.dataset?.key;
    const y = window.scrollY;
    const sheetY = app.querySelector('.sheet')?.scrollTop || 0;
    const open = top ? [] : [...app.querySelectorAll('details[open] > summary')].map(n => n.dataset.key);
    app.replaceChildren(...VIEWS[state.view]());
    for (const k of open) app.querySelector('[data-key="' + k + '"]')?.parentElement.setAttribute('open', '');
    live.textContent = '';
    if (top) {
      window.scrollTo(0, 0);
      app.querySelector('h1')?.focus({ preventScroll: true });
    } else {
      window.scrollTo(0, y);
      if (key) app.querySelector('[data-key="' + key + '"]')?.focus({ preventScroll: true });
    }
    keepCellVisible(sheetY);
    tick();
  }

  // La feuille de réponses défile seule quand elle dépasse l'écran : la case courante doit rester visible.
  function keepCellVisible(y) {
    const sheet = app.querySelector('.sheet');
    const cell = sheet?.querySelector('.cell.current');
    if (!cell) return;
    sheet.scrollTop = y;
    const box = sheet.getBoundingClientRect();
    const spot = cell.getBoundingClientRect();
    if (spot.bottom > box.bottom - 12) sheet.scrollTop += spot.bottom - box.bottom + 60;
    else if (spot.top < box.top + 12) sheet.scrollTop -= box.top - spot.top + 60;
  }

  const heading = (text, props) => el('h1', { tabindex: '-1', ...props }, text);

  /* Accueil */
  function viewHome() {
    const saved = loadSession();
    return [el('main', { class: 'page home' },
      el('header', { class: 'masthead' },
        el('div', { class: 'brand' }, el('span', { class: 'brand-mark', 'aria-hidden': 'true' }), 'QCM Scrum'),
        heading('Entraîne-toi pour tes certifications Scrum.org'),
        el('p', { class: 'lead' }, 'Les questions sont en anglais, comme à l\'examen. Chaque réponse est expliquée en français et indique sa source' + NB + ': un passage du Scrum Guide 2020 ou du Kanban Guide for Scrum Teams, une ressource de Scrum.org ou recommandée par Scrum.org, ou une notion générale d\'IA. Après la correction, un clic sur une mauvaise option affiche pourquoi elle ne convient pas.')
      ),
      saved && resumeBanner(saved),
      el('div', { class: 'banks' }, BANKS.map(bankCard)),
      el('footer', { class: 'foot' },
        el('p', null, typo(saveNotice())),
        el('p', null, 'L\'export crée un petit fichier à garder hors de Claude, ou à importer dans un autre navigateur ou sur un autre appareil.'),
        el('div', { class: 'row' },
          button('Exporter ma progression', 'export', exportProgress),
          button('Importer une progression', 'import', askImport)),
        el('p', null, 'Les citations proviennent du ', el('a', { href: 'https://scrumguides.org', key: 'guide' }, 'Scrum Guide 2020'),
          ' de Ken Schwaber et Jeff Sutherland, sous licence CC BY-SA 4.0.'),
        el('p', null, 'Pour le PSK I, elles proviennent du ', el('a', { href: 'https://www.scrum.org/resources/kanban-guide-scrum-teams', key: 'kanban-guide' }, 'Kanban Guide for Scrum Teams'),
          ', © 2021 Scrum.org, Daniel Vacanti et Yuval Yeret, sous licence CC BY-SA 4.0.'),
        el('p', null, 'Le PSF Skills renvoie aussi à la série ', el('a', { href: 'https://www.scrum.org/learning-series/facilitation', key: 'facilitation' }, 'Facilitation de Scrum.org'),
          ', sans la citer.'),
        el('p', null, 'Le PSM-AI et le PSPO-AI renvoient à la série ', el('a', { href: 'https://www.scrum.org/learning-series/scrum-and-artificial-intelligence', key: 'ai-series' }, 'Scrum and Artificial Intelligence de Scrum.org'),
          ' et aux documents que Scrum.org recommande pour la préparation, sans les citer.'),
        el('p', null, 'Cette application n\'est pas affiliée à Scrum.org.'),
        button('Remettre ma progression à zéro', 'reset', askReset, 'quiet')
      )
    )];
  }

  function saveNotice() {
    if (sync.ok) return 'Ta progression est enregistrée dans ton compte Claude et te suit sur tous tes appareils. Un export t\'en donne une copie en dehors de Claude.';
    if (storageOk) return 'Ta progression est enregistrée dans ce navigateur. Elle disparaît si tu effaces ses données, l\'export est le moyen d\'en garder une copie.';
    return 'Ce navigateur bloque l\'enregistrement : ta progression sera perdue à la fermeture de la page. L\'export est le moyen d\'en garder une copie.';
  }

  function resumeBanner(s) {
    const n = answeredCount(s);
    const expired = s.end > 0 && Date.now() >= s.end;
    return el('section', { class: 'resume', 'aria-label': 'Session non terminée' },
      el('p', null,
        el('b', null, 'Session non terminée' + NB + ': ' + bankOf(s.bank).code + ', ' + MODES[s.mode].toLowerCase() + '. '),
        plural(n, 'réponse', 'réponses') + ' sur ' + plural(s.items.length, 'question', 'questions') + '.',
        expired && ' Le temps est écoulé, reprendre affiche le résultat.'),
      el('div', { class: 'actions' },
        button('Reprendre', 'resume', resume, 'primary'),
        button('Abandonner', 'drop', () => { dropSession(); render('top'); })
      )
    );
  }

  function bankCard(bank) {
    const total = bank.questions.length;
    const { good, bad, unseen } = bankStats(bank);
    const last = progress.hist.filter(h => h.b === bank.id && h.m === 'exam').pop();
    const legend = (cls, n, text) => el('li', { class: cls }, el('i', { 'aria-hidden': 'true' }), el('b', null, String(n)), text);
    return el('section', { class: 'bank', 'aria-label': bank.code },
      el('div', { class: 'bank-head' }, el('h2', { class: 'bank-code' }, bank.code), el('p', { class: 'bank-name' }, bank.name)),
      el('p', { class: 'bank-meta' }, plural(total, 'question', 'questions') + '. Examen réel' + NB + ': ' + bank.exam.n + NB + 'questions, ' + bank.exam.min + NB + 'min, ' + bank.exam.pass + NB + '% requis.'),
      el('div', { class: 'meter', 'aria-hidden': 'true' },
        el('span', { class: 'good', width: (good / total) * 100 + '%' }),
        el('span', { class: 'bad', width: (bad / total) * 100 + '%' })),
      el('ul', { class: 'legend' },
        legend('good', good, 'justes'), legend('bad', bad, 'à revoir'), legend('', unseen, 'jamais vues')),
      el('p', { class: 'bank-last' }, last
        ? 'Dernier examen blanc' + NB + ': ' + percent(last.ok, last.n) + ' (' + last.ok + ' / ' + last.n + '), le ' + longDate(last.t) + '.'
        : 'Aucun examen blanc pour l\'instant.'),
      bank.note && el('p', { class: 'bank-note' }, typo(bank.note)),
      el('div', { class: 'bank-actions' },
        button('Apprentissage', 'learn-' + bank.id, () => openSetup(bank.id, 'learn'), 'primary'),
        button('Examen blanc', 'exam-' + bank.id, () => openSetup(bank.id, 'exam')),
        button('Revoir mes erreurs (' + bad + ')', 'review-' + bank.id,
          () => startReview(bank.id, bank.questions.filter(q => progress.q[q.id]?.l === 0).map(q => q.id)), '', bad === 0))
    );
  }

  function askReset() {
    openDialog('Remettre ta progression à zéro ?', 'Tes réponses, tes scores d\'examen blanc et ta session en cours seront effacés. Tu ne pourras pas les récupérer.', [
      ['Tout effacer', 'danger', () => {
        progress = { ...emptyProgress(), r: Date.now() };
        imported = null;
        dropSession();
        saveProgress();
        render('top');
      }],
      ['Annuler', '', null]
    ]);
  }

  /* Préparation d'une session */
  function bankCats(bank) {
    return Object.keys(CATS).filter(cat => bank.questions.some(q => q.cat === cat));
  }

  function openSetup(bankId, mode) {
    state.setup = { bank: bankId, mode, cats: bankCats(bankOf(bankId)), n: 20, prio: true, len: bankOf(bankId).exam.n };
    go('setup');
  }

  function toggle(id, pressed, onclick, ...label) {
    return el('button', { type: 'button', class: 'toggle', id, key: id, 'aria-pressed': String(pressed), onclick }, label);
  }

  function field(id, label, control, help) {
    return el('div', { class: 'field', role: 'group', 'aria-labelledby': id },
      el('span', { class: 'field-label', id }, label), control, help && el('p', { class: 'field-help' }, help));
  }

  function viewSetup() {
    const setup = state.setup;
    const bank = bankOf(setup.bank);
    const change = patch => () => { Object.assign(setup, patch); render(); };
    return [el('main', { class: 'page setup' },
      heading(bank.code + NB + ': ' + MODES[setup.mode].toLowerCase()),
      bank.note && el('p', { class: 'field-help' }, typo(bank.note)),
      ...(setup.mode === 'exam' ? examFields(setup, bank, change) : learnFields(setup, bank, change)),
      frenchField(setup, bank),
      el('div', { class: 'row' },
        button('Commencer', 'main', () => launch(() => setup.mode === 'exam'
          ? makeSession(bank.id, 'exam', shuffle(bank.questions).slice(0, setup.len), examMinutes(bank, setup.len))
          : makeSession(bank.id, 'learn', pickLearnQuestions(setup))), 'primary'),
        button('Retour', 'back', () => go('home')))
    )];
  }

  function frenchField(setup, bank) {
    const control = frenchToggle(setup.mode, bank.questions.map(q => q.id));
    return control && field('lbl-french', 'Aide à la lecture', el('div', { class: 'toggles' }, control),
      setup.mode === 'exam'
        ? 'L\'examen réel est uniquement en anglais. Tu peux quand même afficher la traduction ici pour t\'entraîner.'
        : 'Affiche la traduction sous le texte anglais. Tu peux changer ce choix pendant la session.');
  }

  function learnFields(setup, bank, change) {
    const count = cat => bank.questions.filter(q => q.cat === cat).length;
    const available = setup.cats.reduce((sum, cat) => sum + count(cat), 0);
    const flip = cat => () => {
      const cats = setup.cats.includes(cat) ? setup.cats.filter(c => c !== cat) : [...setup.cats, cat];
      if (cats.length) setup.cats = cats;
      render();
    };
    return [
      field('lbl-cats', 'Catégories',
        el('div', { class: 'toggles' }, bankCats(bank).map(cat =>
          toggle('cat-' + cat, setup.cats.includes(cat), flip(cat), CATS[cat], el('span', { class: 'num' }, String(count(cat)))))),
        setup.cats.length === 1 ? 'Garde au moins une catégorie.' : null),
      field('lbl-size', 'Nombre de questions',
        el('div', { class: 'toggles' }, LEARN_SIZES.map(n =>
          toggle('size-' + (n || 'all'), setup.n === n, change({ n }), n ? String(n) : 'Toutes'))),
        setup.n > available
          ? 'Seulement ' + plural(available, 'question disponible', 'questions disponibles') + ' avec ces catégories.'
          : plural(available, 'question disponible', 'questions disponibles') + '.'),
      el('label', { class: 'check', for: 'prio' },
        el('input', { type: 'checkbox', id: 'prio', key: 'prio', checked: setup.prio, onchange: e => { setup.prio = e.target.checked; } }),
        'Commencer par les questions jamais vues ou ratées')
    ];
  }

  const examMinutes = (bank, n) => Math.round((n * bank.exam.min) / bank.exam.n);

  function examFields(setup, bank, change) {
    return [
      field('lbl-len', 'Longueur de l\'examen',
        el('div', { class: 'toggles' }, bank.exam.sizes.map(n =>
          toggle('len-' + n, setup.len === n, change({ len: n }), n + NB + 'questions, ' + examMinutes(bank, n) + NB + 'min'))),
        'L\'examen réel compte ' + bank.exam.n + NB + 'questions en ' + bank.exam.min + NB + 'minutes.'),
      el('p', null, 'Aucune correction avant la fin. Il faut ' + PASS + NB + '% de bonnes réponses pour réussir, et une question sans réponse compte comme fausse.')
    ];
  }

  /* Session */
  function viewQuiz() {
    const s = state.session;
    const exam = s.mode === 'exam';
    const total = s.items.length;
    return [
      el('header', { class: 'bar' },
        el('div', { class: 'bar-in' },
          el('div', { class: 'bar-title' }, bankOf(s.bank).code, el('small', null, MODES[s.mode])),
          el('span', { class: 'count' }, (s.i + 1) + ' / ' + total),
          exam && el('span', { class: 'timer', id: 'timer', role: 'timer', 'aria-label': 'Temps restant' }),
          button('Terminer', 'end', askFinish)),
        el('div', { class: 'track', 'aria-hidden': 'true' }, el('span', { width: (answeredCount(s) / total) * 100 + '%' }))),
      el('main', { class: 'page quiz' }, questionBlock(s, exam), answerSheet(s, exam))
    ];
  }

  function hintFor(q) {
    if (q.tf) return 'Vrai ou faux';
    return q.a.length > 1 ? 'Choisis ' + q.a.length + ' réponses' : 'Une seule réponse';
  }

  function questionBlock(s, exam) {
    const it = current();
    const q = QUESTIONS.get(it.id);
    const multi = q.a.length > 1;
    const french = showsFrench(s.mode);
    const options = it.ord.map((index, pos) => (it.done
      ? correctedOption(q, it, index, pos, french, true)
      : el('button', {
        type: 'button', class: 'opt' + (multi ? ' multi' : ''), key: 'opt-' + index,
        role: multi ? 'checkbox' : 'radio', 'aria-checked': String(it.sel.includes(index)),
        onclick: () => toggleOption(index)
      }, optionContent(q, index, pos, null, french))));
    return el('section', { class: 'question' },
      el('div', { class: 'q-meta' }, el('span', { class: 'tag' }, CATS[q.cat]), el('span', { class: 'hint' }, hintFor(q)),
        frenchToggle(s.mode, s.items.map(item => item.id))),
      el('div', { class: 'q-head' },
        heading(q.q, { class: 'q-text' + (q.q.length > 170 ? ' long' : ''), lang: 'en', id: 'q-text' }),
        french && frenchText('p', 'q-fr', FRENCH[q.id]?.q)),
      el('div', { class: 'options', role: multi || it.done ? 'group' : 'radiogroup', 'aria-labelledby': 'q-text' }, options),
      it.done && el('div', { class: 'verdict' + (it.ok ? '' : ' ko') },
        el('h3', null, it.ok ? 'Bonne réponse' : 'Mauvaise réponse'), explanation(q)),
      el('div', { class: 'q-actions' }, exam ? examActions(s, it) : mainButton())
    );
  }

  // Repère d'une option une fois la question corrigée.
  function optionMark(q, it, index) {
    const checked = it.sel.includes(index);
    if (q.a.includes(index)) {
      return { cls: 'right', note: 'Bonne réponse' + (q.a.length > 1 ? (checked ? ', cochée' : ', non cochée') : '') };
    }
    return checked ? { cls: 'wrong', note: 'Ta réponse' } : null;
  }

  function optionContent(q, index, pos, mark, french, hint) {
    return [
      el('span', { class: 'mk', 'aria-hidden': 'true' }, LETTERS[pos]),
      el('span', { class: 'tx' }, el('span', { lang: 'en' }, q.o[index]),
        french && frenchText('span', 'o-fr', FRENCH[q.id]?.o?.[index]), mark && el('span', { class: 'note' }, mark.note),
        hint && el('span', { class: 'why-hint' }, typo('Pourquoi pas cette réponse ?')))
    ];
  }

  // Option d'une question corrigée. Une mauvaise option qui a son explication est un bouton : il l'affiche ou la masque.
  // En session, les clés sont celles des options avant correction, pour que le focus reste en place.
  function correctedOption(q, it, index, pos, french, quiz) {
    const mark = optionMark(q, it, index);
    const cls = 'opt' + (q.a.length > 1 ? ' multi' : '') + (mark ? ' ' + mark.cls : '');
    const why = whyText(q, index);
    if (!why) return el('div', { class: cls, key: quiz && 'opt-' + index, tabindex: quiz && '-1' }, optionContent(q, index, pos, mark, french));
    const open = !!it.open?.includes(index);
    const id = 'why-' + q.id + '-' + index;
    return el('div', { class: 'opt-box' + (open ? ' open' : '') },
      el('button', {
        type: 'button', class: cls, key: quiz ? 'opt-' + index : 'opt-' + q.id + '-' + index,
        'aria-expanded': String(open), 'aria-controls': open && id, onclick: () => toggleWhy(it, index)
      }, optionContent(q, index, pos, mark, french, true)),
      open && el('p', { class: 'why', id, lang: 'fr' }, typo(why)));
  }

  function explanation(q) {
    const outside = /Evidence-Based/.test(q.ref); // source autre que le Scrum Guide
    return el('div', { class: 'explain' },
      q.interp && el('span', { class: 'interp' }, outside ? 'Source hors Scrum Guide' : DEDUCED[SET_OF.get(q.id)] || 'Réponse déduite du guide'),
      el('p', null, typo(q.fr)),
      q.quote
        ? el('blockquote', null, el('span', { lang: 'en' }, q.quote), el('cite', null, sourceLabel(q, outside)))
        : el('p', { class: 'source' }, el('cite', null, sourceLabel(q, outside))));
  }

  function sourceLabel(q, outside) {
    if (outside) return q.ref;
    return (SOURCES[q.src] || GUIDES[SET_OF.get(q.id)] || SCRUM_GUIDE) + ' · ' + q.ref;
  }

  // Action principale du moment : elle sert au bouton et à la touche Entrée.
  function mainAction() {
    const s = state.session;
    const it = current();
    const last = s.i === s.items.length - 1;
    if (s.mode === 'exam') return last ? { label: 'Terminer l\'examen', run: askFinish } : { label: 'Suivante', run: () => moveTo(s.i + 1) };
    if (!it.done) return { label: 'Valider', run: validate, disabled: !it.sel.length };
    return last ? { label: 'Voir le résultat', run: () => finish() } : { label: 'Question suivante', run: () => moveTo(s.i + 1) };
  }

  function mainButton() {
    const action = mainAction();
    return button(action.label, 'main', action.run, 'primary', action.disabled);
  }

  function examActions(s, it) {
    const flag = button(it.flag ? 'Marquée pour y revenir' : 'Marquer pour y revenir', 'flag', () => {
      it.flag = !it.flag;
      saveSession();
      render();
    });
    flag.setAttribute('aria-pressed', String(it.flag));
    return [button('Précédente', 'prev', () => moveTo(s.i - 1), '', s.i === 0), mainButton(), flag];
  }

  function answerSheet(s, exam) {
    const frontier = s.items.findIndex(it => !it.done); // en apprentissage, on ne saute pas de question
    const cells = s.items.map((it, i) => {
      let cls = 'cell', label = 'Question ' + (i + 1);
      if (exam) {
        if (it.sel.length) { cls += ' answered'; label += ', répondue'; }
        if (it.flag) { cls += ' flag'; label += ', marquée'; }
      } else if (it.done) {
        cls += it.ok ? ' ok' : ' ko';
        label += it.ok ? ', juste' : ', fausse';
      }
      if (i === s.i) cls += ' current';
      return el('button', {
        type: 'button', class: cls, key: 'cell-' + i, 'aria-label': label, 'aria-current': i === s.i && 'true',
        disabled: !exam && !it.done && i !== frontier, onclick: () => moveTo(i)
      }, String(i + 1));
    });
    const legend = exam ? [['answered', 'Répondue'], ['flag', 'Marquée']] : [['ok', 'Juste'], ['ko', 'Fausse']];
    const kbd = text => el('kbd', null, text);
    return el('aside', { class: 'sheet', 'aria-labelledby': 'sheet-title' },
      el('h2', { id: 'sheet-title' }, 'Feuille de réponses'),
      el('div', { class: 'cells' }, cells),
      el('ul', { class: 'sheet-legend' }, legend.map(([cls, text]) => el('li', { class: cls }, el('i', { 'aria-hidden': 'true' }), text))),
      el('p', { class: 'keys' }, 'Clavier' + NB + ': ', kbd('A'), ' à ', kbd('F'), ' ou ', kbd('1'), ' à ', kbd('6'), ' pour cocher, ',
        kbd('Entrée'), exam ? ' pour continuer, ' : ' pour valider puis continuer.', exam && kbd('←'), exam && ' ', exam && kbd('→'), exam && ' pour changer de question.',
        hasFrench(s.items.map(it => it.id)) && [' ', kbd('T'), ' pour la traduction.'],
        !exam && s.items.some(it => WHY[it.id]) && ' Après la correction, un clic sur une mauvaise option, ou sa lettre, affiche pourquoi elle ne convient pas.'));
  }

  /* Résultat */
  function viewResult() {
    const r = state.result;
    const n = r.items.length;
    const exam = r.mode === 'exam';
    const passed = reached(r.ok, n);
    const wrong = r.items.filter(it => !it.ok);
    const shown = r.onlyKo ? wrong : r.items;
    const filter = (only, label) => toggle(only ? 'filter-ko' : 'filter-all', r.onlyKo === only, () => { r.onlyKo = only; render(); }, label);
    return [el('main', { class: 'page result' },
      heading(bankOf(r.bank).code + NB + ': ' + (exam ? 'résultat de l\'examen blanc' : 'résultat de la session')),
      el('section', { class: 'score', 'aria-label': 'Score' },
        el('div', { class: 'score-num' }, percent(r.ok, n)),
        el('div', { class: 'score-side' },
          exam
            ? el('span', { class: 'pill' + (passed ? '' : ' ko') }, passed ? 'Réussi' : 'Sous le seuil')
            : el('span', { class: 'pill neutral' }, MODES[r.mode]),
          el('div', { class: 'gauge' + (passed ? '' : ' ko'), 'aria-hidden': 'true' },
            el('span', { width: (r.ok / n) * 100 + '%' }), el('i', { class: 'mark' })),
          el('p', { class: 'score-facts' }, r.ok + ' / ' + n + ' correctes, en ' + duration(r.d) + '.' + (r.timeUp ? ' Le temps est écoulé, l\'examen s\'est terminé automatiquement.' : '')))),
      el('div', { class: 'row' },
        wrong.length > 0 && button('Refaire mes erreurs', 'redo', () => startReview(r.bank, wrong.map(it => it.id)), 'primary'),
        button('Nouvelle session', 'new', () => openSetup(r.bank, exam ? 'exam' : 'learn')),
        button('Accueil', 'home', () => go('home'))),
      el('h2', { class: 'section-title' }, 'Par catégorie'),
      el('div', { class: 'cats' }, categoryRows(r.items)),
      el('h2', { class: 'section-title' }, 'Correction'),
      el('div', { class: 'row' },
        wrong.length > 0 && el('div', { class: 'toggles', role: 'group', 'aria-label': 'Filtrer la correction' },
          filter(true, 'Erreurs seulement'), filter(false, 'Toutes')),
        frenchToggle(r.mode, r.items.map(it => it.id))),
      el('div', { class: 'review' }, shown.map(it => reviewItem(it, showsFrench(r.mode))))
    )];
  }

  function categoryRows(items) {
    return Object.keys(CATS).map(cat => {
      const own = items.filter(it => QUESTIONS.get(it.id).cat === cat);
      if (!own.length) return null;
      const ok = own.filter(it => it.ok).length;
      return el('div', { class: 'cat-row' },
        el('span', null, CATS[cat]),
        el('span', { class: 'num' }, ok + ' / ' + own.length),
        el('div', { class: 'cat-bar' + (reached(ok, own.length) ? '' : ' ko'), 'aria-hidden': 'true' }, el('span', { width: (ok / own.length) * 100 + '%' })));
    });
  }

  function reviewItem(it, french) {
    const q = QUESTIONS.get(it.id);
    return el('details', { class: 'review-item' + (it.ok ? '' : ' ko') },
      el('summary', { key: 'item-' + it.id },
        el('span', { class: 'state' }, it.ok ? 'Juste' : it.sel.length ? 'Faux' : 'Vide'),
        el('span', null, el('span', { lang: 'en' }, q.q), french && frenchText('span', 'o-fr', FRENCH[q.id]?.q))),
      el('div', { class: 'review-body' },
        !it.sel.length && el('p', null, 'Tu n\'as pas répondu à cette question.'),
        el('div', { class: 'options' }, it.ord.map((index, pos) => correctedOption(q, it, index, pos, french))),
        explanation(q)));
  }

  const VIEWS = { home: viewHome, setup: viewSetup, quiz: viewQuiz, result: viewResult };

  /* ---------- Compte à rebours ---------- */
  function tick() {
    const s = state.session;
    if (state.view !== 'quiz' || !s?.end) return;
    const left = s.end - Date.now();
    if (left <= 0) {
      if (dlg.open) dlg.close();
      finish(true);
      return;
    }
    const timer = document.getElementById('timer');
    if (timer) {
      timer.textContent = clock(left);
      timer.classList.toggle('low', left < 5 * 60000);
    }
  }

  /* ---------- Clavier ---------- */
  function onKey(e) {
    if (e.key === 'Enter' && e.repeat) { e.preventDefault(); return; } // touche maintenue : une seule action
    if (state.view !== 'quiz' || dlg.open || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
    const s = state.session;
    const it = current();
    const target = e.target instanceof Element ? e.target : document.body;

    if (e.key === 'Enter') {
      // Sur un bouton, Entrée garde son effet normal, sauf sur une option quand une réponse est déjà choisie.
      const onOption = target.closest('.opt');
      if (target.closest('button, a, input') && !(onOption && it.sel.length)) return;
      e.preventDefault();
      const action = mainAction();
      if (!action.disabled) action.run();
      return;
    }
    if (s.mode === 'exam' && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
      e.preventDefault();
      moveTo(s.i + (e.key === 'ArrowLeft' ? -1 : 1));
      return;
    }
    if (e.key.toLowerCase() === 't') {
      if (hasFrench(s.items.map(item => item.id))) flipFrench(s.mode);
      return;
    }
    // e.code : sur un clavier AZERTY, les chiffres du haut demandent Maj.
    const digit = /^(?:Digit|Numpad)([1-6])$/.exec(e.code);
    const pos = digit ? digit[1] - 1 : e.key.length === 1 ? LETTERS.indexOf(e.key.toUpperCase()) : -1;
    if (pos < 0 || pos >= it.ord.length) return;
    const index = it.ord[pos];
    if (it.done && !whyText(QUESTIONS.get(it.id), index)) return;
    e.preventDefault();
    if (it.done) toggleWhy(it, index);
    else toggleOption(index);
    app.querySelector('[data-key="opt-' + index + '"]')?.focus({ preventScroll: true });
  }

  /* ---------- Démarrage ---------- */
  function start(saved) {
    const d = saved || {};
    if (d.setup && bankOf(d.setup.bank)) state.setup = copy(d.setup);
    if (d.view === 'setup' && state.setup) state.view = 'setup';
    if (d.view === 'result' && d.result && bankOf(d.result.bank) && d.result.items.every(it => QUESTIONS.has(it.id))) {
      state.result = copy(d.result);
      state.view = 'result';
    }
    if (d.view === 'quiz' && d.session && validSession(copy(d.session))) {
      state.session = copy(d.session);
      state.view = 'quiz';
    }
    render();
    setInterval(tick, 500);
    document.addEventListener('keydown', onKey);
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) return tick();
      if (state.view === 'quiz') saveSession();
      if (sync.timer) syncNow();
    });
    dlg.addEventListener('close', () => {
      if (stale && state.view === 'home' && !dlg.open) render();
      if (!dlg.open) stale = false;
    });
    connectDownloads();
    connect();
  }

  window.claude?.hot?.snapshot?.(() => state);
  if (window.claude?.hot?.ready) window.claude.hot.ready(start);
  else start(window.claude?.hot?.data ?? {});
})();
