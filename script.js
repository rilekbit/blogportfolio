const menuButton = document.querySelector(".menu-toggle");
const navigation = document.querySelector(".main-nav");
const links = [...document.querySelectorAll(".main-nav a")];

function closeMenu() {
  if (!menuButton || !navigation) return;
  menuButton.setAttribute("aria-expanded", "false");
  navigation.classList.remove("open");
  document.body.classList.remove("menu-open");
}

if (menuButton && navigation) {
  menuButton.addEventListener("click", () => {
    const willOpen = menuButton.getAttribute("aria-expanded") !== "true";
    menuButton.setAttribute("aria-expanded", String(willOpen));
    navigation.classList.toggle("open", willOpen);
    document.body.classList.toggle("menu-open", willOpen);
  });
}

links.forEach((link) => link.addEventListener("click", closeMenu));

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && menuButton?.getAttribute("aria-expanded") === "true") {
    closeMenu();
    menuButton.focus();
  }
});

const desktopViewport = window.matchMedia("(min-width: 901px)");
desktopViewport.addEventListener("change", (event) => {
  if (event.matches) closeMenu();
});

/* Estela del puntero en todo el sitio */
(() => {
  if (!window.matchMedia("(pointer: fine)").matches) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  if (window.innerWidth <= 768) return;

  const COUNT = 20;
  const EASE = 0.3;
  const SIZE = 10;
  const HALF = SIZE / 2;

  const position = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
  const dots = [];
  let active = false;

  for (let i = 0; i < COUNT; i += 1) {
    const dot = document.createElement("div");
    dot.className = "cursor-trail";
    dot.setAttribute("aria-hidden", "true");
    document.body.append(dot);
    dots.push({ el: dot, x: position.x, y: position.y });
  }

  window.addEventListener("mousemove", (event) => {
    position.x = event.clientX;
    position.y = event.clientY;
    active = true;
  }, { passive: true });

  document.documentElement.addEventListener("mouseleave", () => {
    active = false;
  });

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) active = false;
  });

  (function tick() {
    let x = position.x;
    let y = position.y;

    for (let i = 0; i < dots.length; i += 1) {
      const current = dots[i];
      const fade = (COUNT - i) / COUNT;

      current.el.style.left = `${x - HALF}px`;
      current.el.style.top = `${y - HALF}px`;
      current.el.style.opacity = active ? String(fade * 0.9) : "0";
      current.el.style.transform = `scale(${fade.toFixed(3)})`;

      current.x = x;
      current.y = y;

      const next = dots[i + 1] || dots[0];
      x += (next.x - x) * EASE;
      y += (next.y - y) * EASE;
    }

    requestAnimationFrame(tick);
  })();
})();

/* Reveal por sección + barra de progreso + volver arriba */
(() => {
  const progress = document.querySelector(".scroll-progress span");
  const toTop = document.getElementById("to-top");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const revealTargets = document.querySelectorAll(
    ".intro, .content-section, .project-card, .technology-list article, .contact-cards > *"
  );
  if (!reduceMotion && "IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealTargets.forEach((el) => {
      el.classList.add("reveal");
      revealObserver.observe(el);
    });
  }

  let ticking = false;
  function update() {
    ticking = false;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = max > 0 ? Math.min(window.scrollY / max, 1) : 0;
    if (progress) progress.style.width = `${(ratio * 100).toFixed(2)}%`;
    if (toTop) toTop.classList.toggle("visible", window.scrollY > 600);
  }
  window.addEventListener("scroll", () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(update);
    }
  }, { passive: true });
  update();

  if (toTop) {
    toTop.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
    });
  }
})();

/* Tilt sutil en cards (solo puntero fino, sin reduced motion) */
(() => {
  if (!window.matchMedia("(pointer: fine)").matches) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  document.querySelectorAll(".project-card").forEach((card) => {
    card.classList.add("tilt");
    card.addEventListener("mousemove", (event) => {
      const rect = card.getBoundingClientRect();
      const px = (event.clientX - rect.left) / rect.width - 0.5;
      const py = (event.clientY - rect.top) / rect.height - 0.5;
      card.style.transform = `perspective(800px) rotateX(${(-py * 5).toFixed(2)}deg) rotateY(${(px * 5).toFixed(2)}deg) translateY(-3px)`;
    });
    card.addEventListener("mouseleave", () => {
      card.style.transform = "";
    });
  });
})();

const embeddedVideo = document.querySelector(".embedded-video");
embeddedVideo?.addEventListener("toggle", () => {
  if (!embeddedVideo.open) return;
  const player = embeddedVideo.querySelector("template");
  player?.replaceWith(player.content.cloneNode(true));
});
