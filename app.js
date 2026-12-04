/*
 * SESO Auditum — landing. Motion con GSAP + ScrollTrigger, scroll suave con Lenis,
 * tipografía troceada con SplitType. Todo degrada con gracia: si falta una
 * librería o el usuario pidió menos movimiento, el contenido se ve igual.
 */

/* ======================================================================
 *  CONFIGURACIÓN — cambia esto y nada más.
 * ==================================================================== */
const CONFIG = {
  // El correo del botón "Escribime". Cámbialo si no es el correcto.
  correo: 'informatica@sesosa.net',
  asunto: 'Consulta sobre SESO Auditum (Pruebas Específicas IDEA)',
  cuerpo:
    'Hola, vi la página de SESO Auditum y tengo una consulta: ',
};

/* ---------------------------------------------------------------- Correo */
(function enlazarCorreo() {
  const enlace = `mailto:${CONFIG.correo}?subject=${encodeURIComponent(
    CONFIG.asunto,
  )}&body=${encodeURIComponent(CONFIG.cuerpo)}`;
  const boton = document.getElementById('btn-correo');
  if (boton) boton.setAttribute('href', enlace);
})();

/* ------------------------------------------------------------ Descarga */
// Los botones bajan el instalador directo, no la página de la release: el
// canal estable firmado ya trae su URL. Si no se puede leer, se quedan
// apuntando a la última release, que también sirve.
(async function enlazarDescarga() {
  const botones = document.querySelectorAll('[data-descarga]');
  if (!botones.length) return;
  try {
    const respuesta = await fetch('canal/estable.json', { cache: 'no-store' });
    if (!respuesta.ok) return;
    const { carga } = await respuesta.json();
    const bytes = Uint8Array.from(atob(carga), (c) => c.charCodeAt(0));
    const { version, url, tamano } = JSON.parse(new TextDecoder().decode(bytes));
    const prefijo = 'https://github.com/SESO-Consultores/auditum-releases/releases/download/';
    if (typeof url !== 'string' || !url.startsWith(prefijo)) return;
    const megas = tamano ? ` · ${Math.round(tamano / 1048576)} MB` : '';
    botones.forEach((boton) => {
      boton.setAttribute('href', url);
      boton.setAttribute('title', `Descargar SESO Auditum ${version}${megas}`);
    });
  } catch {
    /* Sin canal: queda el enlace a la release. */
  }
})();

/* ------------------------------------------------------------------ Año */
document.getElementById('anio').textContent = new Date().getFullYear();

/* --------------------------------------------------- ¿Menos movimiento? */
const SIN_MOVIMIENTO = window.matchMedia(
  '(prefers-reduced-motion: reduce)',
).matches;

/* ================================================================= Lenis */
let lenis = null;
if (!SIN_MOVIMIENTO && window.Lenis) {
  lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 1 });
  const raf = (t) => {
    lenis.raf(t);
    requestAnimationFrame(raf);
  };
  requestAnimationFrame(raf);

  if (window.gsap && window.ScrollTrigger) {
    lenis.on('scroll', ScrollTrigger.update);
  }

  // Los anclas internos, con el scroll suave
  document.querySelectorAll('a[href^="#"]').forEach((a) => {
    a.addEventListener('click', (e) => {
      const destino = a.getAttribute('href');
      if (destino && destino.length > 1) {
        const el = document.querySelector(destino);
        if (el) {
          e.preventDefault();
          lenis.scrollTo(el, { offset: -80 });
        }
      }
    });
  });
}

/* ============================================================= Preloader */
(function preloader() {
  const pre = document.querySelector('.preloader');
  if (!pre) return;
  if (SIN_MOVIMIENTO || !window.gsap) {
    pre.remove();
    arrancarEntrada();
    return;
  }

  const conteo = pre.querySelector('.preloader__conteo');
  const barra = pre.querySelector('.preloader__barra span');
  const objeto = { v: 0 };

  const tl = gsap.timeline({
    onComplete: () => {
      pre.remove();
      arrancarEntrada();
    },
  });
  tl.to(objeto, {
    v: 100,
    duration: 1.4,
    ease: 'power2.inOut',
    onUpdate: () => {
      const n = Math.round(objeto.v);
      conteo.textContent = String(n).padStart(2, '0');
      barra.style.width = `${n}%`;
    },
  })
    .to('.preloader__marca', { y: -20, opacity: 0, duration: 0.4, ease: 'power2.in' })
    .to('.preloader', { yPercent: -100, duration: 0.7, ease: 'power4.inOut' }, '-=0.1');
})();

