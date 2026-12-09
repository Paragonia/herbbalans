document.addEventListener("DOMContentLoaded", () => {
  const fadeInElements = document.querySelectorAll(".fade-in");

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const delay = entry.target.getAttribute("data-delay") || "0";
          entry.target.style.transitionDelay = `${delay / 1000}s`;
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.2,
    }
  );

  fadeInElements.forEach((el) => observer.observe(el));

  function showAlert(type, message) {
    const alert = document.createElement("div");
    alert.className = `alert alert-${type} alert-dismissible fade show`;
    alert.role = "alert";
    alert.innerHTML = `
        ${message}
        <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
    `;

    alertContainer.appendChild(alert);

    setTimeout(() => {
      alert.classList.remove("show");
      alert.addEventListener("transitionend", () => alert.remove());
    }, 5000);
  }
});

document.querySelectorAll(".nav-item.dropdown").forEach(function (dropdown) {
  dropdown.addEventListener("mouseover", function () {
    const toggle = dropdown.querySelector('[data-bs-toggle="dropdown"]');
    if (toggle) {
      const instance = bootstrap.Dropdown.getOrCreateInstance(toggle);
      instance.show();
    }
  });

  dropdown.addEventListener("mouseleave", function () {
    const toggle = dropdown.querySelector('[data-bs-toggle="dropdown"]');
    if (toggle) {
      const instance = bootstrap.Dropdown.getOrCreateInstance(toggle);
      instance.hide();
    }
  });
});
const newsletterForm = document.getElementById("newsletterForm");
if (newsletterForm) {
  newsletterForm.addEventListener("submit", function (event) {
    event.preventDefault();
    const popupMessage = document.getElementById("popupMessage");
    popupMessage.style.display = "block";
    setTimeout(() => {
      popupMessage.style.display = "none";
    }, 3000);
  });
}
const contactForm = document.getElementById("contactForm");
if (contactForm) {
  document
    .getElementById("contactForm")
    .addEventListener("submit", function (event) {
      event.preventDefault();
      const popupMessage = document.getElementById("popupMessageContact");
      popupMessage.style.display = "block";
      setTimeout(() => {
        popupMessage.style.display = "none";
      }, 3000);
    });
}

// Klachten: clicking a block with extra text unfolds it into a panel below its row
document.addEventListener("DOMContentLoaded", () => {
  const grid = document.querySelector(".klachten-grid");
  if (!grid) return;

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const timing = { duration: reduceMotion ? 0 : 500, easing: "cubic-bezier(.22, 1, .36, 1)" };
  let panel = null;
  let active = null;

  const cells = () => [...grid.querySelectorAll(".klacht")];

  // The cells sharing a visual row with the given cell
  const rowOf = (cell) => {
    const top = Math.round(cell.getBoundingClientRect().top);
    return cells().filter((c) => Math.round(c.getBoundingClientRect().top) === top);
  };

  const place = (cell) => {
    const row = rowOf(cell);
    row[row.length - 1].after(panel);
    const pos = row.indexOf(cell);
    panel.dataset.col = row.length === 1 ? "full" : pos === 0 ? "start" : pos === row.length - 1 ? "end" : "middle";
  };

  const setActive = (cell) => {
    if (active) {
      active.classList.remove("is-open");
      active.querySelector(".klacht-toggle").setAttribute("aria-expanded", "false");
    }
    active = cell;
    if (cell) {
      cell.classList.add("is-open");
      cell.querySelector(".klacht-toggle").setAttribute("aria-expanded", "true");
    }
  };

  const fill = (cell) => {
    const inner = panel.querySelector(".klacht-panel-inner");
    inner.querySelector(".klacht-panel-text").innerHTML = cell.querySelector(".klacht-detail").innerHTML;
    inner.animate(
      [{ opacity: 0, transform: "translateY(10px)" }, { opacity: 1, transform: "none" }],
      { ...timing, delay: reduceMotion ? 0 : 120, fill: "backwards" }
    );
  };

  const resize = (from, to) =>
    panel.animate([{ height: `${from}px` }, { height: `${to}px` }], timing).finished.catch(() => {});

  const createPanel = () => {
    const el = document.createElement("div");
    el.id = "klacht-panel";
    el.className = "klacht-panel";
    el.setAttribute("role", "region");
    el.innerHTML = `
      <button type="button" class="klacht-panel-close">Sluiten <i class="fa-solid fa-xmark ms-1"></i></button>
      <div class="klacht-panel-inner">
        <div class="klacht-panel-text"></div>
      </div>`;
    el.querySelector(".klacht-panel-close").addEventListener("click", () => close(true));
    return el;
  };

  const close = (focus = false) => {
    if (!panel) return;
    const closing = panel;
    const cell = active;
    panel = null;
    setActive(null);
    closing.animate([{ height: `${closing.offsetHeight}px` }, { height: "0px" }], timing)
      .finished.catch(() => {}).then(() => closing.remove());
    // Never scroll the page; the visitor decides where to look
    if (focus) cell.querySelector(".klacht-toggle").focus({ preventScroll: true });
  };

  const open = (cell) => {
    const sameRow = panel && rowOf(cell).includes(active);
    if (sameRow) {
      const from = panel.offsetHeight;
      setActive(cell);
      place(cell);
      fill(cell);
      resize(from, panel.offsetHeight);
      return;
    }
    close();
    panel = createPanel();
    setActive(cell);
    place(cell);
    panel.setAttribute("aria-label", cell.querySelector(".klacht-toggle").textContent.trim());
    fill(cell);
    resize(0, panel.offsetHeight);
  };

  grid.querySelectorAll(".klacht-expandable").forEach((cell) => {
    cell.querySelector(".klacht-toggle").addEventListener("click", () => (active === cell ? close() : open(cell)));
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && panel) close(true);
  });

  // Keep the panel under the right row when the number of columns changes
  window.addEventListener("resize", () => {
    if (panel && active) place(active);
  });
});

