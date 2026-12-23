/* =========================================================
   Harry Potter — A saga completa · V3
   GSAP 3.13: ScrollTrigger, ScrollSmoother, SplitText
   Cada seção é uma tela. As seções com história (carta, trem,
   livros, objetos, segredos) ficam fixas enquanto a cena acontece.
   ========================================================= */

gsap.registerPlugin(ScrollTrigger, ScrollSmoother, SplitText);

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const mobile = matchMedia("(max-width: 820px)").matches;

/* gerador pseudoaleatório com semente: o céu é sempre o mesmo */
const rng = (seed) => () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

/* ---------- Elementos gerados ---------- */

function buildStars() {
  const r = rng(7);
  const layer = $(".stars");
  const frag = document.createDocumentFragment();
  for (let i = 0; i < 170; i++) {
    const s = document.createElement("i");
    const d = r() < 0.86 ? 1.4 : 2.8;
    s.className = "star";
    Object.assign(s.style, {
      left: `${r() * 100}%`, top: `${r() * 100}%`, width: `${d}px`, height: `${d}px`,
      opacity: (0.12 + r() * 0.55).toFixed(2),
      background: r() < 0.2 ? "#E6C895" : "#F3EBDC",
    });
    frag.append(s);
  }
  layer.append(frag);
}

/* as velas flutuam no Salão Principal, sobre as mesas */
function buildCandles() {
  const r = rng(5);
  const layer = $(".candles");
  for (let i = 0; i < (mobile ? 22 : 44); i++) {
    const c = document.createElement("i");
    const depth = 0.45 + r() * 0.75;
    c.className = "candle";
    Object.assign(c.style, {
      left: `${4 + r() * 92}%`, top: `${8 + r() * 80}%`,
      scale: depth.toFixed(2), opacity: (0.55 + depth * 0.4).toFixed(2),
      filter: depth < 0.7 ? "blur(1px)" : "none",
    });
    layer.append(c);
  }
}

buildStars();
buildCandles();

/* ---------- Rolagem suave ---------- */

let smoother = null;
if (!reduced) {
  smoother = ScrollSmoother.create({
    wrapper: "#smooth-wrapper",
    content: "#smooth-content",
    smooth: 1.3,
    effects: true,
    smoothTouch: 0.1,
  });
}

$$("[data-goto]").forEach((a) =>
  a.addEventListener("click", (e) => {
    e.preventDefault();
    const target = $(a.dataset.goto);
    if (smoother) smoother.scrollTo(target, true, "top top");
    else target.scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
  })
);

/* ---------- Animações (depois das fontes, para o SplitText medir certo) ---------- */

document.fonts.ready.then(() => {
  music();
  if (reduced) return;

  heroIntro();
  heroPortal();
  prologue();
  letterScene();
  trainScene();
  greatHall();
  houses();
  sevenYears();
  objectsStack();
  secrets();
  battle();
  closingMap();
  footprints();
  titles();
  navTone();
  navHide();

  ScrollTrigger.refresh();
});

/* ---------- SplitText: títulos que acendem como feitiço ---------- */

function spellTitle(el, st = {}) {
  if (!el) return;
  const ink = el.classList.contains("title--ink") || !!el.closest(".fim");
  const split = SplitText.create(el, { type: "words,chars", charsClass: "ch", wordsClass: "wd" });
  const glow = ink ? "0 0 16px rgba(199,119,46,.9)" : "0 0 24px rgba(255,226,160,.95)";
  gsap.timeline({ scrollTrigger: { trigger: st.trigger || el, start: st.start || "top 85%", containerAnimation: st.containerAnimation } })
    .from(split.chars, {
      yPercent: 70, opacity: 0, filter: "blur(10px)", rotate: () => gsap.utils.random(-10, 10),
      duration: 1.2, ease: "expo.out", stagger: 0.03,
    })
    .fromTo(split.chars, { textShadow: glow, color: ink ? "#C7772E" : "#FFF1D2" },
      { textShadow: "0 0 0px rgba(0,0,0,0)", color: "", duration: 1.6, ease: "power2.out", stagger: 0.03, clearProps: "textShadow,color" }, 0.1);
}

function titles() {
  $$(".split").forEach((el) => {
    if (el.closest(".casas")) return;
    spellTitle(el, { trigger: el.closest(".screen"), start: "top 60%" });
  });
  /* textos de apoio surgem logo depois do título */
  $$(".screen").forEach((sec) => {
    if (sec.matches(".prologo, .hero, .casas")) return;
    const items = $$(".label, .body", sec);
    if (!items.length) return;
    gsap.from(items, { opacity: 0, y: 24, duration: 1.2, ease: "power3.out", stagger: 0.1, scrollTrigger: { trigger: sec, start: "top 55%" } });
  });
}

/* ---------- 01 · Hero ---------- */

function heroIntro() {
  const title = SplitText.create(".hero__title", { type: "words,chars", charsClass: "hchar", wordsClass: "wd" });
  const line = $(".hero__arch-line");
  const len = line.getTotalLength();
  gsap.set(line, { strokeDasharray: len, strokeDashoffset: len });

  gsap.timeline({ defaults: { ease: "expo.out" } })
    .from(".hero__bg img", { scale: 1.18, duration: 2.6 }, 0)
    .to(line, { strokeDashoffset: 0, duration: 2.4, ease: "power2.inOut" }, 0.2)
    .from(title.chars, { yPercent: 90, opacity: 0, filter: "blur(12px) brightness(3)", duration: 1.6, stagger: { each: 0.07, from: "center" } }, 0.6)
    .from([".hero__sub", ".hero__copy .btn", ".hero__side"], { opacity: 0, y: 16, duration: 1.2, stagger: 0.12 }, 1.3)
    .from(".nav", { opacity: 0, y: -12, duration: 1.2 }, 1.5)
    .from(".som", { opacity: 0, y: 12, duration: 1 }, 1.8);

  /* um brilho percorre as letras de tempos em tempos */
  gsap.timeline({ repeat: -1, repeatDelay: 4, delay: 3 })
    .to(title.chars, { filter: "brightness(1.9) drop-shadow(0 0 12px rgba(255,226,160,.9))", duration: 0.35, stagger: 0.06, ease: "sine.out" })
    .to(title.chars, { filter: "brightness(1) drop-shadow(0 0 0px rgba(255,226,160,0))", duration: 0.7, stagger: 0.06, ease: "sine.in" }, 0.3);
}

