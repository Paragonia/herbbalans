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
      // Start fading in just before a section scrolls into view, so there is no empty gap while it waits
      rootMargin: "0px 0px 25% 0px",
      threshold: 0,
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

// Share buttons on a post: "Link kopiëren" copies the post's address. Shown only when the browser can copy.
document.addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll(".btn-share-copy").forEach((button) => {
    if (!navigator.clipboard) return;
    button.hidden = false;
    const label = button.querySelector("span");
    const status = button.closest(".post-share").querySelector('[role="status"]');
    button.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(button.dataset.url);
        label.textContent = "Link gekopieerd";
        status.textContent = "De link naar dit bericht is gekopieerd.";
        setTimeout(() => {
          label.textContent = "Link kopiëren";
          status.textContent = "";
        }, 3000);
      } catch {
        status.textContent = "Kopiëren lukte niet. Kopieer de link uit de adresbalk.";
      }
    });
  });
});
