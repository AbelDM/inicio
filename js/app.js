(() => {
  let DATA = window.PORTFOLIO_DATA;
  let GITHUB_USER = DATA.githubUsername || "AbelDM";

  const LANG_COLORS = {
    PHP: "#6E7BB8",
    Python: "#4B8BBE",
    JavaScript: "#E5C04B",
    TypeScript: "#3F8AE2",
    Dart: "#00C4B8",
    HTML: "#E45735",
    CSS: "#7B61FF",
    Java: "#C9852B",
    "C++": "#F06292"
  };

  const DEFAULT_COMMIT_TAGS = ["HEAD -> main", "tag: v2023", "tag: v2021", "init: base"];

  let allRepos = [...(DATA.fallbackRepos || [])];
  let activeFilter = "featured";
  let searchQuery = "";
  let showAllLimit = 9;

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  /* ------------------------------------------------------------------
     Theme Management (Dark Carbon default)
  ------------------------------------------------------------------ */
  const root = document.documentElement;
  const themeToggleBtn = document.getElementById("theme-toggle");

  function getPreferredTheme() {
    const saved = localStorage.getItem("abeldm-theme-v2");
    if (saved === "dark" || saved === "light") return saved;
    return "dark";
  }

  function applyTheme(theme) {
    root.setAttribute("data-theme", theme);
    localStorage.setItem("abeldm-theme-v2", theme);
    if (themeToggleBtn) {
      themeToggleBtn.setAttribute(
        "aria-label",
        theme === "dark" ? "Cambiar a modo claro" : "Cambiar a modo oscuro"
      );
      themeToggleBtn.innerHTML =
        theme === "dark"
          ? `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>`
          : `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>`;
    }
  }

  function toggleTheme() {
    const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    applyTheme(next);
    return next;
  }

  applyTheme(getPreferredTheme());
  themeToggleBtn?.addEventListener("click", toggleTheme);

  /* ------------------------------------------------------------------
     Mobile Navigation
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
     Toast Notification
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
     Render Dynamic Profile & About (synced with data/portfolio.json)
  ------------------------------------------------------------------ */
  function renderProfileAndAbout() {
    const p = DATA.profile || {};
    GITHUB_USER = DATA.githubUsername || "AbelDM";

    const heroTitle = document.getElementById("hero-title");
    const heroSub = document.getElementById("hero-subtitle");
    const statPlugins = document.getElementById("stat-plugins");
    const specName = document.getElementById("spec-name");
    const specRole = document.getElementById("spec-role");
    const specCode = document.getElementById("spec-code");
    const locEl = document.getElementById("profile-location-text");
    const avatarEl = document.getElementById("profile-avatar");
    const cvBtn = document.getElementById("hero-cv-btn");
    const waCta = document.getElementById("hero-whatsapp-cta");
    const waCard = document.getElementById("contact-whatsapp-card");
    const waFab = document.getElementById("whatsapp-fab");
    const liCta = document.getElementById("hero-linkedin-cta");
    const liCard = document.getElementById("contact-linkedin-card");
    const ghCard = document.getElementById("contact-github-card");

    if (heroTitle && p.headline) heroTitle.textContent = p.headline;
    if (heroSub && p.subtitle) heroSub.textContent = p.subtitle;
    if (statPlugins && p.pluginsCount) statPlugins.textContent = p.pluginsCount;
    if (specName && p.name) specName.textContent = p.name;
    if (specRole && p.role) specRole.textContent = `@${GITHUB_USER} · ${p.role}`;
    if (locEl && p.location) locEl.textContent = p.location;
    if (avatarEl && p.avatarUrl) avatarEl.src = p.avatarUrl;

    if (cvBtn) {
      if (p.cvUrl && p.cvUrl.trim()) {
        cvBtn.href = p.cvUrl.trim();
        cvBtn.hidden = false;
      } else {
        cvBtn.hidden = true;
      }
    }

    if (p.whatsappNumber) {
      const waBase = `https://wa.me/${p.whatsappNumber}`;
      if (waCta) waCta.href = `${waBase}?text=${encodeURIComponent("Hola Abel, vi tu portafolio y me gustaría conversar contigo.")}`;
      if (waCard) {
        waCard.href = `${waBase}?text=${encodeURIComponent("Hola Abel, te contacto desde tu sitio web.")}`;
        const val = waCard.querySelector(".endpoint-value");
        if (val && p.whatsappDisplay) val.textContent = p.whatsappDisplay;
      }
      if (waFab) waFab.href = `${waBase}?text=${encodeURIComponent("Hola Abel, te escribo desde tu sitio web.")}`;
    }

    if (p.linkedinUrl) {
      if (liCta) liCta.href = p.linkedinUrl;
      if (liCard) liCard.href = p.linkedinUrl;
    }

    if (p.githubUrl && ghCard) ghCard.href = p.githubUrl;

    if (specCode) {
      const focusTags = (p.focusItems || []).map((f) => `<span class="term-str">"${escapeHtml(f.key)}"</span>`).join(", ");
      specCode.innerHTML = `
        <div class="code-line"><span class="line-no">1</span><span><span class="term-key">export const</span> developer = {</span></div>
        <div class="code-line"><span class="line-no">2</span><span>&nbsp;&nbsp;name: <span class="term-str">"${escapeHtml(p.name || "Abel DM")}"</span>,</span></div>
        <div class="code-line"><span class="line-no">3</span><span>&nbsp;&nbsp;role: <span class="term-str">"${escapeHtml(p.role || "Full-Stack & Frontend Dev")}"</span>,</span></div>
        <div class="code-line"><span class="line-no">4</span><span>&nbsp;&nbsp;location: <span class="term-str">"${escapeHtml(p.location || "Lima, Perú")}"</span>,</span></div>
        <div class="code-line"><span class="line-no">5</span><span>&nbsp;&nbsp;focus: [${focusTags || `<span class="term-str">"Web"</span>, <span class="term-str">"WordPress"</span>`}],</span></div>
        <div class="code-line"><span class="line-no">6</span><span>&nbsp;&nbsp;whatsapp: <span class="term-str">"${escapeHtml(p.whatsappDisplay || "+51 994 447 715")}"</span>,</span></div>
        <div class="code-line"><span class="line-no">7</span><span>&nbsp;&nbsp;openToWork: <span class="term-num">${p.openToWork === false ? "false" : "true"}</span></span></div>
        <div class="code-line"><span class="line-no">8</span><span>};</span></div>
      `;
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
          <li class="focus-item">
            <span class="focus-key">${escapeHtml(item.key)}</span>
            <span class="focus-val">${escapeHtml(item.value)}</span>
          </li>`
        )
        .join("");
    }
  }

  /* ------------------------------------------------------------------
     Interactive Terminal CLI
  ------------------------------------------------------------------ */
  const termOutput = document.getElementById("terminal-output");
  const termForm = document.getElementById("terminal-form");
  const termInput = document.getElementById("terminal-input");

  function appendTermHtml(html) {
    if (!termOutput) return;
    const div = document.createElement("div");
    div.className = "term-line";
    div.innerHTML = html;
    termOutput.appendChild(div);
    termOutput.scrollTop = termOutput.scrollHeight;
  }

  function runTerminalCommand(rawCmd) {
    const cmd = rawCmd.trim();
    if (!cmd) return;

    appendTermHtml(`<span class="term-prompt">$</span><span class="term-cmd">${escapeHtml(cmd)}</span>`);
    const normalized = cmd.toLowerCase();

    if (normalized === "clear") {
      if (termOutput) termOutput.innerHTML = "";
      return;
    }

    if (normalized === "help") {
      appendTermHtml(
        `<div class="term-out"><span class="term-key">whoami</span>     Resumen profesional y ubicación
<span class="term-key">skills</span>     Stack principal de tecnologías
<span class="term-key">projects</span>   Repositorios destacados en GitHub
<span class="term-key">contact</span>    WhatsApp, LinkedIn, GitHub y correo
<span class="term-key">whatsapp</span>   Abrir chat directo (${escapeHtml(DATA.profile.whatsappDisplay)})
<span class="term-key">admin</span>      Abrir panel de administración (/admin/)
<span class="term-key">sync</span>       Actualizar datos desde GitHub API
<span class="term-key">theme</span>      Alternar modo oscuro / claro
<span class="term-key">clear</span>      Limpiar terminal</div>`
      );
      return;
    }

    if (normalized === "whoami") {
      appendTermHtml(
        `<div class="term-out"><span class="term-key">name:</span>     <span class="term-str">"${escapeHtml(DATA.profile.name)}"</span>
<span class="term-key">role:</span>     <span class="term-str">"${escapeHtml(DATA.profile.role)}"</span>
<span class="term-key">location:</span> <span class="term-str">"${escapeHtml(DATA.profile.location)}"</span>
<span class="term-key">github:</span>   <span class="term-num">@${escapeHtml(GITHUB_USER)}</span> (${escapeHtml(document.getElementById("stat-repos")?.textContent || DATA.profile.publicRepos)} repos públicos)</div>`
      );
      return;
    }

    if (normalized === "skills") {
      const summary = DATA.skills
        .map((s) => `<span class="term-key">${escapeHtml(s.category)}:</span> ${escapeHtml(s.items.slice(0, 5).join(", "))}`)
        .join("\n");
      appendTermHtml(`<div class="term-out">${summary}</div>`);
      return;
    }

    if (normalized === "projects") {
      const top = getCombinedRepos()
        .filter((r) => !r.fork && (r.isCustom || (DATA.featuredRepoNames || []).includes(r.name)))
        .slice(0, 5);
      const list = (top.length ? top : getCombinedRepos().slice(0, 5))
        .map((r) => `• <span class="term-str">${escapeHtml(r.name)}</span> <span class="term-muted">[${escapeHtml(r.language || "Code")}]</span>`)
        .join("\n");
      appendTermHtml(`<div class="term-out">${list}\n<span class="term-muted">→ Navega a #proyectos para ver todos y filtrar.</span></div>`);
      return;
    }

    if (normalized === "contact") {
      appendTermHtml(
        `<div class="term-out"><span class="term-key">WhatsApp:</span> ${escapeHtml(DATA.profile.whatsappDisplay)}
<span class="term-key">LinkedIn:</span> linkedin.com/in/abeldm
<span class="term-key">GitHub:</span>   github.com/${escapeHtml(GITHUB_USER)}
<span class="term-key">Email:</span>    ${escapeHtml(DATA.profile.email)}</div>`
      );
      return;
    }

    if (normalized === "admin") {
      appendTermHtml(`<div class="term-out">Redirigiendo al panel de administración (/admin/)...</div>`);
      window.location.href = "admin/";
      return;
    }

    if (normalized === "whatsapp") {
      appendTermHtml(`<div class="term-out">Abriendo WhatsApp (${escapeHtml(DATA.profile.whatsappDisplay)})...</div>`);
      window.open(`https://wa.me/${DATA.profile.whatsappNumber}`, "_blank", "noopener,noreferrer");
      return;
    }

    if (normalized === "linkedin") {
      appendTermHtml(`<div class="term-out">Abriendo LinkedIn...</div>`);
      window.open(DATA.profile.linkedinUrl, "_blank", "noopener,noreferrer");
      return;
    }

    if (normalized === "github") {
      appendTermHtml(`<div class="term-out">Abriendo GitHub (@${escapeHtml(GITHUB_USER)})...</div>`);
      window.open(DATA.profile.githubUrl, "_blank", "noopener,noreferrer");
      return;
    }

    if (normalized === "theme") {
      const next = toggleTheme();
      appendTermHtml(`<div class="term-out">Tema cambiado a <span class="term-str">${next}</span>.</div>`);
      return;
    }

    if (normalized === "sync") {
      appendTermHtml(`<div class="term-out">Consultando api.github.com/users/${escapeHtml(GITHUB_USER)}...</div>`);
      syncGitHub(true);
      return;
    }

    appendTermHtml(
      `<div class="term-out">Comando no reconocido: <span class="term-str">${escapeHtml(cmd)}</span>. Escribe <span class="term-key">help</span> para ver opciones.</div>`
    );
  }

  function initTerminal() {
    if (!termOutput) return;
    termOutput.innerHTML = "";
    appendTermHtml(`<span class="term-prompt">$</span><span class="term-cmd">whoami</span>`);
    appendTermHtml(
      `<div class="term-out"><span class="term-key">user:</span>     <span class="term-str">"${escapeHtml(DATA.profile.name)}"</span> <span class="term-muted">(@${escapeHtml(GITHUB_USER)})</span>
<span class="term-key">focus:</span>    <span class="term-str">"Web · WordPress Plugins · Flutter · Python"</span>
<span class="term-key">location:</span> <span class="term-str">"${escapeHtml(DATA.profile.location)}"</span>
<span class="term-key">whatsapp:</span> <span class="term-num">${escapeHtml(DATA.profile.whatsappDisplay)}</span></div>`
    );
    appendTermHtml(`<span class="term-prompt">$</span><span class="term-cmd">gh status --sync</span>`);
    appendTermHtml(
      `<div class="term-out"><span class="term-key">✓</span> ${escapeHtml(DATA.profile.publicRepos || 56)} repos públicos · LinkedIn vinculado · Escribe <span class="term-key">help</span></div>`
    );
  }

  termForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!termInput) return;
    runTerminalCommand(termInput.value);
    termInput.value = "";
  });

  document.querySelectorAll(".term-chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      runTerminalCommand(chip.dataset.cmd || "");
      termInput?.focus();
    });
  });

  /* ------------------------------------------------------------------
     Command Palette (Ctrl+K / Cmd+K)
  ------------------------------------------------------------------ */
  const cmdOverlay = document.getElementById("cmd-overlay");
  const cmdInput = document.getElementById("cmd-input");
  const cmdList = document.getElementById("cmd-list");
  let cmdSelectedIndex = 0;

  function getCommands() {
    return [
      { label: "Ir a Acerca de mí", hint: "#acerca", run: () => navigateTo("#acerca") },
      { label: "Ir a Experiencia", hint: "#experiencia", run: () => navigateTo("#experiencia") },
      { label: "Ir a Habilidades", hint: "#habilidades", run: () => navigateTo("#habilidades") },
      { label: "Ir a Proyectos", hint: "#proyectos", run: () => navigateTo("#proyectos") },
      { label: "Ir a Contacto", hint: "#contacto", run: () => navigateTo("#contacto") },
      { label: "Abrir Panel de Administración", hint: "/admin/", run: () => (window.location.href = "admin/") },
      {
        label: `Escribir por WhatsApp (${DATA.profile.whatsappDisplay})`,
        hint: "wa.me",
        run: () => window.open(`https://wa.me/${DATA.profile.whatsappNumber}`, "_blank", "noopener,noreferrer")
      },
      {
        label: "Abrir perfil de LinkedIn",
        hint: "linkedin.com",
        run: () => window.open(DATA.profile.linkedinUrl, "_blank", "noopener,noreferrer")
      },
      {
        label: `Abrir perfil de GitHub (@${GITHUB_USER})`,
        hint: "github.com",
        run: () => window.open(DATA.profile.githubUrl, "_blank", "noopener,noreferrer")
      },
      {
        label: "Copiar correo electrónico",
        hint: DATA.profile.email,
        run: () => copyEmail()
      },
      {
        label: "Cambiar tema (oscuro / claro)",
        hint: "theme",
        run: () => {
          const next = toggleTheme();
          showToast(`Tema ${next === "dark" ? "oscuro" : "claro"} activado`);
        }
      },
      {
        label: "Sincronizar repositorios desde GitHub",
        hint: "sync",
        run: () => syncGitHub(true)
      }
    ];
  }

  function navigateTo(hash) {
    const target = document.querySelector(hash);
    if (target) target.scrollIntoView({ behavior: "smooth" });
  }

  function getFilteredCommands() {
    const q = (cmdInput?.value || "").trim().toLowerCase();
    const list = getCommands();
    if (!q) return list;
    return list.filter(
      (c) => c.label.toLowerCase().includes(q) || c.hint.toLowerCase().includes(q)
    );
  }

  function renderCommands() {
    if (!cmdList) return;
    const list = getFilteredCommands();
    if (cmdSelectedIndex >= list.length) cmdSelectedIndex = 0;

    if (list.length === 0) {
      cmdList.innerHTML = `<li class="cmd-item"><span class="cmd-item-hint">Sin resultados</span></li>`;
      return;
    }

    cmdList.innerHTML = list
      .map(
        (cmd, idx) => `
      <li>
        <button class="cmd-item ${idx === cmdSelectedIndex ? "is-selected" : ""}" type="button" data-idx="${idx}">
          <span>${escapeHtml(cmd.label)}</span>
          <span class="cmd-item-hint">${escapeHtml(cmd.hint)}</span>
        </button>
      </li>`
      )
      .join("");

    cmdList.querySelectorAll(".cmd-item[data-idx]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const chosen = list[Number(btn.dataset.idx)];
        closeCommandPalette();
        chosen?.run();
      });
    });
  }

  function openCommandPalette() {
    if (!cmdOverlay) return;
    cmdOverlay.hidden = false;
    if (cmdInput) cmdInput.value = "";
    cmdSelectedIndex = 0;
    renderCommands();
    cmdInput?.focus();
  }

  function closeCommandPalette() {
    if (!cmdOverlay) return;
    cmdOverlay.hidden = true;
  }

  document.getElementById("cmd-open-btn")?.addEventListener("click", openCommandPalette);
  document.getElementById("cmd-close-btn")?.addEventListener("click", closeCommandPalette);
  cmdOverlay?.addEventListener("click", (e) => {
    if (e.target === cmdOverlay) closeCommandPalette();
  });

  cmdInput?.addEventListener("input", () => {
    cmdSelectedIndex = 0;
    renderCommands();
  });

  document.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      if (cmdOverlay?.hidden) openCommandPalette();
      else closeCommandPalette();
      return;
    }

    if (!cmdOverlay?.hidden) {
      const list = getFilteredCommands();
      if (e.key === "Escape") {
        closeCommandPalette();
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        cmdSelectedIndex = (cmdSelectedIndex + 1) % Math.max(1, list.length);
        renderCommands();
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        cmdSelectedIndex = (cmdSelectedIndex - 1 + Math.max(1, list.length)) % Math.max(1, list.length);
        renderCommands();
      } else if (e.key === "Enter" && list[cmdSelectedIndex]) {
        e.preventDefault();
        const chosen = list[cmdSelectedIndex];
        closeCommandPalette();
        chosen.run();
      }
      return;
    }

    if (
      e.key === "/" &&
      document.activeElement?.tagName !== "INPUT" &&
      document.activeElement?.tagName !== "TEXTAREA"
    ) {
      e.preventDefault();
      const searchEl = document.getElementById("project-search");
      searchEl?.scrollIntoView({ behavior: "smooth", block: "center" });
      searchEl?.focus();
    }
  });

  /* ------------------------------------------------------------------
     Render Experience (Git Log) & Skills (Spec Matrix)
  ------------------------------------------------------------------ */
  function renderExperience() {
    const container = document.getElementById("experience-timeline");
    if (!container) return;

    container.innerHTML = (DATA.experience || [])
      .map(
        (item, idx) => `
      <article class="commit-item">
        <span class="commit-node" aria-hidden="true"></span>
        <div class="commit-card">
          <div class="commit-top">
            <span class="commit-hash">${escapeHtml(item.tag || DEFAULT_COMMIT_TAGS[idx] || `rev: 0${idx + 1}`)}</span>
            <span class="commit-period">${escapeHtml(item.period)}</span>
          </div>
          <h3 class="commit-role">${escapeHtml(item.role)}</h3>
          <p class="commit-org">${escapeHtml(item.organization)}</p>
          <p class="commit-desc">${escapeHtml(item.description)}</p>
          <div class="tag-row">
            ${(item.tags || []).map((tag) => `<span class="tag">${escapeHtml(tag)}</span>`).join("")}
          </div>
        </div>
      </article>`
      )
      .join("");
  }

  function renderSkills() {
    const container = document.getElementById("skills-grid");
    if (!container) return;

    container.innerHTML = (DATA.skills || [])
      .map(
        (group) => `
      <div class="skill-row">
        <h3 class="skill-cat">${escapeHtml(group.category)}</h3>
        <ul class="skill-pills">
          ${(group.items || []).map((skill) => `<li class="skill-pill">${escapeHtml(skill)}</li>`).join("")}
        </ul>
      </div>`
      )
      .join("");
  }

  /* ------------------------------------------------------------------
     GitHub Language Telemetry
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
     Projects Explorer (Custom Projects + Live GitHub Repos)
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

    if (filter === "featured") {
      return repo.isCustom || (DATA.featuredRepoNames || []).includes(repo.name);
    }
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
      countEl.textContent = `// mostrando ${visible.length} de ${filtered.length} proyectos`;
    }

    if (loadMoreBtn) {
      loadMoreBtn.hidden = filtered.length <= showAllLimit;
    }

    if (visible.length === 0) {
      grid.innerHTML = `<div class="empty-state">// sin resultados para tu filtro actual</div>`;
      return;
    }

    grid.innerHTML = visible
      .map((repo) => {
        const lang = repo.language || "Code";
        const color = LANG_COLORS[repo.language] || "#64748b";
        const desc =
          repo.description && repo.description.trim()
            ? repo.description
            : "Repositorio público desarrollado por Abel DM en GitHub.";
        const hasDemo = repo.homepage && repo.homepage.startsWith("http");
        const hasCode = repo.html_url && repo.html_url.startsWith("http");
        const displayName = escapeHtml(repo.name).replace(/_/g, "_&#8203;");
        const pathLabel = repo.isCustom ? "proyecto destacado /" : `${escapeHtml(GITHUB_USER)} /`;

        return `
        <article class="project-card">
          <div>
            <p class="project-path">${pathLabel}</p>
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
              ${repo.stargazers_count > 0 ? `<span>★ ${repo.stargazers_count}</span>` : ""}
            </div>
            <div class="project-links">
              ${
                hasDemo
                  ? `<a class="project-link" href="${escapeHtml(repo.homepage)}" target="_blank" rel="noopener noreferrer">demo ↗</a>`
                  : ""
              }
              ${
                hasCode
                  ? `<a class="project-link" href="${escapeHtml(repo.html_url)}" target="_blank" rel="noopener noreferrer">código ↗</a>`
                  : ""
              }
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
      showAllLimit = 9;
      renderProjects();
    });
  });

  document.getElementById("project-search")?.addEventListener("input", (e) => {
    searchQuery = e.target.value;
    showAllLimit = 12;
    renderProjects();
  });

  document.getElementById("load-more-projects")?.addEventListener("click", () => {
    showAllLimit += 9;
    renderProjects();
  });

  async function syncGitHub(isManual = false) {
    const syncText = document.getElementById("github-sync-text");
    if (syncText && isManual) {
      syncText.textContent = "GITHUB: SINCRONIZANDO...";
    }

    try {
      const [userRes, reposRes] = await Promise.all([
        fetch(`https://api.github.com/users/${GITHUB_USER}`),
        fetch(`https://api.github.com/users/${GITHUB_USER}/repos?per_page=100&sort=updated`)
      ]);

      if (!userRes.ok || !reposRes.ok) throw new Error("GitHub API error");

      const [user, repos] = await Promise.all([userRes.json(), reposRes.json()]);

      const avatarEl = document.getElementById("profile-avatar");
      const reposCountEl = document.getElementById("stat-repos");
      const yearsEl = document.getElementById("stat-years");
      const locationEl = document.getElementById("profile-location-text");

      if (avatarEl && user.avatar_url && !DATA.profile.avatarUrl) avatarEl.src = user.avatar_url;
      if (reposCountEl && typeof user.public_repos === "number") {
        reposCountEl.textContent = String(user.public_repos);
      }
      if (yearsEl && user.created_at) {
        const years = Math.max(1, new Date().getFullYear() - new Date(user.created_at).getFullYear());
        yearsEl.textContent = `${years}+`;
      }
      if (locationEl && user.location && !DATA.profile.location) {
        locationEl.textContent = user.location;
      }

      if (Array.isArray(repos) && repos.length > 0) {
        allRepos = repos;
        renderLanguageBreakdown(allRepos);
        renderProjects();
      }

      if (syncText) syncText.textContent = "GITHUB: LIVE SYNC ✓";
      if (isManual) showToast("GitHub sincronizado en vivo");
    } catch {
      if (syncText) syncText.textContent = `GITHUB: @${GITHUB_USER}`;
      if (isManual) showToast("Mostrando respaldo sincronizado de GitHub");
    }
  }

  document.getElementById("sync-github-btn")?.addEventListener("click", () => syncGitHub(true));

  /* ------------------------------------------------------------------
     Contact Actions
  ------------------------------------------------------------------ */
  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(DATA.profile.email);
      showToast("Correo copiado al portapapeles");
    } catch {
      showToast(DATA.profile.email);
    }
  }

  document.getElementById("copy-email-btn")?.addEventListener("click", copyEmail);

  document.getElementById("whatsapp-contact-form")?.addEventListener("submit", (e) => {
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
      { threshold: 0.01 }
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
     Load portfolio.json (updated from /admin) & Initialize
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
      // Fallback gracefully to window.PORTFOLIO_DATA
    }
  }

  async function bootstrap() {
    const yearFooter = document.getElementById("footer-year");
    if (yearFooter) yearFooter.textContent = String(new Date().getFullYear());

    await loadPortfolioJson();
    renderProfileAndAbout();
    initTerminal();
    renderExperience();
    renderSkills();
    renderLanguageBreakdown(allRepos);
    renderProjects();
    syncGitHub(false);
  }

  bootstrap();
})();