/* o portal: seção fixa, o arco cresce até atravessarmos */
function heroPortal() {
  gsap.timeline({
    defaults: { ease: "none" },
    scrollTrigger: { trigger: ".hero", start: "top top", end: "+=120%", pin: true, scrub: 1, anticipatePin: 1 },
  })
    .to(".hero__copy", { y: -120, opacity: 0, duration: 0.35 }, 0)
    .to(".hero__side", { opacity: 0, duration: 0.2 }, 0)
    .to(".hero__arch", { scale: 3.6, duration: 1 }, 0.05)
    .to(".hero__bg", { scale: 1.15, duration: 1 }, 0)
    .to(".hero__bg img", { opacity: 0.25, duration: 0.3 }, 0.7);
}

/* ---------- 02 · Prólogo: o raio e as palavras que acendem ---------- */

function prologue() {
  const path = $(".bolt path");
  const len = path.getTotalLength();
  gsap.set(path, { strokeDasharray: len, strokeDashoffset: len });
  gsap.timeline({ scrollTrigger: { trigger: ".prologo", start: "top 55%" } })
    .to(path, { strokeDashoffset: 0, duration: 0.9, ease: "power3.in" })
    .to(".bolt", { filter: "drop-shadow(0 0 28px rgba(255,236,190,1)) brightness(2.4)", duration: 0.08, yoyo: true, repeat: 3 })
    .to(path, { fill: "rgba(230,200,149,.25)", duration: 0.6 })
    .from(".prologo .label", { opacity: 0, y: 12, duration: 0.8 }, "-=0.6");

  const words = SplitText.create(".prologo__text", { type: "words", wordsClass: "wd" }).words;
  gsap.set(words, { opacity: 0.12 });
  gsap.set(".prologo__hook", { opacity: 0, y: 16 });
  gsap.timeline({ scrollTrigger: { trigger: ".prologo", start: "top top", end: "+=90%", pin: true, scrub: 1 } })
    .to(words, { opacity: 1, color: "#F3E3C0", textShadow: "0 0 18px rgba(230,200,149,.5)", stagger: 0.1, duration: 0.4, ease: "none" })
    .to(".prologo__hook", { opacity: 1, y: 0, duration: 0.6 });
}

/* ---------- 03 · A carta: a coruja entrega, o selo quebra, a carta sai ---------- */

function letterScene() {
  const env = ".envelope";
  gsap.set(".owl", { xPercent: 140, yPercent: -80, rotate: 18, scale: 0.7 });
  gsap.set(env, { y: "-70vh", x: "8vw", rotate: -28, scale: 0.6, opacity: 0 });

  gsap.timeline({
    defaults: { ease: "power2.inOut" },
    scrollTrigger: { trigger: ".carta", start: "top top", end: "+=220%", pin: true, scrub: 1, anticipatePin: 1 },
  })
    .to(".owl", { xPercent: 0, yPercent: 0, rotate: -6, scale: 1, duration: 1 }, 0)
    .to(env, { opacity: 1, duration: 0.2 }, 0.7)
    .to(env, { y: 0, x: 0, rotate: -3, scale: 1, duration: 1.1, ease: "power3.out" }, 0.75)
    .to(".owl", { xPercent: -120, yPercent: -140, rotate: -20, scale: 0.6, duration: 1.1, ease: "power2.in" }, 1.1)
    .to(".seal", { scale: 1.12, duration: 0.2 }, 1.9)
    .to(".seal__half--l", { xPercent: -38, yPercent: 30, rotate: -28, opacity: 0, duration: 0.45, ease: "power2.in" }, 2.1)
    .to(".seal__half--r", { xPercent: 38, yPercent: 34, rotate: 24, opacity: 0, duration: 0.45, ease: "power2.in" }, 2.1)
    .to(".envelope__flap", { rotateX: 180, duration: 0.6 }, 2.25)
    .set(".envelope__flap", { zIndex: 1 }, 2.55)
    .to(env, { rotate: 0, duration: 0.6 }, 2.25)
    .to(".letter", { yPercent: -62, duration: 0.9 }, 2.7)
    .set(".letter", { zIndex: 6 }, 3.6)
    .to(".letter", { yPercent: -34, scale: 1.04, boxShadow: "0 30px 80px rgba(0,0,0,.6)", duration: 0.9 }, 3.6)
    .to([".envelope__back", ".envelope__pocket", ".envelope__flap"], { y: "55vh", opacity: 0, duration: 0.9, ease: "power2.in" }, 3.6)
    .to({}, { duration: 0.6 });
}

/* ---------- 04 · Plataforma 9¾: o trem vem em nossa direção ---------- */

