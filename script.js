const scenarioData = {
  club: {
    kicker: "Caso recomendado",
    title: "Boliche / club con alto flujo de venta",
    description:
      "Blixt permite centralizar boleteria, cajas, mostradores y control QR para que la noche se mueva mas rapido.",
    metrics: ["Mas velocidad", "Mas control", "Menos friccion"],
    points: [
      "Control de tickets y validacion en puerta.",
      "Seguimiento por caja, mostrador y bartender.",
      "Lectura mas clara del ritmo operativo.",
    ],
  },
  event: {
    kicker: "Caso comercial",
    title: "Evento con RRPP, promos y acceso por entradas",
    description:
      "El sistema suma cuentas RRPP, precios especiales, historial de ventas y control de dispositivos para ordenar mejor la preventa y el ingreso.",
    metrics: ["RRPP ordenado", "Trazabilidad", "Ingreso controlado"],
    points: [
      "Precios RRPP y ranking de rendimiento.",
      "Historial comercial para revisar ventas por cuenta.",
      "Validacion QR en puerta para cada ticket emitido.",
    ],
  },
  bar: {
    kicker: "Caso operativo",
    title: "Bar con varias barras y consumo en tiempo real",
    description:
      "Blixt ayuda a repartir inventario, seguir stock por barra y operar con bartenders y cajas conectadas sin perder visibilidad.",
    metrics: ["Stock visible", "Roles claros", "Operacion estable"],
    points: [
      "Inventario general y distribucion por mostrador.",
      "Alertas y seguimiento de abastecimiento.",
      "Vista central para revisar cajas, barras y productos.",
    ],
  },
};

const revealElements = document.querySelectorAll(".reveal");
const yearNode = document.getElementById("year");
const scenarioButtons = document.querySelectorAll(".scenario-btn");
const countNodes = document.querySelectorAll("[data-count]");
const introOverlay = document.getElementById("intro-overlay");
const navLinks = document.querySelectorAll('.nav a[href^="#"]');
const orbitPanel = document.querySelector("[data-orbit]");
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const narrowViewport = window.matchMedia("(max-width: 760px)");
const mediumViewport = window.matchMedia("(max-width: 1120px)");
const coarsePointer = window.matchMedia("(pointer: coarse)");

document.body.classList.add("intro-running");

if (yearNode) {
  yearNode.textContent = new Date().getFullYear();
}

const getRevealDelay = () => {
  if (prefersReducedMotion || narrowViewport.matches) return 0;
  if (mediumViewport.matches) return 40;
  return 70;
};

revealElements.forEach((element, index) => {
  element.style.transitionDelay = `${(index % 4) * getRevealDelay()}ms`;
});

const setScenario = (key) => {
  const data = scenarioData[key];
  if (!data) return;

  document.getElementById("scenario-kicker").textContent = data.kicker;
  document.getElementById("scenario-title").textContent = data.title;
  document.getElementById("scenario-description").textContent = data.description;
  document.getElementById("metric-one").textContent = data.metrics[0];
  document.getElementById("metric-two").textContent = data.metrics[1];
  document.getElementById("metric-three").textContent = data.metrics[2];

  const pointsNode = document.getElementById("scenario-points");
  pointsNode.innerHTML = data.points.map((point) => `<li>${point}</li>`).join("");

  scenarioButtons.forEach((button) => {
    button.classList.toggle("is-active", button.dataset.scenario === key);
    button.setAttribute("aria-pressed", button.dataset.scenario === key ? "true" : "false");
  });
};

scenarioButtons.forEach((button) => {
  button.addEventListener("click", () => setScenario(button.dataset.scenario));
});

const animateCounter = (node) => {
  const target = Number(node.dataset.count || "0");
  if (!target || node.dataset.animated === "true") return;

  const duration = 1000;
  const start = performance.now();
  node.dataset.animated = "true";

  const tick = (now) => {
    const progress = Math.min((now - start) / duration, 1);
    const value = Math.round(progress * target);
    node.textContent = String(value);

    if (progress < 1) {
      requestAnimationFrame(tick);
    } else {
      node.textContent = String(target);
    }
  };

  requestAnimationFrame(tick);
};

const initRevealEffects = () => {
  if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          if (entry.target.hasAttribute("data-count")) {
            animateCounter(entry.target);
          }
          revealObserver.unobserve(entry.target);
        });
      },
      {
        threshold: 0.18,
      }
    );

    revealElements.forEach((element) => revealObserver.observe(element));
    countNodes.forEach((node) => revealObserver.observe(node));
    return;
  }

  revealElements.forEach((element) => element.classList.add("is-visible"));
  countNodes.forEach((node) => animateCounter(node));
};

const initNavSpy = () => {
  if (!navLinks.length || !("IntersectionObserver" in window)) return;

  const sections = Array.from(navLinks)
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

  const setActiveLink = (id) => {
    navLinks.forEach((link) => {
      link.classList.toggle("is-current", link.getAttribute("href") === `#${id}`);
    });
  };

  const sectionObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        setActiveLink(entry.target.id);
      });
    },
    {
      rootMargin: "-38% 0px -48% 0px",
      threshold: 0.01,
    }
  );

  sections.forEach((section) => sectionObserver.observe(section));
};

const initOrbitMotion = () => {
  if (!orbitPanel || prefersReducedMotion || narrowViewport.matches || coarsePointer.matches) return;

  const resetOrbit = () => {
    orbitPanel.style.setProperty("--orbit-x", "0px");
    orbitPanel.style.setProperty("--orbit-y", "0px");
  };

  orbitPanel.addEventListener("pointermove", (event) => {
    const rect = orbitPanel.getBoundingClientRect();
    const offsetX = (event.clientX - rect.left) / rect.width - 0.5;
    const offsetY = (event.clientY - rect.top) / rect.height - 0.5;
    orbitPanel.style.setProperty("--orbit-x", `${offsetX * 26}px`);
    orbitPanel.style.setProperty("--orbit-y", `${offsetY * 26}px`);
  });

  orbitPanel.addEventListener("pointerleave", resetOrbit);
  resetOrbit();
};

const finishIntro = () => {
  document.body.classList.remove("intro-running");
  document.body.classList.add("intro-complete");
  initRevealEffects();
};

const runIntro = () => {
  if (!document.documentElement.classList.contains("js") || !introOverlay) {
    finishIntro();
    return;
  }

  let exitDelay = 1150;
  let finishDelay = 1850;

  if (prefersReducedMotion) {
    exitDelay = 80;
    finishDelay = 120;
  } else if (narrowViewport.matches) {
    exitDelay = 620;
    finishDelay = 1020;
  } else if (mediumViewport.matches || coarsePointer.matches) {
    exitDelay = 880;
    finishDelay = 1380;
  }

  window.setTimeout(() => {
    introOverlay.classList.add("is-exit");
  }, exitDelay);

  window.setTimeout(() => {
    finishIntro();
  }, finishDelay);
};

setScenario("club");
initNavSpy();
initOrbitMotion();
runIntro();
