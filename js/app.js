(() => {
  let DATA = window.PORTFOLIO_DATA;
  let GITHUB_USER = DATA.githubUsername || "AbelDM";
  let currentLang = localStorage.getItem("abeldm-lang") || "es";
  if (!window.I18N?.[currentLang]) currentLang = "es";

  const LANG_COLORS = {
    PHP: "#4F5D95",
    Python: "#3572A5",
    JavaScript: "#D4A72C",
    TypeScript: "#3178C6",
    Dart: "#00B4AB",
    HTML: "#E34C26",
    CSS: "#563D7C",
    Java: "#B07219",
    "C++": "#F34B7D"
  };

  /* Brand colors & Simple Icons slugs matching "My stack technologies" */
  const TECH_BADGES = {
    javascript: { bg: "#323330", icon: "javascript", color: "F7DF1E" },
    typescript: { bg: "#007ACC", icon: "typescript" },
    react: { bg: "#20232A", icon: "react", color: "61DAFB" },
    html5: { bg: "#E34F26", icon: "html5" },
    css3: { bg: "#1572B6", icon: "css3" },
    bootstrap: { bg: "#563D7C", icon: "bootstrap" },
    jquery: { bg: "#0769AD", icon: "jquery" },
    python: { bg: "#3776AB", icon: "python" },
    php: { bg: "#777BB4", icon: "php" },
    "node.js": { bg: "#339933", icon: "nodedotjs" },
    java: { bg: "#B07219", icon: "openjdk" },
    django: { bg: "#092E20", icon: "django" },
    "django rest": { bg: "#A30000", icon: "django" },
    flask: { bg: "#1F2937", icon: "flask" },
    laravel: { bg: "#FF2D20", icon: "laravel" },
    r: { bg: "#276DC3", icon: "r" },
    "wordpress plugins": { bg: "#21759B", icon: "wordpress" },
    wordpress: { bg: "#21759B", icon: "wordpress" },
    "flutter / dart": { bg: "#02569B", icon: "flutter" },
    flutter: { bg: "#02569B", icon: "flutter" },
    dart: { bg: "#0175C2", icon: "dart" },
    "python desktop": { bg: "#2B5B84", icon: "python" },
    "seo técnico": { bg: "#0F766E", icon: "googlesearchconsole" },
    postgresql: { bg: "#316192", icon: "postgresql" },
    mysql: { bg: "#00618A", icon: "mysql" },
    "sql server": { bg: "#CC2927", icon: "microsoftsqlserver" },
    oracle: { bg: "#C74634", icon: "oracle" },
    sqlite: { bg: "#07405E", icon: "sqlite" },
    mongodb: { bg: "#13AA52", icon: "mongodb" },
    "git & github": { bg: "#E44C30", icon: "git" },
    git: { bg: "#E44C30", icon: "git" },
    docker: { bg: "#2496ED", icon: "docker" },
    "linux / ubuntu": { bg: "#E95420", icon: "ubuntu" },
    linux: { bg: "#333333", icon: "linux" },
    jira: { bg: "#0052CC", icon: "jira" },
    trello: { bg: "#0079BF", icon: "trello" },
    bitbucket: { bg: "#0052CC", icon: "bitbucket" },
    sentry: { bg: "#362D59", icon: "sentry" },
    arduino: { bg: "#00979D", icon: "arduino" }
  };

  let allRepos = [...(DATA.fallbackRepos || [])];
  let activeFilter = "featured";
  let searchQuery = "";
  let showAllLimit = 6;
  let isLiveSynced = false;

  function t(key) {
    const dict = window.I18N?.[currentLang] || window.I18N?.es || {};
    return dict[key] ?? window.I18N?.es?.[key] ?? key;
  }

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  /* ------------------------------------------------------------------
     Language Switcher (ES / EN / PT / IT)
  ------------------------------------------------------------------ */
  function applyTranslations() {
    document.documentElement.lang = currentLang;

    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      const val = t(key);
      if (typeof val === "string") el.textContent = val;
    });

    const searchInput = document.getElementById("project-search");
    if (searchInput) searchInput.placeholder = t("searchPlaceholder");

    const nameIn = document.getElementById("contact-name");
    const subjIn = document.getElementById("contact-subject");
    const msgIn = document.getElementById("contact-message");
    if (nameIn) nameIn.placeholder = t("formNamePh");
    if (subjIn) subjIn.placeholder = t("formSubjectPh");
    if (msgIn) msgIn.placeholder = t("formMessagePh");

    const langCodeEl = document.getElementById("lang-current-code");
    const langFlagEl = document.getElementById("lang-current-flag");
    if (langCodeEl) langCodeEl.textContent = currentLang.toUpperCase();

    document.querySelectorAll(".lang-option").forEach((btn) => {
      const isMatch = btn.dataset.lang === currentLang;
      btn.classList.toggle("is-active", isMatch);
      if (isMatch && langFlagEl) {
        const svg = btn.querySelector("svg");
        if (svg) langFlagEl.innerHTML = svg.outerHTML;
      }
    });

    const syncText = document.getElementById("github-sync-text");
    if (syncText) {
      syncText.textContent = isLiveSynced ? t("projectsSyncLive") : t("projectsSyncDefault");
    }

    renderProfileAndAbout();
    renderServices();
    renderExperience();
    renderEducationAndCertifications();
    renderProjects();
  }

  const langDropBtn = document.getElementById("lang-dropdown-btn");
  const langDropMenu = document.getElementById("lang-dropdown-menu");

  function closeLangDropdown() {
    if (!langDropMenu) return;
    langDropMenu.hidden = true;
    langDropBtn?.setAttribute("aria-expanded", "false");
  }

  langDropBtn?.addEventListener("click", (e) => {
    e.stopPropagation();
    const nextHidden = !langDropMenu.hidden;
    langDropMenu.hidden = nextHidden;
    langDropBtn.setAttribute("aria-expanded", String(!nextHidden));
  });

  document.addEventListener("click", (e) => {
    if (langDropMenu && !langDropMenu.hidden && !e.target.closest(".lang-dropdown")) {
      closeLangDropdown();
    }
  });

  document.querySelectorAll(".lang-option").forEach((btn) => {
    btn.addEventListener("click", () => {
      const next = btn.dataset.lang;
      if (!window.I18N?.[next]) return;
      currentLang = next;
      localStorage.setItem("abeldm-lang", currentLang);
      closeLangDropdown();
      applyTranslations();
    });
  });

  /* ------------------------------------------------------------------
     Theme Management (LinkedIn Light Default + Dark Toggle)
  ------------------------------------------------------------------ */
  const root = document.documentElement;
  const themeToggleBtn = document.getElementById("theme-toggle");

  function getPreferredTheme() {
    const saved = localStorage.getItem("abeldm-li-theme");
    if (saved === "dark" || saved === "light") return saved;
    return "light";
  }

  function applyTheme(theme) {
    if (theme === "dark") root.setAttribute("data-theme", "dark");
    else root.removeAttribute("data-theme");
    localStorage.setItem("abeldm-li-theme", theme);

    if (themeToggleBtn) {
      themeToggleBtn.setAttribute(
        "aria-label",
        theme === "dark" ? "Cambiar a modo claro" : "Cambiar a modo oscuro"
      );
      themeToggleBtn.innerHTML =
        theme === "dark"
          ? `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>`
          : `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>`;
    }
  }

  applyTheme(getPreferredTheme());
  themeToggleBtn?.addEventListener("click", () => {
    const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    applyTheme(next);
  });

  /* ------------------------------------------------------------------
     Mobile Drawer
  ------------------------------------------------------------------ */
  const mobileMenuBtn = document.getElementById("mobile-menu-btn");
  const mobileNav = document.getElementById("nav-mobile");

  function closeMobileMenu() {
    mobileNav?.classList.remove("is-open");
    mobileMenuBtn?.setAttribute("aria-expanded", "false");
  }

  mobileMenuBtn?.addEventListener("click", () => {
    const isOpen = mobileNav.classList.toggle("is-open");
    mobileMenuBtn.setAttribute("aria-expanded", String(isOpen));
  });

  mobileNav?.querySelectorAll("a, button").forEach((el) => {
    el.addEventListener("click", closeMobileMenu);
  });

  /* ------------------------------------------------------------------
     About / Services / GitHub Stats Tabs
  ------------------------------------------------------------------ */
  function setAboutTab(target) {
    document.querySelectorAll("[data-about-tab]").forEach((b) => {
      b.classList.toggle("is-active", b.dataset.aboutTab === target);
    });
    const bioPanel = document.getElementById("about-tab-bio");
    const srvPanel = document.getElementById("about-tab-services");
    const statsPanel = document.getElementById("about-tab-stats");
    if (bioPanel) bioPanel.hidden = target !== "bio";
    if (srvPanel) srvPanel.hidden = target !== "services";
    if (statsPanel) statsPanel.hidden = target !== "stats";
  }

  document.querySelectorAll("[data-about-tab]").forEach((btn) => {
    btn.addEventListener("click", () => setAboutTab(btn.dataset.aboutTab));
  });

  document.querySelectorAll('a[href="#servicios"]').forEach((link) => {
    link.addEventListener("click", (e) => {
      e.preventDefault();
      setAboutTab("services");
      document.getElementById("acerca")?.scrollIntoView({ behavior: "smooth" });
    });
  });

  /* ------------------------------------------------------------------
     Contact Popup Modal & Media / Project Detail Lightbox Modal
  ------------------------------------------------------------------ */
  const contactModal = document.getElementById("contact-modal");
  const mediaModal = document.getElementById("media-modal");
  const mediaStage = document.getElementById("media-stage");
  const mediaModalTitle = document.getElementById("media-modal-title");
  const mediaProjectInfo = document.getElementById("media-project-info");

  function openContactModal() {
    if (!contactModal) return;
    contactModal.hidden = false;
    document.getElementById("contact-name")?.focus();
  }

  function closeContactModal() {
    if (contactModal) contactModal.hidden = true;
  }

  function getYouTubeId(url) {
    const match = String(url || "").match(
      /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/
    );
    return match ? match[1] : null;
  }

  function isVideoFile(url) {
    return /\.(mp4|webm|ogg)(\?.*)?$/i.test(String(url || ""));
  }

  function isPdfFile(url) {
    return /\.pdf(\?.*)?$/i.test(String(url || ""));
  }

  function openMediaModal(title, url, projectObj = null) {
    if (!mediaModal || !mediaStage) return;
    if (mediaModalTitle) mediaModalTitle.textContent = title || t("btnViewMedia");

    const openTabLink = document.getElementById("media-open-tab");
    if (openTabLink) {
      openTabLink.href = url || "#";
      openTabLink.hidden = !url || Boolean(projectObj);
    }

    if (url && url.trim()) {
      mediaStage.hidden = false;
      const ytId = getYouTubeId(url);
      if (ytId) {
        mediaStage.innerHTML = `<iframe src="https://www.youtube.com/embed/${escapeHtml(ytId)}?autoplay=1" title="${escapeHtml(title)}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>`;
      } else if (isPdfFile(url)) {
        mediaStage.innerHTML = `<iframe class="pdf-frame" src="${escapeHtml(url)}" title="${escapeHtml(title)}"></iframe>`;
      } else if (isVideoFile(url)) {
        mediaStage.innerHTML = `<video src="${escapeHtml(url)}" controls autoplay playsinline></video>`;
      } else {
        mediaStage.innerHTML = `<img src="${escapeHtml(url)}" alt="${escapeHtml(title)}" />`;
      }
    } else {
      mediaStage.hidden = true;
      mediaStage.innerHTML = "";
    }

    if (mediaProjectInfo) {
      if (projectObj) {
        const lang = projectObj.language || "Código";
        const color = LANG_COLORS[projectObj.language] || "#64748b";
        const desc =
          projectObj.description && projectObj.description.trim()
            ? projectObj.description
            : "Proyecto desarrollado por Abel DM.";
        const hasDemo = projectObj.homepage && projectObj.homepage.startsWith("http");
        const hasCode = projectObj.html_url && projectObj.html_url.startsWith("http");
        const waNum = DATA.profile?.whatsappNumber || "51994447715";
        const waUrl = `https://wa.me/${waNum}?text=${encodeURIComponent(`Hola Abel, vi tu proyecto "${projectObj.name}" y me gustaría saber más.`)}`;

        mediaProjectInfo.hidden = false;
        mediaProjectInfo.innerHTML = `
          <div class="modal-project-meta">
            <span class="project-lang">
              <span class="lang-dot" style="background-color:${color}"></span>
              ${escapeHtml(lang)}
            </span>
            ${projectObj.updated_at ? `<span>· ${escapeHtml(formatDateShort(projectObj.updated_at, projectObj.isCustom))}</span>` : ""}
          </div>
          <p class="modal-project-desc">${escapeHtml(desc)}</p>
          <div class="modal-project-actions">
            ${
              hasDemo
                ? `<a class="btn btn-primary" href="${escapeHtml(projectObj.homepage)}" target="_blank" rel="noopener noreferrer">Ver Demo ↗</a>`
                : ""
            }
            ${
              hasCode
                ? `<a class="btn btn-outline-primary" href="${escapeHtml(projectObj.html_url)}" target="_blank" rel="noopener noreferrer">Ver en GitHub ↗</a>`
                : ""
            }
            <a class="btn btn-whatsapp" href="${escapeHtml(waUrl)}" target="_blank" rel="noopener noreferrer">Consultar por WhatsApp ↗</a>
          </div>
        `;
      } else {
        mediaProjectInfo.hidden = true;
        mediaProjectInfo.innerHTML = "";
      }
    }

    mediaModal.hidden = false;
  }

  function closeMediaModal() {
    if (!mediaModal) return;
    mediaModal.hidden = true;
    if (mediaStage) mediaStage.innerHTML = "";
    if (mediaProjectInfo) {
      mediaProjectInfo.hidden = true;
      mediaProjectInfo.innerHTML = "";
    }
  }

  document.querySelectorAll("[data-open-contact]").forEach((el) => {
    el.addEventListener("click", (e) => {
      e.preventDefault();
      openContactModal();
    });
  });

  document.getElementById("contact-modal-close")?.addEventListener("click", closeContactModal);
  contactModal?.addEventListener("click", (e) => {
    if (e.target === contactModal) closeContactModal();
  });

  document.getElementById("media-modal-close")?.addEventListener("click", closeMediaModal);
  mediaModal?.addEventListener("click", (e) => {
    if (e.target === mediaModal) closeMediaModal();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeContactModal();
      closeMediaModal();
    }
  });

  /* ------------------------------------------------------------------
     Toast Helper
  ------------------------------------------------------------------ */
  const toastEl = document.getElementById("toast");
  let toastTimer = null;

  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("is-visible"), 2600);
  }

  /* ------------------------------------------------------------------
     Render Dynamic Profile, About, Banner & CV
  ------------------------------------------------------------------ */
  function renderProfileAndAbout() {
    const p = DATA.profile || {};
    GITHUB_USER = DATA.githubUsername || "AbelDM";

    const nameEl = document.getElementById("hero-name");
    const roleEl = document.getElementById("hero-role");
    const locEl = document.getElementById("profile-location-text");
    const avatarEl = document.getElementById("profile-avatar");
    const statPlugins = document.getElementById("stat-plugins");
    const openBox = document.getElementById("open-to-work-box");
    const heroCvBtn = document.getElementById("hero-cv-btn");
    const sideCvLink = document.getElementById("side-cv-link");

    if (nameEl && p.name) nameEl.textContent = p.name;
    if (roleEl) {
      roleEl.textContent = currentLang === "es" && p.role ? p.role : t("headline");
    }
    if (locEl && p.location) locEl.textContent = p.location;
    if (avatarEl && p.avatarUrl) avatarEl.src = p.avatarUrl;

    const bannerBox = document.getElementById("profile-banner");
    const bannerImg = document.getElementById("profile-banner-img");
    const bannerCaption = document.getElementById("banner-caption");
    const hasBanner = Boolean(p.bannerUrl && p.bannerUrl.trim());
    if (bannerImg && bannerBox) {
      if (hasBanner) {
        bannerImg.src = p.bannerUrl.trim();
        bannerImg.hidden = false;
        bannerBox.classList.add("has-image");
        if (bannerCaption) bannerCaption.hidden = true;
      } else {
        bannerImg.hidden = true;
        bannerBox.classList.remove("has-image");
        if (bannerCaption) bannerCaption.hidden = false;
      }
    }

    if (statPlugins && p.pluginsCount) statPlugins.textContent = p.pluginsCount;
    if (openBox) openBox.hidden = p.openToWork === false;

    const hasCv = Boolean(p.cvUrl && p.cvUrl.trim());
    if (heroCvBtn) {
      heroCvBtn.hidden = !hasCv;
      if (hasCv) heroCvBtn.href = p.cvUrl.trim();
    }
    if (sideCvLink) {
      sideCvLink.hidden = !hasCv;
      if (hasCv) sideCvLink.href = p.cvUrl.trim();
    }

    if (p.whatsappNumber) {
      const waBase = `https://wa.me/${p.whatsappNumber}`;
      const waHero = document.getElementById("hero-whatsapp-cta");
      const waCard = document.getElementById("contact-whatsapp-card");
      const waFab = document.getElementById("whatsapp-fab");
      const sideWa = document.getElementById("side-wa-value");

      if (waHero) waHero.href = `${waBase}?text=${encodeURIComponent("Hola Abel, vi tu perfil y me gustaría conversar contigo.")}`;
      if (waCard) waCard.href = `${waBase}?text=${encodeURIComponent("Hola Abel, te contacto desde tu sitio web.")}`;
      if (waFab) waFab.href = `${waBase}?text=${encodeURIComponent("Hola Abel, te escribo desde tu sitio web.")}`;
      if (sideWa && p.whatsappDisplay) sideWa.textContent = p.whatsappDisplay;
    }

    if (p.linkedinUrl) {
      ["hero-linkedin-cta", "exp-linkedin-link", "contact-linkedin-card"].forEach((id) => {
        const el = document.getElementById(id);
        if (el) el.href = p.linkedinUrl;
      });
    }

    if (p.githubUrl) {
      ["hero-github-cta", "contact-github-card"].forEach((id) => {
        const el = document.getElementById(id);
        if (el) el.href = p.githubUrl;
      });
    }

    if (p.email) {
      const sideEmail = document.getElementById("side-email-value");
      const mailtoBtn = document.getElementById("contact-email-mailto");
      if (sideEmail) sideEmail.textContent = p.email;
      if (mailtoBtn) mailtoBtn.href = `mailto:${p.email}`;
    }

    const aboutEl = document.getElementById("about-paragraphs");
    const translatedAbout = window.I18N?.[currentLang]?.aboutParagraphs;
    const paragraphs = Array.isArray(translatedAbout) && translatedAbout.length > 0
      ? translatedAbout
      : p.aboutParagraphs || [];
    if (aboutEl && paragraphs.length > 0) {
      aboutEl.innerHTML = paragraphs.map((txt) => `<p>${escapeHtml(txt)}</p>`).join("");
    }

    const focusIcons = [
      `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect width="18" height="12" x="3" y="4" rx="2"/><line x1="2" y1="20" x2="22" y2="20"/></svg>`,
      `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22v-5"/><path d="M9 8V2"/><path d="M15 8V2"/><path d="M18 8v5a4 4 0 0 1-4 4h-4a4 4 0 0 1-4-4V8Z"/></svg>`,
      `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14a9 3 0 0 0 18 0V5"/><path d="M3 12a9 3 0 0 0 18 0"/></svg>`
    ];

    const focusEl = document.getElementById("focus-list");
    if (focusEl && Array.isArray(p.focusItems) && p.focusItems.length > 0) {
      focusEl.innerHTML = p.focusItems
        .map(
          (item, i) => `
          <div class="focus-card">
            <span class="focus-icon" aria-hidden="true">${focusIcons[i % focusIcons.length]}</span>
            <div>
              <p class="focus-item-title">${escapeHtml(item.key)}</p>
              <p class="focus-item-desc">${escapeHtml(item.value)}</p>
            </div>
          </div>`
        )
        .join("");
    }
  }

  /* ------------------------------------------------------------------
     Render Experience, Education & Certifications (Visual Timelines)
  ------------------------------------------------------------------ */
  function getInitials(text) {
    const words = String(text || "AD")
      .replace(/[^a-zA-ZÀ-ÿ0-9\s]/g, "")
      .trim()
      .split(/\s+/)
      .filter(Boolean);
    if (words.length >= 2) return (words[0][0] + words[1][0]).toUpperCase();
    return (words[0] || "AD").slice(0, 2).toUpperCase();
  }

  const SERVICE_ICONS = {
    wordpress: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22v-5"/><path d="M9 8V2"/><path d="M15 8V2"/><path d="M18 8v5a4 4 0 0 1-4 4h-4a4 4 0 0 1-4-4V8Z"/></svg>`,
    web: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect width="18" height="12" x="3" y="4" rx="2"/><line x1="2" y1="20" x2="22" y2="20"/></svg>`,
    mobile: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect width="12" height="20" x="6" y="2" rx="2"/><line x1="12" y1="18" x2="12.01" y2="18"/></svg>`,
    data: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14a9 3 0 0 0 18 0V5"/><path d="M3 12a9 3 0 0 0 18 0"/></svg>`,
    default: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>`
  };

  function renderServices() {
    const grid = document.getElementById("services-grid");
    const section = document.getElementById("servicios");
    if (!grid) return;

    const services = DATA.services || [];
    if (section) section.hidden = services.length === 0;
    if (services.length === 0) return;

    const waNum = DATA.profile?.whatsappNumber || "51994447715";

    grid.innerHTML = services
      .map((srv) => {
        const iconSvg = SERVICE_ICONS[srv.icon] || SERVICE_ICONS.default;
        const msg = `Hola Abel, estoy interesado en tu servicio: ${srv.title}.`;
        const waHref = `https://wa.me/${waNum}?text=${encodeURIComponent(msg)}`;
        return `
        <article class="service-card">
          <div>
            <div class="service-head">
              <span class="service-icon" aria-hidden="true">${iconSvg}</span>
              <h3 class="service-title">${escapeHtml(srv.title)}</h3>
            </div>
            <p class="service-desc">${escapeHtml(srv.description)}</p>
          </div>
          <div class="service-footer">
            <a class="project-link" href="${escapeHtml(waHref)}" target="_blank" rel="noopener noreferrer">${escapeHtml(t("btnQuoteService"))}</a>
          </div>
        </article>`;
      })
      .join("");
  }

  const DOC_ICON_SVG = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>`;

  function renderExperience() {
    const container = document.getElementById("experience-timeline");
    if (!container) return;

    container.innerHTML = (DATA.experience || [])
      .map(
        (item) => `
      <article class="timeline-entry">
        <span class="timeline-dot" aria-hidden="true"></span>
        <div class="exp-logo" aria-hidden="true">${escapeHtml(getInitials(item.organization || item.role))}</div>
        <div>
          <div class="timeline-head">
            <h3 class="exp-role">${escapeHtml(item.role)}</h3>
            <span class="timeline-period-pill">${escapeHtml(item.period)}</span>
          </div>
          <p class="exp-org">${escapeHtml(item.organization)}</p>
          <p class="exp-desc">${escapeHtml(item.description)}</p>
          ${
            Array.isArray(item.tags) && item.tags.length > 0
              ? `<p class="exp-skills"><strong>${escapeHtml(t("skillsLabel"))}</strong> ${escapeHtml(item.tags.join(" · "))}</p>`
              : ""
          }
          ${
            item.documentUrl && item.documentUrl.trim()
              ? `<button class="doc-proof-btn" type="button" data-doc-url="${escapeHtml(item.documentUrl.trim())}" data-doc-title="${escapeHtml(item.role)}">${DOC_ICON_SVG}<span>${escapeHtml(t("btnViewDoc"))}</span></button>`
              : ""
          }
        </div>
      </article>`
      )
      .join("");

    container.querySelectorAll("[data-doc-url]").forEach((btn) => {
      btn.addEventListener("click", () => openMediaModal(btn.dataset.docTitle, btn.dataset.docUrl));
    });
  }

  function renderEducationAndCertifications() {
    const eduEl = document.getElementById("education-list");
    if (eduEl) {
      eduEl.innerHTML = (DATA.education || [])
        .map(
          (item) => `
        <article class="timeline-entry">
          <span class="timeline-dot" aria-hidden="true"></span>
          <div class="exp-logo" aria-hidden="true">${escapeHtml(getInitials(item.institution || item.degree))}</div>
          <div>
            <div class="timeline-head">
              <h3 class="exp-role">${escapeHtml(item.institution)}</h3>
              <span class="timeline-period-pill">${escapeHtml(item.period)}</span>
            </div>
            <p class="exp-org">${escapeHtml(item.degree)}</p>
            ${item.details ? `<p class="exp-desc">${escapeHtml(item.details)}</p>` : ""}
            ${
              item.documentUrl && item.documentUrl.trim()
                ? `<button class="doc-proof-btn" type="button" data-doc-url="${escapeHtml(item.documentUrl.trim())}" data-doc-title="${escapeHtml(item.degree || item.institution)}">${DOC_ICON_SVG}<span>${escapeHtml(t("btnViewDoc"))}</span></button>`
                : ""
            }
          </div>
        </article>`
        )
        .join("");

      eduEl.querySelectorAll("[data-doc-url]").forEach((btn) => {
        btn.addEventListener("click", () => openMediaModal(btn.dataset.docTitle, btn.dataset.docUrl));
      });
    }

    const certEl = document.getElementById("certifications-grid");
    if (certEl) {
      certEl.innerHTML = (DATA.certifications || [])
        .map((cert) => {
          const hasDoc = Boolean(cert.documentUrl && cert.documentUrl.trim());
          const hasUrl = cert.credentialUrl && cert.credentialUrl.startsWith("http");
          return `
          <article class="cert-item">
            <span class="cert-icon" aria-hidden="true">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="6"/><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"/></svg>
            </span>
            <div style="min-width:0;">
              <h4 class="cert-name">${escapeHtml(cert.name)}</h4>
              <p class="cert-issuer">${escapeHtml(cert.issuer || "Certificación")}</p>
              <div class="cert-meta">
                ${cert.date ? `<span>${escapeHtml(cert.date)}</span>` : ""}
                ${
                  hasDoc
                    ? `<button class="doc-proof-btn" style="margin-top:0.2rem;" type="button" data-doc-url="${escapeHtml(cert.documentUrl.trim())}" data-doc-title="${escapeHtml(cert.name)}">${DOC_ICON_SVG}<span>${escapeHtml(t("btnViewCert"))}</span></button>`
                    : hasUrl
                    ? `<a class="project-link" href="${escapeHtml(cert.credentialUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(t("showCredential"))}</a>`
                    : ""
                }
              </div>
            </div>
          </article>`;
        })
        .join("");

      certEl.querySelectorAll("[data-doc-url]").forEach((btn) => {
        btn.addEventListener("click", () => openMediaModal(btn.dataset.docTitle, btn.dataset.docUrl));
      });
    }
  }

  /* ------------------------------------------------------------------
     Render Graphical Skills (My Stack Technologies Badges)
  ------------------------------------------------------------------ */
  function renderSkills() {
    const container = document.getElementById("skills-grid");
    if (!container) return;

    container.innerHTML = (DATA.skills || [])
      .map(
        (group) => `
      <div class="skill-group-row">
        <h3 class="skill-group-name">${escapeHtml(group.category)}</h3>
        <ul class="skill-badges">
          ${(group.items || [])
            .map((skill) => {
              const meta = TECH_BADGES[skill.toLowerCase()] || { bg: "#334155", icon: null };
              const iconColor = meta.color || "ffffff";
              const iconHtml = meta.icon
                ? `<img class="skill-badge-icon" src="https://cdn.simpleicons.org/${meta.icon}/${iconColor}" alt="" loading="lazy" onerror="this.style.display='none'" />`
                : "";
              return `<li class="skill-badge" style="background-color:${meta.bg};">${iconHtml}<span>${escapeHtml(skill)}</span></li>`;
            })
            .join("")}
        </ul>
      </div>`
      )
      .join("");
  }

  /* ------------------------------------------------------------------
     GitHub Language Bar
  ------------------------------------------------------------------ */
  function renderLanguageBreakdown(repos) {
    const barEl = document.getElementById("github-lang-bar");
    const legendEl = document.getElementById("github-lang-legend");
    if (!barEl || !legendEl) return;

    const counts = {};
    let total = 0;

    repos.forEach((repo) => {
      if (!repo.fork && repo.language) {
        counts[repo.language] = (counts[repo.language] || 0) + 1;
        total += 1;
      }
    });

    if (total === 0) return;

    const sorted = Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6);

    const topTotal = sorted.reduce((acc, [, count]) => acc + count, 0);

    barEl.innerHTML = sorted
      .map(([lang, count]) => {
        const pct = ((count / topTotal) * 100).toFixed(1);
        const color = LANG_COLORS[lang] || "#64748b";
        return `<span class="lang-bar-segment" style="width:${pct}%;background-color:${color}" title="${escapeHtml(lang)}: ${pct}%"></span>`;
      })
      .join("");

    legendEl.innerHTML = sorted
      .map(([lang, count]) => {
        const pct = Math.round((count / topTotal) * 100);
        const color = LANG_COLORS[lang] || "#64748b";
        return `
        <li class="lang-legend-item">
          <span class="lang-dot" style="background-color:${color}"></span>
          <span>${escapeHtml(lang)} (${pct}%)</span>
        </li>`;
      })
      .join("");
  }

  /* ------------------------------------------------------------------
     Projects (Custom + Live GitHub Repos + Image/Video Lightbox)
  ------------------------------------------------------------------ */
  function formatDateShort(isoString, isCustom = false) {
    if (!isoString) return "";
    const trimmed = String(isoString).trim();
    if (/^\d{2}\/\d{2}\/\d{2}$/.test(trimmed)) return trimmed;

    if (isCustom) {
      const isoMatch = trimmed.match(/^(\d{4})-(\d{2})(?:-(\d{2}))?/);
      if (isoMatch) {
        const yy = isoMatch[1].slice(-2);
        const mm = isoMatch[2];
        const dd = isoMatch[3] || "01";
        return `${dd}/${mm}/${yy}`;
      }
      return trimmed;
    }

    const date = new Date(trimmed);
    if (Number.isNaN(date.getTime())) return trimmed;
    const localeMap = { es: "es-PE", en: "en-US", pt: "pt-BR", it: "it-IT" };
    return date.toLocaleDateString(localeMap[currentLang] || "es-PE", { month: "short", year: "numeric" });
  }

  function getCombinedRepos() {
    const custom = (DATA.customProjects || []).map((c) => ({
      name: c.name,
      description: c.description,
      html_url: c.url || "",
      homepage: c.demoUrl || "",
      mediaUrl: c.mediaUrl || "",
      language: c.language || "Web",
      stargazers_count: 0,
      fork: false,
      updated_at: c.date || "",
      isCustom: true
    }));
    return [...custom, ...allRepos];
  }

  function matchesCategory(repo, filter) {
    const lang = (repo.language || "").toLowerCase();
    const name = (repo.name || "").toLowerCase();
    const desc = (repo.description || "").toLowerCase();

    if (filter === "featured") return repo.isCustom || (DATA.featuredRepoNames || []).includes(repo.name);
    if (filter === "all") return true;
    if (filter === "wordpress") return lang === "php" || name.includes("wp") || desc.includes("wordpress");
    if (filter === "web") return ["javascript", "typescript", "html", "css", "web"].includes(lang);
    if (filter === "python") return lang === "python";
    if (filter === "mobile") return lang === "dart" || lang === "flutter" || desc.includes("móvil") || desc.includes("android");
    return true;
  }

  function getFilteredRepos() {
    const nonForks = getCombinedRepos().filter(
      (r) => !r.fork && r.name !== GITHUB_USER && r.name !== "inicio"
    );

    let list = nonForks.filter((repo) => matchesCategory(repo, activeFilter));

    if (activeFilter === "featured" && list.length > 0) {
      const order = DATA.featuredRepoNames || [];
      list.sort((a, b) => {
        if (a.isCustom && !b.isCustom) return -1;
        if (!a.isCustom && b.isCustom) return 1;
        return order.indexOf(a.name) - order.indexOf(b.name);
      });
    }

    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      list = nonForks.filter(
        (repo) =>
          (repo.name || "").toLowerCase().includes(q) ||
          (repo.description || "").toLowerCase().includes(q) ||
          (repo.language || "").toLowerCase().includes(q)
      );
    }

    return list;
  }

  function buildMediaThumb(repo, idx) {
    const media = (repo.mediaUrl || "").trim();
    if (!media) return "";

    const ytId = getYouTubeId(media);
    const isVid = Boolean(ytId || isVideoFile(media));
    const thumbImg = ytId
      ? `<img src="https://img.youtube.com/vi/${escapeHtml(ytId)}/hqdefault.jpg" alt="${escapeHtml(repo.name)}" loading="lazy" />`
      : isVideoFile(media)
      ? `<video src="${escapeHtml(media)}" muted playsinline preload="metadata"></video>`
      : `<img src="${escapeHtml(media)}" alt="${escapeHtml(repo.name)}" loading="lazy" />`;

    const playOverlay = isVid
      ? `<span class="project-play-badge" aria-hidden="true"><span class="play-circle"><svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><polygon points="6 4 20 12 6 20 6 4"/></svg></span></span>`
      : "";

    return `
      <button class="project-thumb" type="button" data-open-project="${idx}" aria-label="${escapeHtml(t("btnViewMedia"))}: ${escapeHtml(repo.name)}">
        ${thumbImg}
        ${playOverlay}
      </button>`;
  }

  function renderProjects() {
    const grid = document.getElementById("projects-grid");
    const countEl = document.getElementById("projects-count");
    const loadMoreBtn = document.getElementById("load-more-projects");
    if (!grid) return;

    const filtered = getFilteredRepos();
    const visible = filtered.slice(0, showAllLimit);

    if (countEl) {
      const fn = t("projectsShowing");
      countEl.textContent = typeof fn === "function" ? fn(visible.length, filtered.length) : `${visible.length}/${filtered.length}`;
    }
    if (loadMoreBtn) {
      loadMoreBtn.hidden = filtered.length <= showAllLimit;
    }

    if (visible.length === 0) {
      grid.innerHTML = `<div class="empty-state">${escapeHtml(t("projectsEmpty"))}</div>`;
      return;
    }

    grid.innerHTML = visible
      .map((repo, idx) => {
        const lang = repo.language || "Código";
        const color = LANG_COLORS[repo.language] || "#64748b";
        const desc =
          repo.description && repo.description.trim()
            ? repo.description
            : "Repositorio público desarrollado por Abel DM en GitHub.";
        const hasDemo = repo.homepage && repo.homepage.startsWith("http");
        const hasCode = repo.html_url && repo.html_url.startsWith("http");
        const displayName = escapeHtml(repo.name).replace(/_/g, "_&#8203;");

        return `
        <article class="project-card">
          <div>
            ${buildMediaThumb(repo, idx)}
            <div class="project-top">
              <button class="project-name-btn" type="button" data-open-project="${idx}">${displayName}</button>
              <span class="project-date">${escapeHtml(formatDateShort(repo.updated_at, repo.isCustom))}</span>
            </div>
            <p class="project-desc">${escapeHtml(desc)}</p>
          </div>
          <div class="project-footer">
            <span class="project-lang">
              <span class="lang-dot" style="background-color:${color}"></span>
              ${escapeHtml(lang)}
            </span>
            <div class="project-links">
              <button class="project-link" type="button" data-open-project="${idx}">${escapeHtml(t("btnViewMedia"))}</button>
              ${hasDemo ? `<a class="project-link" href="${escapeHtml(repo.homepage)}" target="_blank" rel="noopener noreferrer">Demo ↗</a>` : ""}
              ${hasCode ? `<a class="project-link" href="${escapeHtml(repo.html_url)}" target="_blank" rel="noopener noreferrer">GitHub ↗</a>` : ""}
            </div>
          </div>
        </article>`;
      })
      .join("");

    grid.querySelectorAll("[data-open-project]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const repo = visible[Number(btn.dataset.openProject)];
        if (repo) openMediaModal(repo.name, repo.mediaUrl || "", repo);
      });
    });
  }

  document.querySelectorAll(".filter-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".filter-btn").forEach((b) => b.classList.remove("is-active"));
      btn.classList.add("is-active");
      activeFilter = btn.dataset.filter || "featured";
      showAllLimit = 6;
      renderProjects();
    });
  });

  const searchInput = document.getElementById("project-search");
  searchInput?.addEventListener("input", (e) => {
    searchQuery = e.target.value;
    showAllLimit = 12;
    renderProjects();
    if (searchQuery.trim().length === 1) {
      document.getElementById("proyectos")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  });

  document.getElementById("load-more-projects")?.addEventListener("click", () => {
    showAllLimit += 6;
    renderProjects();
  });

  /* ------------------------------------------------------------------
     Live GitHub Synchronization
  ------------------------------------------------------------------ */
  async function syncGitHub(isManual = false) {
    const syncText = document.getElementById("github-sync-text");
    if (syncText && isManual) syncText.textContent = t("projectsSyncing");

    try {
      const [userRes, reposRes] = await Promise.all([
        fetch(`https://api.github.com/users/${GITHUB_USER}`),
        fetch(`https://api.github.com/users/${GITHUB_USER}/repos?per_page=100&sort=updated`)
      ]);

      if (!userRes.ok || !reposRes.ok) throw new Error("GitHub API error");

      const [user, repos] = await Promise.all([userRes.json(), reposRes.json()]);

      const statRepos = document.getElementById("stat-repos");
      const statYears = document.getElementById("stat-years");

      if (typeof user.public_repos === "number" && statRepos) {
        statRepos.textContent = String(user.public_repos);
      }
      if (statYears && user.created_at) {
        const years = Math.max(1, new Date().getFullYear() - new Date(user.created_at).getFullYear());
        statYears.textContent = `${years}+`;
      }

      if (Array.isArray(repos) && repos.length > 0) {
        allRepos = repos;
        renderLanguageBreakdown(allRepos);
        renderProjects();
      }

      isLiveSynced = true;
      if (syncText) syncText.textContent = t("projectsSyncLive");
      if (isManual) showToast(t("toastGhUpdated"));
    } catch {
      if (syncText) syncText.textContent = t("projectsSyncDefault");
      if (isManual) showToast(t("toastGhFallback"));
    }
  }

  document.getElementById("sync-github-btn")?.addEventListener("click", () => syncGitHub(true));

  /* ------------------------------------------------------------------
     Contact Form & Email Copy
  ------------------------------------------------------------------ */
  document.getElementById("copy-email-btn")?.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(DATA.profile.email);
      showToast(t("toastEmailCopied"));
    } catch {
      showToast(DATA.profile.email);
    }
  });

  document.getElementById("whatsapp-contact-form")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("contact-name")?.value.trim() || "";
    const subject = document.getElementById("contact-subject")?.value.trim() || "";
    const message = document.getElementById("contact-message")?.value.trim() || "";

    const parts = [
      "Hola Abel, te escribo desde tu perfil web.",
      name ? `Nombre: ${name}` : "",
      subject ? `Asunto: ${subject}` : "",
      message ? `Mensaje: ${message}` : ""
    ].filter(Boolean);

    const url = `https://wa.me/${DATA.profile.whatsappNumber}?text=${encodeURIComponent(parts.join("\n"))}`;
    closeContactModal();
    window.open(url, "_blank", "noopener,noreferrer");
  });

  /* ------------------------------------------------------------------
     Nav Scroll Spy
  ------------------------------------------------------------------ */
  if ("IntersectionObserver" in window) {
    const navLinks = document.querySelectorAll(".nav-desktop a.nav-link");
    const sections = document.querySelectorAll("main section[id]");
    const spyObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.getAttribute("id");
            navLinks.forEach((link) => {
              link.classList.toggle("is-active", link.getAttribute("href") === `#${id}`);
            });
          }
        });
      },
      { rootMargin: "-25% 0px -60% 0px" }
    );
    sections.forEach((sec) => spyObserver.observe(sec));

    window.addEventListener(
      "scroll",
      () => {
        if (window.scrollY < 140) {
          navLinks.forEach((link) => {
            link.classList.toggle("is-active", link.getAttribute("href") === "#inicio");
          });
        }
      },
      { passive: true }
    );
  }

  /* ------------------------------------------------------------------
     Load data/portfolio.json & Bootstrap
  ------------------------------------------------------------------ */
  async function loadPortfolioJson() {
    try {
      const res = await fetch(`data/portfolio.json?t=${Date.now()}`, { cache: "no-store" });
      if (!res.ok) return;
      const json = await res.json();
      if (json && json.profile) {
        DATA = json;
        if (Array.isArray(json.fallbackRepos) && json.fallbackRepos.length > 0 && allRepos.length <= json.fallbackRepos.length) {
          allRepos = [...json.fallbackRepos];
        }
      }
    } catch {
      // Fallback to window.PORTFOLIO_DATA
    }
  }

  async function bootstrap() {
    const yearFooter = document.getElementById("footer-year");
    if (yearFooter) yearFooter.textContent = String(new Date().getFullYear());

    await loadPortfolioJson();
    renderSkills();
    renderLanguageBreakdown(allRepos);
    applyTranslations();
    syncGitHub(false);
  }

  bootstrap();
})();