function trainScene() {
  gsap.to(".steam--a", { x: 60, y: -20, duration: 9, ease: "sine.inOut", yoyo: true, repeat: -1 });
  gsap.to(".steam--b", { x: -50, y: 15, duration: 11, ease: "sine.inOut", yoyo: true, repeat: -1 });

  gsap.timeline({
    defaults: { ease: "none" },
    scrollTrigger: { trigger: ".plataforma", start: "top top", end: "+=170%", pin: true, scrub: 1, anticipatePin: 1 },
  })
    .fromTo(".trem img", { scale: 1 }, { scale: 2.6, duration: 1, ease: "power2.in" }, 0)
    .fromTo(".trem__lamp", { scale: 0.6, opacity: 0.3 }, { scale: 3.2, opacity: 1, duration: 1, ease: "power2.in" }, 0)
    .to(".steam", { scale: 1.7, opacity: 0.6, duration: 1, ease: "power1.in" }, 0)
    .to(".trem", { x: 5, y: -3, duration: 0.04, repeat: 10, yoyo: true }, 0.55)
    .to(".plataforma__copy", { opacity: 0, x: -60, duration: 0.25 }, 0.45)
    .to(".plataforma__numeral", { opacity: 0, scale: 1.3, duration: 0.3 }, 0.45)
    .to(".steam-out", { opacity: 1, duration: 0.3 }, 0.75)
    .to({}, { duration: 0.1 });
  // o vapor branco continua no topo do Salão e se dissipa revelando as velas
  gsap.fromTo(".hogwarts__fog", { opacity: 1 }, { opacity: 0, ease: "none", scrollTrigger: { trigger: ".hogwarts", start: "top 20%", end: "top -35%", scrub: true } });
}

/* ---------- 05 · Salão Principal: velas flutuando ---------- */

function greatHall() {
  $$(".candle").forEach((c) =>
    gsap.to(c, { y: gsap.utils.random(-14, 14), duration: gsap.utils.random(2.4, 4.4), ease: "sine.inOut", yoyo: true, repeat: -1, delay: Math.random() * 2 })
  );
  gsap.from(".candles", { opacity: 0, duration: 2, ease: "power2.out", scrollTrigger: { trigger: ".hogwarts", start: "top 50%" } });
  gsap.fromTo(".candles", { yPercent: 14 }, { yPercent: -14, ease: "none", scrollTrigger: { trigger: ".hogwarts", start: "top bottom", end: "bottom top", scrub: true } });
}

/* ---------- 06 · As quatro casas: rolagem vertical vira lateral ---------- */

function houses() {
  const track = $(".casas__track");
  const panels = $$(".casa");
  const bars = $$(".casas__progress i");
  const distance = () => track.scrollWidth - innerWidth;

  const slide = gsap.to(track, {
    x: () => -distance(),
    ease: "none",
    scrollTrigger: {
      trigger: ".casas", start: "top top", end: () => `+=${distance()}`,
      pin: true, scrub: 1, invalidateOnRefresh: true, anticipatePin: 1,
      onUpdate: (st) => {
        const p = st.progress * (panels.length - 1) + 1;
        bars.forEach((b, i) => b.style.setProperty("--p", gsap.utils.clamp(0, 1, p - i)));
      },
    },
  });

  panels.forEach((panel, idx) => {
    const crest = $(".casa__crest", panel);
    gsap.fromTo(crest, { xPercent: 35, rotate: 5 }, { xPercent: -35, rotate: -5, ease: "none", scrollTrigger: { trigger: panel, containerAnimation: slide, start: "left right", end: "right left", scrub: true } });
    const light = () => {
      gsap.fromTo($(".casa__shine", panel), { backgroundPosition: "130% 0" }, { backgroundPosition: "-30% 0", duration: 1.8, ease: "power2.inOut" });
      gsap.fromTo($(".casa__brasao", panel), { scale: 0.86, filter: "brightness(2.2) blur(6px)" }, { scale: 1, filter: "brightness(1) blur(0px)", duration: 1.6, ease: "expo.out" });
      burst(crest);
    };
    gsap.to($(".casa__brasao", panel), { y: -12, duration: 2.6, ease: "sine.inOut", yoyo: true, repeat: -1 });
    if (idx === 0) {
      /* a primeira casa acende quando a seção chega */
      ScrollTrigger.create({ trigger: ".casas", start: "top 35%", onEnter: light, onEnterBack: light });
      spellTitle($(".casa__name", panel), { trigger: ".casas", start: "top 45%" });
      return;
    }
    ScrollTrigger.create({ trigger: panel, containerAnimation: slide, start: "left 60%", onEnter: light, onEnterBack: light });
    spellTitle($(".casa__name", panel), { containerAnimation: slide, trigger: panel, start: "left 70%" });
    gsap.from($$(".casa__copy > *:not(.casa__name)", panel), {
      opacity: 0, x: 60, stagger: 0.06, ease: "power2.out",
      scrollTrigger: { trigger: panel, containerAnimation: slide, start: "left 75%", end: "left 15%", scrub: true },
    });
  });
}

/* ---------- 08 · Os sete anos: a esquerda fica parada, os livros sobem ---------- */

function sevenYears() {
  const vp = $(".sete__viewport");
  const list = $(".livros");
  const items = $$(".livros li");
  const numeral = $(".sete__numeral");
  const shift = () => list.scrollHeight - vp.clientHeight;
  let current = -1;

  const setActive = (i) => {
    if (i === current) return;
    current = i;
    items.forEach((li, k) => li.classList.toggle("is-active", k === i));
    gsap.timeline()
      .to(numeral, { opacity: 0, y: 10, duration: 0.2 })
      .add(() => (numeral.textContent = items[i].dataset.n))
      .to(numeral, { opacity: 0.16, y: 0, duration: 0.5 });
  };
  setActive(0);

  gsap.to(list, {
    y: () => -shift(), ease: "none",
    scrollTrigger: {
      trigger: ".sete", start: "top top", end: () => `+=${shift()}`, pin: true, scrub: 1,
      invalidateOnRefresh: true, anticipatePin: 1,
    },
    onUpdate: () => {
        const y = gsap.getProperty(list, "y");
        const center = vp.clientHeight / 2 - y;
        let best = 0, dist = Infinity;
        items.forEach((li, k) => {
          const d = Math.abs(li.offsetTop + li.offsetHeight / 2 - center);
          if (d < dist) { dist = d; best = k; }
        });
        setActive(best);
    },
  });
}

