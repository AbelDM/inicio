(() => {
  const DATA = window.PORTFOLIO_DATA;
  const GITHUB_USER = DATA.githubUsername;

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

  let allRepos = [...DATA.fallbackRepos];
  let activeFilter = "featured";
  let searchQuery = "";
  let showAllLimit = 9;

  /* ------------------------------------------------------------------
     Theme Management
  ------------------------------------------------------------------ */
  const root = document.documentElement;
  const themeToggleBtn = document.getElementById("theme-toggle");

  function getPreferredTheme() {
    const saved = localStorage.getItem("abeldm-theme");
    if (saved === "dark" || saved === "light") return saved;
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }

  function applyTheme(theme) {
    root.setAttribute("data-theme", theme);
    localStorage.setItem("abeldm-theme", theme);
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
     Mobile Menu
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

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("is-visible"), 2600);
  }

  /* ------------------------------------------------------------------
     Render Static Sections (Experience & Skills)
  ------------------------------------------------------------------ */
  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function renderExperience() {
    const container = document.getElementById("experience-timeline");
    if (!container) return;

    container.innerHTML = DATA.experience
      .map(
        (item) => `
      <article class="timeline-item">
        <span class="timeline-marker" aria-hidden="true"></span>
        <div class="timeline-meta">
          <h3 class="timeline-role">${escapeHtml(item.role)}</h3>
          <span class="timeline-period">${escapeHtml(item.period)}</span>
        </div>
        <p class="timeline-org">${escapeHtml(item.organization)}</p>
        <p class="timeline-desc">${escapeHtml(item.description)}</p>
        <div class="timeline-tags">
          ${item.tags.map((tag) => `<span class="tag">${escapeHtml(tag)}</span>`).join("")}
        </div>
      </article>`
      )
      .join("");
  }

  function renderSkills() {
    const container = document.getElementById("skills-grid");
    if (!container) return;

    container.innerHTML = DATA.skills
      .map(
        (group) => `
      <div class="skill-group">
        <h3 class="skill-group-title">${escapeHtml(group.category)}</h3>
        <ul class="skill-list">
          ${group.items.map((skill) => `<li class="skill-item">${escapeHtml(skill)}</li>`).join("")}
        </ul>
      </div>`
      )
      .join("");
  }

  /* ------------------------------------------------------------------
     GitHub Language Breakdown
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
          <span class="lang-swatch" style="background-color:${color}"></span>
          <span>${escapeHtml(lang)}</span>
          <span class="lang-pct">${pct}%</span>
        </li>`;
      })
      .join("");
  }

  /* ------------------------------------------------------------------
     Projects Filtering & Rendering
  ------------------------------------------------------------------ */
  function formatDateShort(isoString) {
    if (!isoString) return "";
    const date = new Date(isoString);
    if (Number.isNaN(date.getTime())) return "";
    return date.toLocaleDateString("es-PE", { month: "short", year: "numeric" });
  }

  function matchesCategory(repo, filter) {
    const lang = (repo.language || "").toLowerCase();
    const name = (repo.name || "").toLowerCase();
    const desc = (repo.description || "").toLowerCase();

    if (filter === "featured") {
      return DATA.featuredRepoNames.includes(repo.name);
    }
    if (filter === "all") return true;
    if (filter === "wordpress") {
      return lang === "php" || name.includes("wp") || desc.includes("wordpress");
    }
    if (filter === "web") {
      return ["javascript", "typescript", "html", "css"].includes(lang);
    }
    if (filter === "python") {
      return lang === "python";
    }
    if (filter === "mobile") {
      return lang === "dart" || desc.includes("móvil") || desc.includes("android");
    }
    return true;
  }

  function getFilteredRepos() {
    const nonForks = allRepos.filter(
      (r) => !r.fork && r.name !== GITHUB_USER && r.name !== "inicio"
    );

    let list = nonForks.filter((repo) => matchesCategory(repo, activeFilter));

    if (activeFilter === "featured" && list.length > 0) {
      const order = DATA.featuredRepoNames;
      list.sort((a, b) => order.indexOf(a.name) - order.indexOf(b.name));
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

        const displayName = escapeHtml(repo.name).replace(/_/g, "_&#8203;");

        return `
        <article class="project-card">
          <div>
            <div class="project-head">
              <h3 class="project-name">${displayName}</h3>
              <span class="project-date">${escapeHtml(formatDateShort(repo.updated_at))}</span>
            </div>
            <p class="project-desc">${escapeHtml(desc)}</p>
          </div>
          <div class="project-footer">
            <div class="project-meta">
              <span class="project-lang">
                <span class="lang-swatch" style="background-color:${color}"></span>
                ${escapeHtml(lang)}
              </span>
              ${
                repo.stargazers_count > 0
                  ? `<span>★ ${repo.stargazers_count}</span>`
                  : ""
              }
            </div>
            <div class="project-links">
              ${
                hasDemo
                  ? `<a class="project-link" href="${escapeHtml(repo.homepage)}" target="_blank" rel="noopener noreferrer">Demo ↗</a>`
                  : ""
              }
              <a class="project-link" href="${escapeHtml(repo.html_url)}" target="_blank" rel="noopener noreferrer">GitHub ↗</a>
            </div>
          </div>
        </article>`;
      })
      .join("");
  }

  /* Filter & Search Events */
  document.querySelectorAll(".filter-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".filter-btn").forEach((b) => b.classList.remove("is-active"));
      btn.classList.add("is-active");
      activeFilter = btn.dataset.filter || "featured";
      showAllLimit = 9;
      renderProjects();
    });
  });

  const searchInput = document.getElementById("project-search");
  searchInput?.addEventListener("input", (e) => {
    searchQuery = e.target.value;
    showAllLimit = 12;
    renderProjects();
  });

  document.getElementById("load-more-projects")?.addEventListener("click", () => {
    showAllLimit += 9;
    renderProjects();
  });

  /* ------------------------------------------------------------------
     Live GitHub Synchronization
  ------------------------------------------------------------------ */
  async function syncGitHub(isManual = false) {
    const syncText = document.getElementById("github-sync-text");
    if (syncText && isManual) {
      syncText.textContent = "Sincronizando GitHub...";
    }

    try {
      const [userRes, reposRes] = await Promise.all([
        fetch(`https://api.github.com/users/${GITHUB_USER}`),
        fetch(`https://api.github.com/users/${GITHUB_USER}/repos?per_page=100&sort=updated`)
      ]);

      if (!userRes.ok || !reposRes.ok) {
        throw new Error("GitHub API rate limit or error");
      }

      const [user, repos] = await Promise.all([userRes.json(), reposRes.json()]);

      const avatarEl = document.getElementById("profile-avatar");
      const reposCountEl = document.getElementById("stat-repos");
      const yearsEl = document.getElementById("stat-years");
      const locationEl = document.getElementById("profile-location-text");

      if (avatarEl && user.avatar_url) avatarEl.src = user.avatar_url;
      if (reposCountEl && typeof user.public_repos === "number") {
        reposCountEl.textContent = String(user.public_repos);
      }
      if (yearsEl && user.created_at) {
        const years = Math.max(1, new Date().getFullYear() - new Date(user.created_at).getFullYear());
        yearsEl.textContent = `${years}+`;
      }
      if (locationEl && user.location) {
        locationEl.textContent = user.location;
      }

      if (Array.isArray(repos) && repos.length > 0) {
        allRepos = repos;
        renderLanguageBreakdown(allRepos);
        renderProjects();
      }

      if (syncText) {
        syncText.textContent = "Sincronizado en vivo con GitHub";
      }
      if (isManual) {
        showToast("Datos actualizados desde GitHub");
      }
    } catch {
      if (syncText) {
        syncText.textContent = "Datos sincronizados (@AbelDM)";
      }
      if (isManual) {
        showToast("Mostrando respaldo sincronizado de GitHub");
      }
    }
  }

  document.getElementById("sync-github-btn")?.addEventListener("click", () => syncGitHub(true));

  /* ------------------------------------------------------------------
     Contact Actions (Copy Email & WhatsApp Form)
  ------------------------------------------------------------------ */
  document.getElementById("copy-email-btn")?.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(DATA.profile.email);
      showToast("Correo copiado al portapapeles");
    } catch {
      showToast(DATA.profile.email);
    }
  });

  const contactForm = document.getElementById("whatsapp-contact-form");
  contactForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("contact-name")?.value.trim() || "";
    const subject = document.getElementById("contact-subject")?.value.trim() || "";
    const message = document.getElementById("contact-message")?.value.trim() || "";

    const parts = [
      "Hola Abel, te escribo desde tu sitio web personal.",
      name ? `Nombre: ${name}` : "",
      subject ? `Asunto: ${subject}` : "",
      message ? `Mensaje: ${message}` : ""
    ].filter(Boolean);

    const url = `https://wa.me/${DATA.profile.whatsappNumber}?text=${encodeURIComponent(parts.join("\n"))}`;
    window.open(url, "_blank", "noopener,noreferrer");
  });

  /* ------------------------------------------------------------------
     Scroll Reveal & Active Nav Spy
  ------------------------------------------------------------------ */
  const revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    revealEls.forEach((el) => revealObserver.observe(el));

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
      { rootMargin: "-35% 0px -55% 0px" }
    );
    sections.forEach((sec) => spyObserver.observe(sec));

    window.addEventListener(
      "scroll",
      () => {
        if (window.scrollY < 160) {
          navLinks.forEach((link) => link.classList.remove("is-active"));
        }
      },
      { passive: true }
    );
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }

  /* ------------------------------------------------------------------
     Initial Render & Sync
  ------------------------------------------------------------------ */
  const yearFooter = document.getElementById("footer-year");
  if (yearFooter) yearFooter.textContent = String(new Date().getFullYear());

  renderExperience();
  renderSkills();
  renderLanguageBreakdown(allRepos);
  renderProjects();
  syncGitHub(false);
})();
