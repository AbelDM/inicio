(() => {
  let DATA = window.PORTFOLIO_DATA;
  let GITHUB_USER = DATA.githubUsername || "AbelDM";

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

  let allRepos = [...(DATA.fallbackRepos || [])];
  let activeFilter = "featured";
  let searchQuery = "";
  let showAllLimit = 6;

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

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

  mobileNav?.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", closeMobileMenu);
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
     Render Dynamic Profile, About, CV & Sidebar
  ------------------------------------------------------------------ */
  function renderProfileAndAbout() {
    const p = DATA.profile || {};
    GITHUB_USER = DATA.githubUsername || "AbelDM";

    const nameEl = document.getElementById("hero-name");
    const roleEl = document.getElementById("hero-role");
    const locEl = document.getElementById("profile-location-text");
    const avatarEl = document.getElementById("profile-avatar");
    const statPlugins = document.getElementById("stat-plugins");
    const sidePlugins = document.getElementById("side-gh-plugins");
    const sideGhUser = document.getElementById("side-gh-user");
    const openBox = document.getElementById("open-to-work-box");
    const heroCvBtn = document.getElementById("hero-cv-btn");
    const sideCvLink = document.getElementById("side-cv-link");

    if (nameEl && p.name) nameEl.textContent = p.name;
    if (roleEl && p.role) roleEl.textContent = p.role;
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
    if (sidePlugins && p.pluginsCount) sidePlugins.textContent = p.pluginsCount;
    if (sideGhUser) sideGhUser.textContent = `@${GITHUB_USER}`;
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
    if (aboutEl && Array.isArray(p.aboutParagraphs) && p.aboutParagraphs.length > 0) {
      aboutEl.innerHTML = p.aboutParagraphs.map((txt) => `<p>${escapeHtml(txt)}</p>`).join("");
    }

    const focusEl = document.getElementById("focus-list");
    if (focusEl && Array.isArray(p.focusItems) && p.focusItems.length > 0) {
      focusEl.innerHTML = p.focusItems
        .map(
          (item) => `
          <div>
            <p class="focus-item-title">${escapeHtml(item.key)}</p>
            <p class="focus-item-desc">${escapeHtml(item.value)}</p>
          </div>`
        )
        .join("");
    }
  }

  /* ------------------------------------------------------------------
     Render Experience (LinkedIn Role List)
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

  function renderExperience() {
    const container = document.getElementById("experience-timeline");
    if (!container) return;

    container.innerHTML = (DATA.experience || [])
      .map(
        (item) => `
      <article class="exp-item">
        <div class="exp-logo" aria-hidden="true">${escapeHtml(getInitials(item.organization || item.role))}</div>
        <div>
          <h3 class="exp-role">${escapeHtml(item.role)}</h3>
          <p class="exp-org">${escapeHtml(item.organization)}</p>
          <p class="exp-period">${escapeHtml(item.period)}</p>
          <p class="exp-desc">${escapeHtml(item.description)}</p>
          ${
            Array.isArray(item.tags) && item.tags.length > 0
              ? `<p class="exp-skills"><strong>Aptitudes:</strong> ${escapeHtml(item.tags.join(" · "))}</p>`
              : ""
          }
        </div>
      </article>`
      )
      .join("");
  }

  /* ------------------------------------------------------------------
     Render Education + Licenses & Certifications
  ------------------------------------------------------------------ */
  function renderEducationAndCertifications() {
    const eduEl = document.getElementById("education-list");
    if (eduEl) {
      const items = DATA.education || [];
      eduEl.innerHTML = items
        .map(
          (item) => `
        <article class="exp-item">
          <div class="exp-logo" aria-hidden="true">${escapeHtml(getInitials(item.institution || item.degree))}</div>
          <div>
            <h3 class="exp-role">${escapeHtml(item.institution)}</h3>
            <p class="exp-org">${escapeHtml(item.degree)}</p>
            <p class="exp-period">${escapeHtml(item.period)}</p>
            ${item.details ? `<p class="exp-desc">${escapeHtml(item.details)}</p>` : ""}
          </div>
        </article>`
        )
        .join("");
    }

    const certEl = document.getElementById("certifications-grid");
    if (certEl) {
      const certs = DATA.certifications || [];
      certEl.innerHTML = certs
        .map((cert) => {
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
                  hasUrl
                    ? `<a class="project-link" href="${escapeHtml(cert.credentialUrl)}" target="_blank" rel="noopener noreferrer">Mostrar credencial ↗</a>`
                    : ""
                }
              </div>
            </div>
          </article>`;
        })
        .join("");
    }
  }

  /* ------------------------------------------------------------------
     Render Skills (LinkedIn Aptitudes)
  ------------------------------------------------------------------ */
  function renderSkills() {
    const container = document.getElementById("skills-grid");
    if (!container) return;

    container.innerHTML = (DATA.skills || [])
      .map(
        (group) => `
      <div class="skill-group-row">
        <h3 class="skill-group-name">${escapeHtml(group.category)}</h3>
        <ul class="skill-chips">
          ${(group.items || []).map((skill) => `<li class="skill-chip">${escapeHtml(skill)}</li>`).join("")}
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
     Projects (Custom + Live GitHub Repos)
  ------------------------------------------------------------------ */
  function formatDateShort(isoString) {
    if (!isoString) return "";
    const date = new Date(isoString);
    if (Number.isNaN(date.getTime())) return isoString;
    return date.toLocaleDateString("es-PE", { month: "short", year: "numeric" });
  }

  function getCombinedRepos() {
    const custom = (DATA.customProjects || []).map((c) => ({
      name: c.name,
      description: c.description,
      html_url: c.url || "",
      homepage: c.demoUrl || "",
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

  function renderProjects() {
    const grid = document.getElementById("projects-grid");
    const countEl = document.getElementById("projects-count");
    const loadMoreBtn = document.getElementById("load-more-projects");
    if (!grid) return;

    const filtered = getFilteredRepos();
    const visible = filtered.slice(0, showAllLimit);

    if (countEl) {
      countEl.textContent = `Mostrando ${visible.length} de ${filtered.length} proyectos`;
    }
    if (loadMoreBtn) {
      loadMoreBtn.hidden = filtered.length <= showAllLimit;
    }

    if (visible.length === 0) {
      grid.innerHTML = `<div class="empty-state">No se encontraron proyectos que coincidan con tu búsqueda.</div>`;
      return;
    }

    grid.innerHTML = visible
      .map((repo) => {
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
            <div class="project-top">
              <h3 class="project-name">${displayName}</h3>
              <span class="project-date">${escapeHtml(formatDateShort(repo.updated_at))}</span>
            </div>
            <p class="project-desc">${escapeHtml(desc)}</p>
          </div>
          <div class="project-footer">
            <span class="project-lang">
              <span class="lang-dot" style="background-color:${color}"></span>
              ${escapeHtml(lang)}
            </span>
            <div class="project-links">
              ${hasDemo ? `<a class="project-link" href="${escapeHtml(repo.homepage)}" target="_blank" rel="noopener noreferrer">Demo ↗</a>` : ""}
              ${hasCode ? `<a class="project-link" href="${escapeHtml(repo.html_url)}" target="_blank" rel="noopener noreferrer">GitHub ↗</a>` : ""}
            </div>
          </div>
        </article>`;
      })
      .join("");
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
    if (syncText && isManual) syncText.textContent = "Sincronizando con GitHub...";

    try {
      const [userRes, reposRes] = await Promise.all([
        fetch(`https://api.github.com/users/${GITHUB_USER}`),
        fetch(`https://api.github.com/users/${GITHUB_USER}/repos?per_page=100&sort=updated`)
      ]);

      if (!userRes.ok || !reposRes.ok) throw new Error("GitHub API error");

      const [user, repos] = await Promise.all([userRes.json(), reposRes.json()]);

      const statRepos = document.getElementById("stat-repos");
      const sideRepos = document.getElementById("side-gh-repos");
      const statYears = document.getElementById("stat-years");

      if (typeof user.public_repos === "number") {
        if (statRepos) statRepos.textContent = String(user.public_repos);
        if (sideRepos) sideRepos.textContent = String(user.public_repos);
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

      if (syncText) syncText.textContent = `Sincronizado en vivo con GitHub (@${GITHUB_USER})`;
      if (isManual) showToast("Proyectos actualizados desde GitHub");
    } catch {
      if (syncText) syncText.textContent = `Sincronizado con GitHub (@${GITHUB_USER})`;
      if (isManual) showToast("Mostrando respaldo sincronizado de GitHub");
    }
  }

  document.getElementById("sync-github-btn")?.addEventListener("click", () => syncGitHub(true));

  /* ------------------------------------------------------------------
     Contact & Copy Actions
  ------------------------------------------------------------------ */
  document.getElementById("copy-email-btn")?.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(DATA.profile.email);
      showToast("Correo copiado al portapapeles");
    } catch {
      showToast(DATA.profile.email);
    }
  });

  document.getElementById("copy-url-btn")?.addEventListener("click", async () => {
    const url = "https://abeldm.github.io/inicio/";
    try {
      await navigator.clipboard.writeText(url);
      showToast("Enlace del perfil copiado");
    } catch {
      showToast(url);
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
    window.open(url, "_blank", "noopener,noreferrer");
  });

  /* ------------------------------------------------------------------
     Nav Scroll Spy
  ------------------------------------------------------------------ */
  if ("IntersectionObserver" in window) {
    const navLinks = document.querySelectorAll(".nav-desktop .nav-link");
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
    renderProfileAndAbout();
    renderExperience();
    renderEducationAndCertifications();
    renderSkills();
    renderLanguageBreakdown(allRepos);
    renderProjects();
    syncGitHub(false);
  }

  bootstrap();
})();