/* ---------- 09 · Objetos: uma carta por ano, empilhadas ---------- */

function objectsStack() {
  const cards = $$(".obj");
  const now = $(".objetos__now");
  gsap.set(cards.slice(1), { yPercent: 108 });
  const tl = gsap.timeline({
    defaults: { ease: "power2.inOut" },
    scrollTrigger: {
      trigger: ".objetos", start: "top top", end: () => `+=${innerHeight * (cards.length - 1) * 0.75}`, pin: true, scrub: 1, anticipatePin: 1,
    },
    onUpdate() { now.textContent = String(Math.min(cards.length - 1, Math.round(this.time())) + 1).padStart(2, "0"); },
  });
  cards.forEach((card, i) => {
    if (!i) return;
    tl.to(card, { yPercent: 0, duration: 1 }, i - 1)
      .fromTo($("img", card), { scale: 1.25 }, { scale: 1, duration: 1 }, i - 1)
      .to(cards[i - 1], { scale: 0.92, opacity: 0.35, duration: 1 }, i - 1);
  });
  tl.to({}, { duration: 0.4 });
}

/* ---------- 10 · Segredos: as imagens passam enquanto a lista avança ---------- */

function secrets() {
  const imgs = $$(".segredos__media img");
  const items = $$(".segredos__list li");
  items[0].classList.add("is-active");
  const tl = gsap.timeline({
    defaults: { ease: "power2.inOut" },
    scrollTrigger: {
      trigger: ".segredos", start: "top top", end: () => `+=${innerHeight * (imgs.length - 1) * 0.7}`, pin: true, scrub: 1, anticipatePin: 1,
    },
    onUpdate() {
      const i = Math.min(imgs.length - 1, Math.round(this.time()));
        items.forEach((li, k) => li.classList.toggle("is-active", k === i));
    },
  });
  tl.fromTo(imgs[0], { scale: 1.12 }, { scale: 1, duration: 1, ease: "none" }, 0);
  imgs.forEach((img, i) => {
    if (!i) return;
    tl.to(img, { clipPath: "inset(0% 0 0 0)", duration: 1 }, i - 1)
      .fromTo(img, { scale: 1.25 }, { scale: 1, duration: 1.2, ease: "power2.out" }, i - 1);
  });
  tl.to({}, { duration: 0.3 });
}

/* ---------- 11 · A Batalha: feitiços cruzam o céu e batem no escudo ---------- */