/* ======================================================== Entrada + scroll */
function arrancarEntrada() {
  if (!window.gsap) {
    // Sin GSAP: mostrar todo, sin animar.
    document.querySelectorAll('[data-revelar]').forEach((el) => {
      el.style.opacity = 1;
      el.style.transform = 'none';
    });
    return;
  }

  gsap.registerPlugin(ScrollTrigger);

  // --- Hero: títulos troceados por palabra, entrada en cascada ---
  const heroTitulos = document.querySelectorAll('.hero__titulo [data-titulo]');
  if (window.SplitType && !SIN_MOVIMIENTO) {
    const partes = new SplitType(heroTitulos, { types: 'words' });
    gsap.set(partes.words, { yPercent: 120 });
    gsap.to(partes.words, {
      yPercent: 0,
      duration: 1,
      ease: 'power4.out',
      stagger: 0.06,
      delay: 0.1,
    });
  } else {
    gsap.set(heroTitulos, { clearProps: 'all' });
  }

  // --- Hero: kicker, bajada, acciones, cifras ---
  gsap.to('.hero [data-revelar]', {
    opacity: 1,
    y: 0,
    duration: 0.9,
    ease: 'power3.out',
    stagger: 0.12,
    delay: SIN_MOVIMIENTO ? 0 : 0.5,
  });

  // --- Orbes con parallax suave ---
  if (!SIN_MOVIMIENTO) {
    gsap.to('.hero__orbe--1', {
      yPercent: 30,
      scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 1 },
    });
    gsap.to('.hero__orbe--2', {
      yPercent: -20,
      scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 1 },
    });
  }

  // --- Revelado al hacer scroll (todo lo demás) ---
  document.querySelectorAll('[data-revelar]').forEach((el) => {
    if (el.closest('.hero')) return; // el hero ya se animó arriba
    gsap.to(el, {
      opacity: 1,
      y: 0,
      duration: 0.8,
      ease: 'power3.out',
      scrollTrigger: { trigger: el, start: 'top 88%', toggleActions: 'play none none none' },
    });
  });

  // --- Títulos de sección: troceados por palabra al entrar ---
  if (window.SplitType && !SIN_MOVIMIENTO) {
    document.querySelectorAll('.seccion [data-titulo], .contacto [data-titulo]').forEach((t) => {
      const p = new SplitType(t, { types: 'words' });
      gsap.set(p.words, { yPercent: 110 });
      gsap.to(p.words, {
        yPercent: 0,
        duration: 0.9,
        ease: 'power4.out',
        stagger: 0.04,
        scrollTrigger: { trigger: t, start: 'top 85%' },
      });
    });
  }

  ScrollTrigger.refresh();
}

/* =================================================== Nav ocultar/mostrar */
(function navReactiva() {
  const nav = document.getElementById('nav');
  if (!nav) return;
  let ultimo = 0;
  const leer = () => (lenis ? lenis.scroll : window.scrollY);

  const actualizar = () => {
    const y = leer();
    nav.classList.toggle('nav--fijo', y > 40);
    if (y > ultimo && y > 300) nav.classList.add('nav--oculto');
    else nav.classList.remove('nav--oculto');
    ultimo = y;
  };

  if (lenis) lenis.on('scroll', actualizar);
  else window.addEventListener('scroll', actualizar, { passive: true });
})();

/* ================================================== Cursor + magnetismo */
(function cursor() {
  const finoYConPuntero = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (!finoYConPuntero || SIN_MOVIMIENTO) return;

  const anillo = document.querySelector('.cursor');
  const punto = document.querySelector('.cursor-punto');
  if (!anillo || !punto) return;

  let rx = 0, ry = 0, ax = 0, ay = 0;
  window.addEventListener('mousemove', (e) => {
    rx = e.clientX;
    ry = e.clientY;
    punto.style.transform = `translate3d(${rx - 2.5}px, ${ry - 2.5}px, 0)`;
  });

  // El anillo sigue con interpolación (lerp) para el arrastre suave
  const seguir = () => {
    ax += (rx - ax) * 0.18;
    ay += (ry - ay) * 0.18;
    anillo.style.transform = `translate3d(${ax - 17}px, ${ay - 17}px, 0)`;
    requestAnimationFrame(seguir);
  };
  seguir();

  document.querySelectorAll('a, button, [data-magnetico]').forEach((el) => {
    el.addEventListener('mouseenter', () => anillo.classList.add('activo'));
    el.addEventListener('mouseleave', () => anillo.classList.remove('activo'));
  });

  // Botones magnéticos: se acercan al cursor
  document.querySelectorAll('[data-magnetico]').forEach((el) => {
    el.addEventListener('mousemove', (e) => {
      const r = el.getBoundingClientRect();
      const mx = e.clientX - (r.left + r.width / 2);
      const my = e.clientY - (r.top + r.height / 2);
      el.style.transform = `translate3d(${mx * 0.25}px, ${my * 0.35}px, 0)`;
    });
    el.addEventListener('mouseleave', () => {
      el.style.transform = 'translate3d(0,0,0)';
    });
  });
})();