// Close the menu panel on a phone when a link in it is chosen; the browser then follows the link as usual
document.addEventListener("DOMContentLoaded", () => {
  const menu = document.getElementById("offcanvasNavbar");
  if (!menu) return;
  menu.querySelectorAll(".nav-link").forEach((link) => {
    link.addEventListener("click", () => bootstrap.Offcanvas.getInstance(menu)?.hide());
  });

  // Bootstrap puts focus back on the menu button when the panel closes; without preventScroll that
  // would scroll the page back to the top instead of to the chosen section
  document.querySelectorAll(".navbar-toggler").forEach((toggler) => {
    toggler.focus = () => HTMLElement.prototype.focus.call(toggler, { preventScroll: true });
  });
});

// Menu links glide to their section at a calm pace instead of jumping, so the visitor keeps their bearings.
// The browser's own smooth scroll is too fast over a long page. Visitors who prefer reduced motion go there directly.
document.addEventListener("DOMContentLoaded", () => {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  let frame = null;

  const stop = () => {
    if (frame) cancelAnimationFrame(frame);
    frame = null;
  };
  // The visitor takes over as soon as they scroll themselves
  ["wheel", "touchstart", "keydown"].forEach((type) => window.addEventListener(type, stop, { passive: true }));

  const glideTo = (target) => {
    stop();
    const margin = parseFloat(getComputedStyle(target).scrollMarginTop) || 0;
    const maxY = document.documentElement.scrollHeight - window.innerHeight;
    const to = Math.min(maxY, Math.max(0, target.getBoundingClientRect().top + window.scrollY - margin));
    const from = window.scrollY;
    const distance = to - from;
    if (reduceMotion.matches || Math.abs(distance) < 2) {
      window.scrollTo({ top: to, behavior: "instant" });
      return;
    }
    const duration = Math.min(1200, Math.max(500, 400 + Math.abs(distance) * 0.12));
    const start = performance.now();
    const step = (now) => {
      const t = Math.min(1, (now - start) / duration);
      window.scrollTo({ top: from + distance * easeInOut(t), behavior: "instant" });
      frame = t < 1 ? requestAnimationFrame(step) : null;
    };
    frame = requestAnimationFrame(step);
  };

  document.querySelectorAll(".site-nav .nav-link").forEach((link) => {
    link.addEventListener("click", (event) => {
      const url = new URL(link.href);
      const target = url.pathname === location.pathname && url.hash && document.getElementById(url.hash.slice(1));
      if (!target) return;
      event.preventDefault();
      history.pushState(null, "", url.hash);
      glideTo(target);
      // Keyboard and screen reader users continue from the chosen section
      if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
      target.focus({ preventScroll: true });
    });
  });
});

// Show the compact menu bar once the large header menu has scrolled out of view
document.addEventListener("DOMContentLoaded", () => {
  const bar = document.getElementById("stickyNav");
  const headerMenu = document.querySelector("header .site-nav");
  if (!bar || !headerMenu) return;
  new IntersectionObserver(([entry]) => {
    const show = !entry.isIntersecting && entry.boundingClientRect.top < 0;
    bar.classList.toggle("is-visible", show);
    bar.inert = !show;
  }).observe(headerMenu);
});