function battle() {
  const sec = $(".batalha");
  const cv = $(".spells", sec);
  const ctx = cv.getContext("2d");
  const IMG_W = 1536, IMG_H = 1024; /* batalha-sem-escudo.webp */
  let W = 0, H = 0, running = false, last = 0, progress = 0, shattered = false, domeAlpha = 1, flash = 0;
  const bolts = [], bits = [], rings = [], cracks = [], shards = [], fires = [];

  /* converte coordenadas da imagem (0–1) para a tela, seguindo o object-fit: cover */
  let sc = 1, ox = 0, oy = 0;
  const resize = () => {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    W = sec.clientWidth; H = sec.clientHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    sc = Math.max(W / IMG_W, H / IMG_H);
    const bx = mobile ? 0.74 : 0.5;
    ox = (W - IMG_W * sc) * bx; oy = (H - IMG_H * sc) * 0.5;
  };
  const P = (fx, fy) => ({ x: ox + fx * IMG_W * sc, y: oy + fy * IMG_H * sc });
  resize();
  addEventListener("resize", resize);

  /* a cúpula sobre o castelo (centro e raio medidos na imagem) */
  const dome = () => { const c = P(0.76, 0.655); return { x: c.x, y: c.y, r: 0.27 * IMG_W * sc }; };
  const onDome = (a) => { const d = dome(); return { x: d.x + Math.cos(a) * d.r, y: d.y - Math.sin(a) * d.r }; };

  /* de onde vêm os feitiços: a ponte, a encosta e o céu à esquerda — como os riscos vermelho e verde da cena */
  const sources = [
    () => P(0.15 + Math.random() * 0.26, 0.715 + Math.random() * 0.02), /* ponte, entre as tochas */
    () => P(0.01 + Math.random() * 0.1, 0.6 + Math.random() * 0.08),   /* encosta */
    () => P(Math.random() * 0.28, 0.12 + Math.random() * 0.25),         /* céu: comensais voando */
  ];
  const attackColors = ["#45FF7A", "#45FF7A", "#FF3B2E", "#FF3B2E", "#B07CFF"];

  const spawn = () => {
    const defend = !shattered && Math.random() < 0.22;
    let s, e, c;
    if (defend) { /* defensores revidam de dentro do escudo */
      const d = dome();
      s = { x: d.x + (Math.random() - 0.7) * d.r * 0.5, y: d.y - d.r * (0.15 + Math.random() * 0.25) };
      e = sources[(Math.random() * 3) | 0]();
      c = Math.random() < 0.5 ? "#FFD27A" : "#8EC5FF";
    } else {
      s = sources[(Math.random() * 3) | 0]();
      c = attackColors[(Math.random() * attackColors.length) | 0];
      if (shattered) e = P(0.5 + Math.random() * 0.46, 0.28 + Math.random() * 0.32); /* sem escudo: acertam o castelo */
      else { const a = Math.PI * (0.55 + Math.random() * 0.38); e = onDome(a); e.a = a; }
    }
    const len = Math.hypot(e.x - s.x, e.y - s.y);
    bolts.push({ s, e, c, t: 0, v: (9 + Math.random() * 6) / len, arc: (Math.random() * 0.12 + 0.04) * len, defend, trail: [] });
  };

  const crack = (a) => { /* rachadura que nasce no ponto de impacto e se ramifica pela cúpula */
    const branches = [];
    const n = 2 + ((Math.random() * 3) | 0);
    for (let b = 0; b < n; b++) {
      let ang = a + Math.PI + (Math.random() - 0.5) * 2.2, x = 0, y = 0;
      const pts = [[0, 0]], steps = 4 + ((Math.random() * 5) | 0);
      for (let k = 0; k < steps; k++) {
        ang += (Math.random() - 0.5) * 0.9;
        const l = 0.025 + Math.random() * 0.045;
        x += Math.cos(ang) * l; y -= Math.sin(ang) * l;
        pts.push([x, y]);
      }
      branches.push(pts);
    }
    cracks.push({ a, branches, born: performance.now() });
    if (cracks.length > 70) cracks.shift();
  };

  const impact = (x, y, c, onShield, a) => {
    rings.push({ x, y, r: 4, a: 1, c: onShield ? "#9FD0FF" : c });
    for (let i = 0; i < (onShield ? 22 : 34); i++) {
      const ang = Math.random() * 6.28, v = 1 + Math.random() * 4.5;
      bits.push({ x, y, vx: Math.cos(ang) * v, vy: Math.sin(ang) * v - 1, life: 1, c: onShield ? (Math.random() < 0.5 ? "#CFE6FF" : c) : (Math.random() < 0.6 ? "#FFB347" : c) });
    }
    if (onShield) { flash = Math.min(flash + 0.35, 1); if (progress > 0.12 && Math.random() < 0.25 + progress) crack(a); }
    else fires.push({ x, y, life: 1, r: 18 + Math.random() * 26 });
  };

  const shatter = () => { /* o escudo se parte em estilhaços */
    shattered = true;
    const d = dome();
    for (let i = 0; i < 90; i++) {
      const a = Math.random() * Math.PI, rr = d.r * (0.55 + Math.random() * 0.45);
      const x = d.x + Math.cos(a) * rr, y = d.y - Math.sin(a) * rr;
      const out = 2 + Math.random() * 6;
      const sz = (10 + Math.random() * 34) * (d.r / 500);
      shards.push({ x, y, vx: Math.cos(a) * out + (Math.random() - 0.5) * 2, vy: -Math.sin(a) * out * 0.6, rot: Math.random() * 6.28, vr: (Math.random() - 0.5) * 0.2, sz, life: 1,
        pts: [[Math.random() - 0.5, -1], [1, Math.random() - 0.2], [-0.8, 0.9 * Math.random() + 0.2]] });
    }
    flash = 1;
    for (let i = 0; i < 6; i++) { const a = Math.PI * (0.2 + Math.random() * 0.6); const p = onDome(a); impact(p.x, p.y, "#CFE6FF", true, a); }
  };
  const restore = () => { shattered = false; cracks.length = 0; shards.length = 0; domeAlpha = 0; };

  const drawDome = (now) => {
    const d = dome();
    const health = Math.max(0, 1 - progress / 0.8);
    /* instável perto do fim: pisca */
    const flicker = health < 0.35 ? 0.55 + Math.random() * 0.45 : 1;
    const alpha = domeAlpha * flicker;
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.beginPath(); ctx.arc(d.x, d.y, d.r, Math.PI, 0); ctx.closePath(); ctx.clip();
    /* corpo da cúpula: borda brilhante, centro quase transparente */
    const g = ctx.createRadialGradient(d.x, d.y, d.r * 0.2, d.x, d.y, d.r);
    g.addColorStop(0, `rgba(90,150,255,${0.04 * alpha})`);
    g.addColorStop(0.78, `rgba(100,165,255,${(0.12 + flash * 0.12) * alpha})`);
    g.addColorStop(1, `rgba(170,210,255,${(0.42 + flash * 0.3) * alpha})`);
    ctx.globalCompositeOperation = "lighter";
    ctx.fillStyle = g; ctx.fillRect(d.x - d.r, d.y - d.r, d.r * 2, d.r);
    /* malha mágica: meridianos e paralelos que ondulam */
    ctx.lineWidth = 1;
    for (let i = 1; i < 7; i++) {
      const k = i / 7, ry = d.r * Math.sin(k * Math.PI / 2);
      ctx.strokeStyle = `rgba(160,205,255,${(0.07 + 0.05 * Math.sin(now / 600 + i)) * alpha})`;
      ctx.beginPath(); ctx.ellipse(d.x, d.y, d.r * Math.cos(Math.asin(ry / d.r) * 0) * (1 - k * 0.0), ry, 0, Math.PI, 0); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(d.x, d.y, d.r * Math.cos(k * Math.PI / 2), d.r, 0, Math.PI, 0); ctx.stroke();
    }
    for (let i = 1; i < 6; i++) {
      const y = d.y - d.r * (i / 6);
      const hw = Math.sqrt(d.r * d.r - (d.y - y) ** 2);
      ctx.strokeStyle = `rgba(160,205,255,${(0.06 + 0.05 * Math.sin(now / 500 - i)) * alpha})`;
      ctx.beginPath(); ctx.moveTo(d.x - hw, y); ctx.lineTo(d.x + hw, y); ctx.stroke();
    }
    /* rachaduras */
    const crackA = Math.min(1, 0.15 + (1 - health) * 0.95) * alpha;
    const visible = Math.round(cracks.length * Math.min(1, 0.15 + (1 - health)));
    ctx.lineCap = "round"; ctx.lineJoin = "round";
    for (const c of cracks.slice(-visible || cracks.length)) {
      const grow = Math.min(1, (now - c.born) / 260);
      const o = onDome(c.a);
      for (const pass of [[5, 0.18], [1.4, 0.95]]) {
        ctx.lineWidth = pass[0]; ctx.strokeStyle = `rgba(215,235,255,${pass[1] * crackA})`;
        for (const br of c.branches) {
          ctx.beginPath(); ctx.moveTo(o.x, o.y);
          const m = Math.max(1, Math.round(br.length * grow));
          for (let k = 1; k < m; k++) ctx.lineTo(o.x + br[k][0] * d.r, o.y + br[k][1] * d.r);
          ctx.stroke();
        }
      }
    }
    ctx.restore();
    /* aro e base */
    ctx.save(); ctx.globalCompositeOperation = "lighter";
    ctx.strokeStyle = `rgba(185,220,255,${(0.55 + flash * 0.4) * alpha})`; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(d.x, d.y, d.r, Math.PI, 0); ctx.stroke();
    ctx.strokeStyle = `rgba(140,190,255,${0.18 * alpha})`; ctx.lineWidth = 10;
    ctx.beginPath(); ctx.arc(d.x, d.y, d.r - 4, Math.PI, 0); ctx.stroke();
    ctx.restore();
  };

  const frame = (now) => {
    if (!running) return;
    const gap = shattered ? 120 : 150 + Math.random() * 200;
    if (now - last > gap) { spawn(); if (Math.random() < 0.4) spawn(); last = now; }

    /* a cúpula quebra quando a rolagem passa de 80% e volta se o usuário subir */
    if (!shattered && progress >= 0.8) shatter();
    if (shattered && progress < 0.72) restore();
    domeAlpha = shattered ? Math.max(0, domeAlpha - 0.08) : Math.min(1, domeAlpha + 0.03);
    flash *= 0.9;

    ctx.clearRect(0, 0, W, H);
    drawDome(now);
    ctx.globalCompositeOperation = "lighter";

    /* feitiços: feixes longos com cabeça brilhante */
    for (let i = bolts.length - 1; i >= 0; i--) {
      const b = bolts[i];
      b.t = Math.min(1, b.t + b.v);
      const t = b.t, mx = (b.s.x + b.e.x) / 2, my = (b.s.y + b.e.y) / 2 - b.arc;
      const x = (1 - t) ** 2 * b.s.x + 2 * (1 - t) * t * mx + t * t * b.e.x;
      const y = (1 - t) ** 2 * b.s.y + 2 * (1 - t) * t * my + t * t * b.e.y;
      b.trail.push([x, y]); if (b.trail.length > 26) b.trail.shift();
      ctx.lineCap = "round";
      for (const pass of [[9, 0.12], [3.2, 0.55], [1.2, 1]]) {
        ctx.beginPath(); ctx.moveTo(b.trail[0][0], b.trail[0][1]);
        for (let s = 1; s < b.trail.length; s++) ctx.lineTo(b.trail[s][0], b.trail[s][1]);
        const tail = b.trail[0], gr = ctx.createLinearGradient(tail[0], tail[1], x, y);
        gr.addColorStop(0, "transparent"); gr.addColorStop(1, pass[2] === undefined && pass[0] < 2 ? "#fff" : b.c);
        ctx.strokeStyle = gr; ctx.globalAlpha = pass[1]; ctx.lineWidth = pass[0]; ctx.stroke();
      }
      ctx.globalAlpha = 1;
      const head = ctx.createRadialGradient(x, y, 0, x, y, 16);
      head.addColorStop(0, "#fff"); head.addColorStop(0.25, b.c); head.addColorStop(1, "transparent");
      ctx.fillStyle = head; ctx.beginPath(); ctx.arc(x, y, 16, 0, 6.28); ctx.fill();
      if (b.t >= 1) {
        if (!b.defend) impact(x, y, b.c, !shattered && b.e.a !== undefined, b.e.a);
        bolts.splice(i, 1);
      }
    }

    /* ondas de impacto */
    for (let i = rings.length - 1; i >= 0; i--) {
      const r = rings[i];
      r.r += 3.4; r.a -= 0.04;
      if (r.a <= 0) { rings.splice(i, 1); continue; }
      const f = ctx.createRadialGradient(r.x, r.y, 0, r.x, r.y, r.r * 1.8);
      f.addColorStop(0, r.c); f.addColorStop(1, "transparent");
      ctx.globalAlpha = r.a * 0.55; ctx.fillStyle = f; ctx.beginPath(); ctx.arc(r.x, r.y, r.r * 1.8, 0, 6.28); ctx.fill();
      ctx.globalAlpha = r.a; ctx.strokeStyle = r.c; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(r.x, r.y, r.r, 0, 6.28); ctx.stroke();
    }
    /* explosões de fogo no castelo depois que o escudo cai */
    for (let i = fires.length - 1; i >= 0; i--) {
      const f = fires[i]; f.life -= 0.02; f.r += 0.6;
      if (f.life <= 0) { fires.splice(i, 1); continue; }
      const g = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r * 2);
      g.addColorStop(0, `rgba(255,230,170,${f.life})`); g.addColorStop(0.35, `rgba(255,120,30,${f.life * 0.7})`); g.addColorStop(1, "transparent");
      ctx.globalAlpha = 1; ctx.fillStyle = g; ctx.beginPath(); ctx.arc(f.x, f.y, f.r * 2, 0, 6.28); ctx.fill();
    }
    /* faíscas */
    for (let i = bits.length - 1; i >= 0; i--) {
      const p = bits[i];
      p.x += p.vx; p.y += p.vy; p.vy += 0.07; p.life -= 0.022;
      if (p.life <= 0) { bits.splice(i, 1); continue; }
      ctx.globalAlpha = p.life; ctx.fillStyle = p.c;
      ctx.beginPath(); ctx.arc(p.x, p.y, 1.7, 0, 6.28); ctx.fill();
    }
    /* estilhaços do escudo caindo */
    for (let i = shards.length - 1; i >= 0; i--) {
      const s = shards[i];
      s.x += s.vx; s.y += s.vy; s.vy += 0.12; s.rot += s.vr; s.life -= 0.009;
      if (s.life <= 0 || s.y > H + 60) { shards.splice(i, 1); continue; }
      ctx.save(); ctx.translate(s.x, s.y); ctx.rotate(s.rot);
      ctx.globalAlpha = s.life;
      ctx.beginPath(); ctx.moveTo(s.pts[0][0] * s.sz, s.pts[0][1] * s.sz);
      ctx.lineTo(s.pts[1][0] * s.sz, s.pts[1][1] * s.sz); ctx.lineTo(s.pts[2][0] * s.sz, s.pts[2][1] * s.sz); ctx.closePath();
      ctx.fillStyle = "rgba(120,175,255,.22)"; ctx.fill();
      ctx.strokeStyle = "rgba(210,235,255,.9)"; ctx.lineWidth = 1.2; ctx.stroke();
      ctx.restore();
    }
    /* clarão geral quando a cúpula se parte */
    if (flash > 0.5 && shattered) { ctx.globalAlpha = (flash - 0.5) * 0.5; ctx.fillStyle = "#BFD9FF"; ctx.fillRect(0, 0, W, H); }
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over";
    requestAnimationFrame(frame);
  };

  /* a seção fica presa enquanto o escudo resiste e cai */
  ScrollTrigger.create({
    trigger: sec, start: "top top", end: "+=180%", pin: true, anticipatePin: 1,
    onUpdate: (s) => { progress = s.progress; },
    onLeaveBack: () => { progress = 0; },
  });
  ScrollTrigger.create({
    trigger: sec, start: "top bottom", end: "+=" + (innerHeight * 3.8 + 10),
    onToggle: (s) => { running = s.isActive; if (running) requestAnimationFrame(frame); else ctx.clearRect(0, 0, W, H); },
  });
}

