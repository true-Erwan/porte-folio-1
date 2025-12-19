(() => {
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  const html = document.documentElement;

  // Year
  const yearEl = $("#year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  // Theme
  const themeToggle = $("#themeToggle");
  const getPreferredTheme = () => {
    const saved = localStorage.getItem("theme");
    if (saved === "light" || saved === "dark") return saved;
    return window.matchMedia?.("(prefers-color-scheme: light)")?.matches ? "light" : "dark";
  };
  const applyTheme = (theme) => {
    html.setAttribute("data-theme", theme);
    if (themeToggle) themeToggle.setAttribute("aria-pressed", theme === "dark" ? "true" : "false");
  };
  applyTheme(getPreferredTheme());
  themeToggle?.addEventListener("click", () => {
    const current = html.getAttribute("data-theme") || "dark";
    const next = current === "dark" ? "light" : "dark";
    localStorage.setItem("theme", next);
    applyTheme(next);
  });

  // Mobile menu
  const burger = $("#burger");
  const mobileMenu = $("#mobileMenu");
  const closeMobileMenu = () => {
    if (!mobileMenu || !burger) return;
    mobileMenu.hidden = true;
    burger.setAttribute("aria-expanded", "false");
  };
  burger?.addEventListener("click", () => {
    if (!mobileMenu || !burger) return;
    const isOpen = mobileMenu.hidden === false;
    mobileMenu.hidden = isOpen;
    burger.setAttribute("aria-expanded", isOpen ? "false" : "true");
  });
  $$(".mobileMenu__link").forEach((a) => a.addEventListener("click", closeMobileMenu));

  // Copy helpers + toast
  const toast = $("#toast");
  let toastTimer = null;
  const showToast = (msg) => {
    if (!toast) return;
    toast.textContent = msg;
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => (toast.hidden = true), 1400);
  };
  const copyText = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      showToast("Copié.");
    } catch {
      // Fallback
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "true");
      ta.style.position = "fixed";
      ta.style.top = "-1000px";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
      showToast("Copié.");
    }
  };
  $$("[data-copy]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const val = btn.getAttribute("data-copy");
      if (val) copyText(val);
    });
  });

  // Filter chips (skills + projects)
  const chips = $$(".chip");
  const skills = $$(".skill");
  const projects = $$(".project");
  const setFilter = (filter) => {
    chips.forEach((c) => c.classList.toggle("is-active", c.getAttribute("data-filter") === filter));

    const matches = (el) => {
      if (filter === "all") return true;
      const tags = (el.getAttribute("data-tags") || "").split(",").map((t) => t.trim());
      return tags.includes(filter);
    };

    skills.forEach((s) => s.classList.toggle("is-dim", !matches(s)));
    projects.forEach((p) => p.classList.toggle("is-dim", !matches(p)));
  };
  chips.forEach((chip) => {
    chip.addEventListener("click", () => {
      const filter = chip.getAttribute("data-filter") || "all";
      setFilter(filter);
    });
  });
  setFilter("all");

  // Highlight "risk" from project CTA
  $$("[data-focus='risk']").forEach((btn) => {
    btn.addEventListener("click", () => {
      setFilter("trading");
      const riskCard = $(".skill[data-skill='risk']");
      if (!riskCard) return;
      riskCard.scrollIntoView({ behavior: "smooth", block: "center" });
      riskCard.classList.add("is-focus");
      setTimeout(() => riskCard.classList.remove("is-focus"), 1300);
    });
  });

  // Modal
  const modal = $("#modal");
  const modalBody = $("#modalBody");
  const modalTitle = $("#modalTitle");
  let lastFocused = null;

  const MODAL_CONTENT = {
    axia: {
      title: "Axia — Bot de trading",
      body: `
        <h4>Objectif</h4>
        <p>Automatiser une exécution disciplinée avec des règles claires, une gestion du risque stricte et un suivi des performances.</p>
        <h4>Ce que j’apporte</h4>
        <ul>
          <li>Structure du process (règles, garde-fous, checklists)</li>
          <li>Monitoring & revue (journal, erreurs récurrentes, KPIs)</li>
          <li>Amélioration continue (itérations contrôlées)</li>
        </ul>
        <p class="muted">Note: aucune promesse de performance. Axia vise la robustesse et la discipline.</p>
      `,
    },
    journal: {
      title: "Journal de trading (template KPI)",
      body: `
        <h4>Pourquoi</h4>
        <p>Transformer l’exécution en données: qualité de décision, erreurs, contexte, et résultats.</p>
        <h4>KPIs possibles</h4>
        <ul>
          <li>Winrate, R:R moyen, expectancy</li>
          <li>Erreurs d’exécution (FOMO, overtrade, plan non respecté)</li>
          <li>Contexte (session, news, volatilité)</li>
        </ul>
      `,
    },
    workflow: {
      title: "Mini-système de workflow",
      body: `
        <h4>Cadre simple</h4>
        <ul>
          <li>Objectifs hebdo → tâches → exécution → revue</li>
          <li>Priorisation (impact/effort) et documentation</li>
          <li>Itération courte pour garder un système propre</li>
        </ul>
        <p class="muted">Utile pour garder une trajectoire claire (études, trading, produit).</p>
      `,
    },
  };

  const openModal = (key) => {
    if (!modal || !modalBody || !modalTitle) return;
    const content = MODAL_CONTENT[key];
    if (!content) return;
    lastFocused = document.activeElement;
    modalTitle.textContent = content.title;
    modalBody.innerHTML = content.body;
    modal.hidden = false;
    document.body.style.overflow = "hidden";
    const closeBtn = $("[data-close-modal]", modal);
    closeBtn?.focus();
  };

  const closeModal = () => {
    if (!modal) return;
    modal.hidden = true;
    document.body.style.overflow = "";
    if (lastFocused && typeof lastFocused.focus === "function") lastFocused.focus();
  };

  $$(".js-open-modal").forEach((btn) => {
    btn.addEventListener("click", () => {
      const key = btn.getAttribute("data-modal");
      if (key) openModal(key);
    });
  });
  $("#openAxia")?.addEventListener("click", () => openModal("axia"));

  $$("[data-close-modal]").forEach((el) => el.addEventListener("click", closeModal));
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modal && modal.hidden === false) closeModal();
  });

  // Scroll spy (desktop nav)
  const navLinks = $$(".nav__link");
  const sections = navLinks
    .map((a) => $(a.getAttribute("href")))
    .filter(Boolean);

  if ("IntersectionObserver" in window && sections.length) {
    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((en) => en.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (!visible) return;
        const id = visible.target.getAttribute("id");
        navLinks.forEach((a) => {
          const match = a.getAttribute("href") === `#${id}`;
          if (match) a.setAttribute("aria-current", "page");
          else a.removeAttribute("aria-current");
        });
      },
      { rootMargin: "-30% 0px -60% 0px", threshold: [0.12, 0.2, 0.35, 0.5] }
    );
    sections.forEach((s) => io.observe(s));
  }

  // Contact form: copy a ready-to-send message
  const contactForm = $("#contactForm");
  contactForm?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const fd = new FormData(contactForm);
    const name = String(fd.get("name") || "").trim();
    const message = String(fd.get("message") || "").trim();
    if (!message && !name) {
      showToast("Ajoute au moins un nom ou un message.");
      return;
    }
    const payload =
      `Bonjour Erwan,\n\n` +
      (name ? `Je m’appelle ${name}.\n\n` : "") +
      (message ? `${message}\n\n` : "") +
      `—\nEnvoyé depuis ton portfolio`;
    await copyText(payload);
    showToast("Message copié. Colle-le dans ton email.");
  });
})();