/* ---------- 12 · Malfeito feito: a tinta do mapa se apaga ---------- */

function closingMap() {
  gsap.to(".fim__map", {
    "--r": "38%", ease: "none",
    scrollTrigger: { trigger: ".fim", start: "top 60%", end: "top top", scrub: 1 },
  });
  gsap.from(".fim__sub, .fim .btn", { opacity: 0, y: 20, duration: 1.2, stagger: 0.15, scrollTrigger: { trigger: ".fim", start: "top 40%" } });
}

/* pegadas que caminham pelo mapa */
function footprints() {
  const box = $(".footprints");
  const foot = `<svg viewBox="0 0 14 26"><ellipse cx="7" cy="9" rx="5" ry="8" fill="#3A2614"/><ellipse cx="7" cy="22" rx="4" ry="3.6" fill="#3A2614"/></svg>`;
  const trails = [
    [[8, 84], [22, 70], [30, 76], [40, 62]],
    [[92, 18], [80, 28], [72, 22], [62, 30]],
  ];
  const tls = trails.map((pts, t) => {
    const steps = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const [x1, y1] = pts[i], [x2, y2] = pts[i + 1];
      const n = Math.round(Math.hypot(x2 - x1, y2 - y1) / 2.6);
      const ang = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI + 90;
      for (let k = 0; k < n; k++) {
        const f = k / n, side = (steps.length % 2 ? 1 : -1) * 0.7;
        const el = document.createElement("span");
        el.className = "foot";
        el.innerHTML = foot;
        const nx = Math.cos((ang * Math.PI) / 180) * side, ny = Math.sin((ang * Math.PI) / 180) * side;
        Object.assign(el.style, { left: `${x1 + (x2 - x1) * f + nx}%`, top: `${y1 + (y2 - y1) * f + ny}%`, rotate: `${ang}deg` });
        box.append(el); steps.push(el);
      }
    }
    return gsap.timeline({ paused: true, repeat: -1, delay: t * 1.5 })
      .to(steps, { opacity: 0.5, duration: 0.15, stagger: 0.32 })
      .to(steps, { opacity: 0, duration: 1.2, stagger: 0.32 }, 1.4);
  });
  ScrollTrigger.create({ trigger: ".fim", start: "top 70%", end: "bottom top",
    onToggle: (s) => tls.forEach((tl) => (s.isActive ? tl.play() : tl.pause())) });
}

/* ---------- Navegação ---------- */

function navTone() {
  const nav = $("#nav");
  [".trio", ".fim"].forEach((sel) =>
    ScrollTrigger.create({ trigger: sel, start: "top top+=88", end: "bottom top+=88", toggleClass: { targets: nav, className: "is-ink" } })
  );
}

function navHide() {
  const nav = $("#nav");
  ScrollTrigger.create({
    start: 200, end: "max",
    onUpdate: (s) => nav.classList.toggle("is-hidden", s.direction === 1),
    onLeaveBack: () => nav.classList.remove("is-hidden"),
  });
}

/* ---------- Poeira de luz (sem efeito de cursor) ---------- */

const sparks = (() => {
  const cv = $("#fx");
  const ctx = cv.getContext("2d");
  let W = 0, H = 0;
  const parts = [], dust = [];
  const resize = () => {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();
  addEventListener("resize", resize);
  for (let i = 0; i < (mobile ? 24 : 50); i++)
    dust.push({ x: Math.random() * W, y: Math.random() * H, r: 0.5 + Math.random() * 1.5, s: 0.12 + Math.random() * 0.35, p: Math.random() * 6.28, a: 0.15 + Math.random() * 0.35 });

  const emit = (x, y, n = 3, speed = 1.6) => {
    for (let i = 0; i < n; i++) {
      const ang = Math.random() * 6.28, v = Math.random() * speed;
      parts.push({ x, y, vx: Math.cos(ang) * v, vy: Math.sin(ang) * v - 0.4, life: 1, d: 0.012 + Math.random() * 0.02, r: 0.8 + Math.random() * 2.2 });
    }
  };

  gsap.ticker.add(() => {
    ctx.clearRect(0, 0, W, H);
    ctx.globalCompositeOperation = "lighter";
    for (const d of dust) {
      d.p += 0.01; d.y -= d.s; d.x += Math.sin(d.p) * 0.3;
      if (d.y < -10) d.y = H + 10;
      ctx.fillStyle = `rgba(255,228,170,${d.a * (0.6 + 0.4 * Math.sin(d.p * 3))})`;
      ctx.beginPath(); ctx.arc(d.x, d.y, d.r, 0, 6.28); ctx.fill();
    }
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i];
      p.x += p.vx; p.y += p.vy; p.vy += 0.03; p.vx *= 0.98; p.life -= p.d;
      if (p.life <= 0) { parts.splice(i, 1); continue; }
      const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 4);
      g.addColorStop(0, `hsla(42,95%,85%,${p.life})`);
      g.addColorStop(1, "hsla(42,95%,60%,0)");
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 4, 0, 6.28); ctx.fill();
    }
  });
  return { emit };
})();

function burst(el) {
  const r = el.getBoundingClientRect();
  sparks.emit(r.left + r.width / 2, r.top + r.height / 2, 60, 7);
}

/* ---------- Trilha sonora ----------
   Se existir assets/audio/trilha.mp3, ele toca em loop.
   Sem o arquivo, uma melodia original de caixinha de música
   é gerada no navegador (Web Audio), em mi menor. */

function music() {
  const btn = $("#som");
  let fileAudio = null, synth = null, on = false;

  const synthPlayer = () => {
    const ac = new (window.AudioContext || window.webkitAudioContext)();
    const master = ac.createGain();
    master.gain.value = 0;
    master.connect(ac.destination);

    /* reverberação: um eco longo de salão de pedra */
    const verb = ac.createConvolver();
    const len = ac.sampleRate * 3.5;
    const ir = ac.createBuffer(2, len, ac.sampleRate);
    for (let c = 0; c < 2; c++) {
      const d = ir.getChannelData(c);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6);
    }
    verb.buffer = ir;
    const wet = ac.createGain(); wet.gain.value = 0.55;
    verb.connect(wet).connect(master);
    const dry = ac.createGain(); dry.gain.value = 0.5;
    dry.connect(master);

    const hz = (n) => 440 * Math.pow(2, (n - 69) / 12);
    /* progressão: Em · C · Am · B */
    const chords = [[52, 55, 59], [48, 52, 55], [45, 48, 52], [47, 51, 54]];
    const bell = (note, t, vol = 0.12) => {
      [1, 2.76, 5.4].forEach((m, k) => {
        const o = ac.createOscillator(), g = ac.createGain();
        o.type = "sine"; o.frequency.value = hz(note) * m;
        g.gain.setValueAtTime(0, t);
        g.gain.linearRampToValueAtTime(vol / (k * 2.5 + 1), t + 0.008);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 2.4 / (k + 1));
        o.connect(g); g.connect(dry); g.connect(verb);
        o.start(t); o.stop(t + 2.6);
      });
    };
    const pad = (notes, t, dur) => {
      notes.forEach((n) => {
        [0, 7].forEach((det) => {
          const o = ac.createOscillator(), g = ac.createGain();
          o.type = "triangle"; o.frequency.value = hz(n); o.detune.value = det;
          g.gain.setValueAtTime(0, t);
          g.gain.linearRampToValueAtTime(0.022, t + 2);
          g.gain.linearRampToValueAtTime(0, t + dur);
          o.connect(g); g.connect(verb);
          o.start(t); o.stop(t + dur + 0.1);
        });
      });
    };

    let bar = 0, next = ac.currentTime + 0.1, timer = null;
    const BAR = 6.4;
    const schedule = () => {
      while (next < ac.currentTime + 1.5) {
        const ch = chords[bar % chords.length];
        pad(ch, next, BAR + 1);
        /* arpejo de caixinha de música, com pequenas variações */
        const r = rng(bar + 3);
        for (let s = 0; s < 8; s++) {
          if (r() < 0.22) continue;
          const n = ch[(s + (r() < 0.5 ? 0 : 1)) % 3] + (s % 4 === 3 ? 24 : 12) + (r() < 0.2 ? 12 : 0);
          bell(n, next + s * (BAR / 8) + r() * 0.04, 0.09 + r() * 0.05);
        }
        next += BAR; bar++;
      }
      timer = setTimeout(schedule, 400);
    };
    return {
      start() {
        ac.resume();
        if (next < ac.currentTime) next = ac.currentTime + 0.1;
        master.gain.cancelScheduledValues(ac.currentTime);
        master.gain.setValueAtTime(master.gain.value, ac.currentTime);
        master.gain.linearRampToValueAtTime(0.7, ac.currentTime + 2);
        if (!timer) schedule();
      },
      stop() {
        master.gain.cancelScheduledValues(ac.currentTime);
        master.gain.setValueAtTime(master.gain.value, ac.currentTime);
        master.gain.linearRampToValueAtTime(0, ac.currentTime + 1.2);
        setTimeout(() => { clearTimeout(timer); timer = null; ac.suspend(); }, 1300);
      },
    };
  };

  const start = async () => {
    if (fileAudio === null) {
      try {
        const res = await fetch("assets/audio/trilha.mp3", { method: "HEAD" });
        fileAudio = res.ok ? Object.assign(new Audio("assets/audio/trilha.mp3"), { loop: true, volume: 0 }) : false;
      } catch { fileAudio = false; }
    }
    if (fileAudio) { fileAudio.play(); gsap.to(fileAudio, { volume: 0.6, duration: 2 }); }
    else { synth ||= synthPlayer(); synth.start(); }
  };
  const stop = () => {
    if (fileAudio) gsap.to(fileAudio, { volume: 0, duration: 1.2, onComplete: () => fileAudio.pause() });
    else synth?.stop();
  };

  btn.addEventListener("click", () => {
    on = !on;
    btn.setAttribute("aria-pressed", on);
    btn.setAttribute("aria-label", on ? "Desligar a trilha sonora" : "Ligar a trilha sonora");
    on ? start() : stop();
  });
}
