(() => {
  const REPO_OWNER = "AbelDM";
  const REPO_NAME = "inicio";
  const DATA_PATH = "data/portfolio.json";
  const API_BASE = `https://api.github.com/repos/${REPO_OWNER}/${REPO_NAME}`;

  let githubToken = "";
  let isDemoMode = false;
  let currentSha = null;
  let state = null;
  let isDirty = false;

  const authScreen = document.getElementById("auth-screen");
  const dashboardScreen = document.getElementById("dashboard-screen");
  const demoBanner = document.getElementById("demo-banner");
  const statusBadge = document.getElementById("save-status-badge");
  const publishBtn = document.getElementById("publish-btn");
  const exportBtn = document.getElementById("export-json-btn");
  const logoutBtn = document.getElementById("logout-btn");
  const authError = document.getElementById("auth-error");
  const toastEl = document.getElementById("toast");
  let toastTimer = null;

  /* ------------------------------------------------------------------
     Helpers
  ------------------------------------------------------------------ */
  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("is-visible"), 3000);
  }

  function escapeAttr(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/"/g, "&quot;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  function utf8ToBase64(str) {
    const bytes = new TextEncoder().encode(str);
    let binary = "";
    bytes.forEach((b) => (binary += String.fromCharCode(b)));
    return btoa(binary);
  }

  function base64ToUtf8(b64) {
    const clean = b64.replace(/\n/g, "");
    const binary = atob(clean);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    return new TextDecoder().decode(bytes);
  }

  function markDirty(dirty = true) {
    isDirty = dirty;
    if (!statusBadge) return;
    statusBadge.hidden = false;
    statusBadge.classList.toggle("is-dirty", dirty);
    statusBadge.classList.toggle("is-saved", !dirty);
    statusBadge.textContent = dirty ? "Cambios sin guardar" : "Sincronizado";
  }

  function getSavedToken() {
    return sessionStorage.getItem("abeldm_gh_token") || localStorage.getItem("abeldm_gh_token") || "";
  }

  function saveToken(token, remember) {
    sessionStorage.setItem("abeldm_gh_token", token);
    if (remember) localStorage.setItem("abeldm_gh_token", token);
    else localStorage.removeItem("abeldm_gh_token");
  }

  function clearToken() {
    sessionStorage.removeItem("abeldm_gh_token");
    localStorage.removeItem("abeldm_gh_token");
    githubToken = "";
  }

  /* ------------------------------------------------------------------
     GitHub API Client
  ------------------------------------------------------------------ */
  async function ghRequest(path, options = {}) {
    const headers = {
      Accept: "application/vnd.github+json",
      ...(githubToken ? { Authorization: `Bearer ${githubToken}` } : {}),
      ...(options.headers || {})
    };
    const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.message || `Error HTTP ${res.status}`);
    }
    return data;
  }

  async function loadPortfolioState() {
    if (githubToken && !isDemoMode) {
      const file = await ghRequest(`/contents/${DATA_PATH}`);
      currentSha = file.sha;
      return JSON.parse(base64ToUtf8(file.content));
    }

    try {
      const res = await fetch(`../${DATA_PATH}?t=${Date.now()}`, { cache: "no-store" });
      if (res.ok) return await res.json();
    } catch {
      // ignore and fall back
    }
    return JSON.parse(JSON.stringify(window.PORTFOLIO_DATA));
  }

  async function publishToGitHub() {
    if (isDemoMode || !githubToken) {
      showToast("Conecta tu token de GitHub para publicar cambios");
      return;
    }

    syncProfileFieldsToState();
    publishBtn.disabled = true;
    publishBtn.textContent = "Publicando...";

    try {
      // Refresh SHA to avoid conflict
      try {
        const latest = await ghRequest(`/contents/${DATA_PATH}`);
        currentSha = latest.sha;
      } catch {
        currentSha = null;
      }

      const contentStr = JSON.stringify(state, null, 2) + "\n";
      const body = {
        message: "Actualizar portafolio desde panel /admin",
        content: utf8ToBase64(contentStr),
        branch: "main",
        ...(currentSha ? { sha: currentSha } : {})
      };

      const result = await ghRequest(`/contents/${DATA_PATH}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body)
      });

      currentSha = result.content?.sha || currentSha;
      markDirty(false);
      showToast("Publicado en GitHub. GitHub Pages se actualizará en ~1 minuto.");
    } catch (err) {
      showToast(`Error al publicar: ${err.message}`);
    } finally {
      publishBtn.disabled = false;
      publishBtn.textContent = "Guardar y Publicar";
    }
  }

  /* ------------------------------------------------------------------
     Render Editors
  ------------------------------------------------------------------ */
  function populateProfileForm() {
    const p = state.profile || {};
    document.getElementById("f-name").value = p.name || "";
    document.getElementById("f-role").value = p.role || "";
    document.getElementById("f-headline").value = p.headline || "";
    document.getElementById("f-subtitle").value = p.subtitle || "";
    document.getElementById("f-location").value = p.location || "";
    document.getElementById("f-email").value = p.email || "";
    document.getElementById("f-wa-num").value = p.whatsappNumber || "";
    document.getElementById("f-wa-display").value = p.whatsappDisplay || "";
    document.getElementById("f-linkedin").value = p.linkedinUrl || "";
    document.getElementById("f-github-user").value = state.githubUsername || "AbelDM";
    document.getElementById("f-avatar").value = p.avatarUrl || "";
    document.getElementById("f-banner").value = p.bannerUrl || "";
    document.getElementById("f-cv").value = p.cvUrl || "";
    document.getElementById("f-plugins").value = p.pluginsCount || "20+";
    document.getElementById("f-open-work").checked = p.openToWork !== false;
    document.getElementById("f-about").value = (p.aboutParagraphs || []).join("\n\n");
    document.getElementById("f-featured-repos").value = (state.featuredRepoNames || []).join("\n");
  }

  function syncProfileFieldsToState() {
    if (!state) return;
    state.profile = state.profile || {};
    state.profile.name = document.getElementById("f-name").value.trim();
    state.profile.role = document.getElementById("f-role").value.trim();
    state.profile.headline = document.getElementById("f-headline").value.trim();
    state.profile.subtitle = document.getElementById("f-subtitle").value.trim();
    state.profile.location = document.getElementById("f-location").value.trim();
    state.profile.email = document.getElementById("f-email").value.trim();
    state.profile.whatsappNumber = document.getElementById("f-wa-num").value.replace(/[^\d]/g, "");
    state.profile.whatsappDisplay = document.getElementById("f-wa-display").value.trim();
    state.profile.linkedinUrl = document.getElementById("f-linkedin").value.trim();
    state.githubUsername = document.getElementById("f-github-user").value.trim() || "AbelDM";
    state.profile.githubUrl = `https://github.com/${state.githubUsername}`;
    state.profile.avatarUrl = document.getElementById("f-avatar").value.trim();
    state.profile.bannerUrl = document.getElementById("f-banner").value.trim();
    state.profile.cvUrl = document.getElementById("f-cv").value.trim();
    state.profile.pluginsCount = document.getElementById("f-plugins").value.trim();
    state.profile.openToWork = document.getElementById("f-open-work").checked;

    const aboutRaw = document.getElementById("f-about").value.trim();
    state.profile.aboutParagraphs = aboutRaw
      ? aboutRaw.split(/\n\s*\n/).map((s) => s.trim()).filter(Boolean)
      : [];

    const featuredRaw = document.getElementById("f-featured-repos").value;
    state.featuredRepoNames = featuredRaw
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean);
  }

  function renderExperienceEditor() {
    const list = document.getElementById("experience-editor-list");
    if (!list) return;
    state.experience = state.experience || [];

    if (state.experience.length === 0) {
      list.innerHTML = `<div class="empty-state">No hay experiencias aún. Haz clic en "+ Agregar experiencia".</div>`;
      return;
    }

    list.innerHTML = state.experience
      .map(
        (exp, i) => `
      <div class="editor-card" data-exp-idx="${i}">
        <div class="editor-card-head">
          <span class="editor-card-title">#0${i + 1} · ${escapeAttr(exp.role || "Nueva experiencia")}</span>
          <div class="editor-card-actions">
            <button class="btn-ghost" type="button" data-action="up" data-idx="${i}" ${i === 0 ? "disabled" : ""}>↑</button>
            <button class="btn-ghost" type="button" data-action="down" data-idx="${i}" ${i === state.experience.length - 1 ? "disabled" : ""}>↓</button>
            <button class="btn-danger-ghost" type="button" data-action="delete" data-idx="${i}">Eliminar</button>
          </div>
        </div>
        <div class="field-grid">
          <div class="form-group">
            <label class="form-label">Cargo / Rol</label>
            <input class="form-input" data-field="role" value="${escapeAttr(exp.role)}" />
          </div>
          <div class="form-group">
            <label class="form-label">Empresa / Organización</label>
            <input class="form-input" data-field="organization" value="${escapeAttr(exp.organization)}" />
          </div>
          <div class="form-group">
            <label class="form-label">Periodo</label>
            <input class="form-input mono" data-field="period" value="${escapeAttr(exp.period)}" placeholder="2024 — Presente" />
          </div>
          <div class="form-group">
            <label class="form-label">Etiqueta estilo Git</label>
            <input class="form-input mono" data-field="tag" value="${escapeAttr(exp.tag || `tag: v0${i + 1}`)}" />
          </div>
          <div class="form-group field-full">
            <label class="form-label">Descripción</label>
            <textarea class="form-textarea" rows="3" data-field="description">${escapeAttr(exp.description)}</textarea>
          </div>
          <div class="form-group field-full">
            <label class="form-label">Tecnologías (separadas por coma)</label>
            <input class="form-input mono" data-field="tags" value="${escapeAttr((exp.tags || []).join(", "))}" />
          </div>
          <div class="form-group field-full">
            <label class="form-label">Documento probatorio — constancia laboral (PDF o imagen)</label>
            <div style="display:flex;gap:0.5rem;flex-wrap:wrap;">
              <input class="form-input" style="flex:1;min-width:200px;" data-field="documentUrl" value="${escapeAttr(exp.documentUrl || "")}" placeholder="assets/docs/constancia.pdf" />
              <button class="btn btn-secondary btn-sm" type="button" data-upload-doc="experience" data-idx="${i}">Subir PDF / Imagen</button>
            </div>
          </div>
        </div>
      </div>`
      )
      .join("");

    list.querySelectorAll(".editor-card").forEach((card) => {
      const idx = Number(card.dataset.expIdx);
      card.querySelectorAll("[data-field]").forEach((input) => {
        input.addEventListener("input", () => {
          const field = input.dataset.field;
          if (field === "tags") {
            state.experience[idx].tags = input.value.split(",").map((s) => s.trim()).filter(Boolean);
          } else {
            state.experience[idx][field] = input.value;
          }
          markDirty(true);
        });
      });
    });

    list.querySelectorAll("[data-upload-doc]").forEach((btn) => {
      btn.addEventListener("click", () => triggerInlineDocUpload("experience", Number(btn.dataset.idx), btn));
    });

    list.querySelectorAll("[data-action]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.dataset.idx);
        const action = btn.dataset.action;
        if (action === "delete") {
          state.experience.splice(idx, 1);
        } else if (action === "up" && idx > 0) {
          [state.experience[idx - 1], state.experience[idx]] = [state.experience[idx], state.experience[idx - 1]];
        } else if (action === "down" && idx < state.experience.length - 1) {
          [state.experience[idx + 1], state.experience[idx]] = [state.experience[idx], state.experience[idx + 1]];
        }
        markDirty(true);
        renderExperienceEditor();
      });
    });
  }

  function renderSkillsEditor() {
    const list = document.getElementById("skills-editor-list");
    if (!list) return;
    state.skills = state.skills || [];

    list.innerHTML = state.skills
      .map(
        (group, i) => `
      <div class="editor-card" data-skill-idx="${i}">
        <div class="editor-card-head">
          <span class="editor-card-title">${escapeAttr(group.category || "Nueva categoría")}</span>
          <button class="btn-danger-ghost" type="button" data-del-skill="${i}">Eliminar</button>
        </div>
        <div class="field-grid">
          <div class="form-group">
            <label class="form-label">Categoría</label>
            <input class="form-input" data-sfield="category" value="${escapeAttr(group.category)}" />
          </div>
          <div class="form-group">
            <label class="form-label">Habilidades (separadas por coma)</label>
            <input class="form-input mono" data-sfield="items" value="${escapeAttr((group.items || []).join(", "))}" />
          </div>
        </div>
      </div>`
      )
      .join("");

    list.querySelectorAll(".editor-card").forEach((card) => {
      const idx = Number(card.dataset.skillIdx);
      card.querySelectorAll("[data-sfield]").forEach((input) => {
        input.addEventListener("input", () => {
          if (input.dataset.sfield === "items") {
            state.skills[idx].items = input.value.split(",").map((s) => s.trim()).filter(Boolean);
          } else {
            state.skills[idx].category = input.value;
          }
          markDirty(true);
        });
      });
    });

    list.querySelectorAll("[data-del-skill]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.skills.splice(Number(btn.dataset.delSkill), 1);
        markDirty(true);
        renderSkillsEditor();
      });
    });
  }

  function renderCustomProjectsEditor() {
    const list = document.getElementById("projects-editor-list");
    if (!list) return;
    state.customProjects = state.customProjects || [];

    if (state.customProjects.length === 0) {
      list.innerHTML = `<div class="empty-state">No hay proyectos personalizados aún. Úsalo para agregar trabajos freelance, sitios WordPress de clientes o proyectos privados.</div>`;
      return;
    }

    list.innerHTML = state.customProjects
      .map(
        (proj, i) => `
      <div class="editor-card" data-proj-idx="${i}">
        <div class="editor-card-head">
          <span class="editor-card-title">${escapeAttr(proj.name || "Nuevo proyecto")}</span>
          <button class="btn-danger-ghost" type="button" data-del-proj="${i}">Eliminar</button>
        </div>
        <div class="field-grid">
          <div class="form-group">
            <label class="form-label">Nombre del proyecto</label>
            <input class="form-input" data-pfield="name" value="${escapeAttr(proj.name)}" />
          </div>
          <div class="form-group">
            <label class="form-label">Tecnología principal</label>
            <input class="form-input mono" data-pfield="language" value="${escapeAttr(proj.language)}" placeholder="PHP, React, Flutter..." />
          </div>
          <div class="form-group">
            <label class="form-label">Enlace Demo / Sitio Web</label>
            <input class="form-input" data-pfield="demoUrl" value="${escapeAttr(proj.demoUrl)}" placeholder="https://..." />
          </div>
          <div class="form-group">
            <label class="form-label">Enlace Código (opcional)</label>
            <input class="form-input" data-pfield="url" value="${escapeAttr(proj.url)}" placeholder="https://github.com/..." />
          </div>
          <div class="form-group">
            <label class="form-label">Fecha (dd/mm/yy)</label>
            <input class="form-input mono" data-pfield="date" value="${escapeAttr(proj.date)}" placeholder="01/01/27" />
          </div>
          <div class="form-group field-full">
            <label class="form-label">Imagen o Video del proyecto (URL, YouTube o subir archivo)</label>
            <div style="display:flex;gap:0.5rem;flex-wrap:wrap;">
              <input class="form-input" style="flex:1;min-width:200px;" data-pfield="mediaUrl" value="${escapeAttr(proj.mediaUrl || "")}" placeholder="assets/projects/demo.png o https://youtu.be/..." />
              <button class="btn btn-secondary btn-sm" type="button" data-upload-proj="${i}">Subir Imagen / Video</button>
            </div>
          </div>
          <div class="form-group field-full">
            <label class="form-label">Descripción</label>
            <textarea class="form-textarea" rows="2" data-pfield="description">${escapeAttr(proj.description)}</textarea>
          </div>
        </div>
      </div>`
      )
      .join("");

    list.querySelectorAll(".editor-card").forEach((card) => {
      const idx = Number(card.dataset.projIdx);
      card.querySelectorAll("[data-pfield]").forEach((input) => {
        input.addEventListener("input", () => {
          state.customProjects[idx][input.dataset.pfield] = input.value;
          markDirty(true);
        });
      });
    });

    list.querySelectorAll("[data-upload-proj]").forEach((btn) => {
      btn.addEventListener("click", () => triggerInlineDocUpload("customProjects", Number(btn.dataset.uploadProj), btn));
    });

    list.querySelectorAll("[data-del-proj]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.customProjects.splice(Number(btn.dataset.delProj), 1);
        markDirty(true);
        renderCustomProjectsEditor();
      });
    });
  }

  /* ------------------------------------------------------------------
     File / CV Upload to GitHub (assets/)
  ------------------------------------------------------------------ */
  document.getElementById("upload-file-btn")?.addEventListener("click", async () => {
    const fileInput = document.getElementById("file-upload-input");
    const roleSelect = document.getElementById("file-target-role");
    const resultEl = document.getElementById("upload-result");
    const uploadBtn = document.getElementById("upload-file-btn");

    const file = fileInput?.files?.[0];
    if (!file) {
      showToast("Selecciona un archivo primero");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      showToast("El archivo supera el límite de 5 MB");
      return;
    }
    if (isDemoMode || !githubToken) {
      showToast("Conecta tu token de GitHub para subir archivos");
      return;
    }

    uploadBtn.disabled = true;
    uploadBtn.textContent = "Subiendo...";

    try {
      const base64 = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
          const raw = String(reader.result || "");
          resolve(raw.split(",")[1] || "");
        };
        reader.onerror = () => reject(new Error("No se pudo leer el archivo"));
        reader.readAsDataURL(file);
      });

      const role = roleSelect?.value || "none";
      const extMatch = file.name.match(/(\.[a-zA-Z0-9]+)$/);
      const ext = extMatch ? extMatch[1].toLowerCase() : "";
      const baseClean = file.name.replace(/\.[^/.]+$/, "").replace(/[^a-zA-Z0-9_-]/g, "-").slice(0, 36);
      const safeName = role === "banner" ? `portada${ext || ".png"}` : role === "avatar" ? `avatar${ext || ".png"}` : `${baseClean || "archivo"}${ext}`;
      const assetPath = `assets/${safeName}`;

      let existingSha = null;
      try {
        const existing = await ghRequest(`/contents/${assetPath}`);
        existingSha = existing.sha;
      } catch {
        existingSha = null;
      }

      await ghRequest(`/contents/${assetPath}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: `Subir archivo ${safeName} desde panel /admin`,
          content: base64,
          branch: "main",
          ...(existingSha ? { sha: existingSha } : {})
        })
      });

      if (role === "banner") {
        state.profile.bannerUrl = assetPath;
        document.getElementById("f-banner").value = assetPath;
        markDirty(true);
        await publishToGitHub();
      } else if (role === "cv") {
        state.profile.cvUrl = assetPath;
        document.getElementById("f-cv").value = assetPath;
        markDirty(true);
        await publishToGitHub();
      } else if (role === "avatar") {
        state.profile.avatarUrl = assetPath;
        document.getElementById("f-avatar").value = assetPath;
        markDirty(true);
        await publishToGitHub();
      }

      if (resultEl) {
        resultEl.hidden = false;
        resultEl.textContent =
          role !== "none"
            ? `✓ Subido a ${assetPath} y publicado automáticamente en tu perfil. GitHub Pages actualizará el sitio en ~1 minuto.`
            : `✓ Subido a ${assetPath}.`;
      }
      showToast(role !== "none" ? "Archivo subido y publicado en tu sitio" : "Archivo subido correctamente a GitHub");
    } catch (err) {
      showToast(`Error al subir: ${err.message}`);
    } finally {
      uploadBtn.disabled = false;
      uploadBtn.textContent = "Subir y Publicar en GitHub";
    }
  });

  async function triggerInlineDocUpload(sectionKey, idx, btnEl) {
    if (isDemoMode || !githubToken) {
      showToast("Conecta tu token de GitHub para subir archivos");
      return;
    }

    const isProjectMedia = sectionKey === "customProjects";
    const picker = document.createElement("input");
    picker.type = "file";
    picker.accept = isProjectMedia
      ? "image/png,image/jpeg,image/webp,image/gif,video/mp4,video/webm"
      : ".pdf,image/png,image/jpeg,image/webp";

    picker.onchange = async () => {
      const file = picker.files?.[0];
      if (!file) return;
      if (file.size > 5 * 1024 * 1024) {
        showToast("El archivo supera el límite de 5 MB");
        return;
      }

      const origText = btnEl.textContent;
      btnEl.disabled = true;
      btnEl.textContent = "Subiendo...";

      try {
        const base64 = await new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(String(reader.result || "").split(",")[1] || "");
          reader.onerror = () => reject(new Error("No se pudo leer el archivo"));
          reader.readAsDataURL(file);
        });

        const extMatch = file.name.match(/(\.[a-zA-Z0-9]+)$/);
        const ext = extMatch ? extMatch[1].toLowerCase() : isProjectMedia ? ".png" : ".pdf";
        const baseClean = file.name.replace(/\.[^/.]+$/, "").replace(/[^a-zA-Z0-9_-]/g, "-").slice(0, 36);
        const folder = isProjectMedia ? "assets/projects" : "assets/docs";
        const assetPath = `${folder}/${baseClean || "archivo"}-${Date.now().toString().slice(-4)}${ext}`;

        await ghRequest(`/contents/${assetPath}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            message: `Subir archivo ${assetPath} desde /admin`,
            content: base64,
            branch: "main"
          })
        });

        if (isProjectMedia) {
          state.customProjects[idx].mediaUrl = assetPath;
          renderCustomProjectsEditor();
        } else {
          state[sectionKey][idx].documentUrl = assetPath;
          if (sectionKey === "experience") renderExperienceEditor();
          else if (sectionKey === "education") renderEducationEditor();
          else if (sectionKey === "certifications") renderCertsEditor();
        }

        markDirty(true);
        await publishToGitHub();
        showToast(isProjectMedia ? "Imagen/video subido y publicado en el proyecto" : "Documento subido y publicado en tu perfil");
      } catch (err) {
        showToast(`Error al subir: ${err.message}`);
      } finally {
        btnEl.disabled = false;
        btnEl.textContent = origText;
      }
    };
    picker.click();
  }

  function renderServicesEditor() {
    const list = document.getElementById("services-editor-list");
    if (!list) return;
    state.services = state.services || [];

    if (state.services.length === 0) {
      list.innerHTML = `<div class="empty-state">No hay servicios configurados. Haz clic en "+ Agregar servicio".</div>`;
      return;
    }

    list.innerHTML = state.services
      .map(
        (srv, i) => `
      <div class="editor-card" data-srv-idx="${i}">
        <div class="editor-card-head">
          <span class="editor-card-title">${escapeAttr(srv.title || "Nuevo servicio")}</span>
          <button class="btn-danger-ghost" type="button" data-del-srv="${i}">Eliminar</button>
        </div>
        <div class="field-grid">
          <div class="form-group">
            <label class="form-label">Nombre del servicio</label>
            <input class="form-input" data-srvfield="title" value="${escapeAttr(srv.title)}" placeholder="Ej. Desarrollo de Plugins WordPress" />
          </div>
          <div class="form-group">
            <label class="form-label">Ícono</label>
            <select class="form-input" data-srvfield="icon">
              <option value="wordpress" ${srv.icon === "wordpress" ? "selected" : ""}>WordPress / Plugins</option>
              <option value="web" ${srv.icon === "web" ? "selected" : ""}>Desarrollo Web</option>
              <option value="mobile" ${srv.icon === "mobile" ? "selected" : ""}>Apps Móviles</option>
              <option value="data" ${srv.icon === "data" ? "selected" : ""}>Datos &amp; Automatización</option>
              <option value="default" ${!srv.icon || srv.icon === "default" ? "selected" : ""}>General / Consultoría</option>
            </select>
          </div>
          <div class="form-group field-full">
            <label class="form-label">Descripción</label>
            <textarea class="form-textarea" rows="2" data-srvfield="description">${escapeAttr(srv.description)}</textarea>
          </div>
        </div>
      </div>`
      )
      .join("");

    list.querySelectorAll(".editor-card").forEach((card) => {
      const idx = Number(card.dataset.srvIdx);
      card.querySelectorAll("[data-srvfield]").forEach((input) => {
        const handler = () => {
          state.services[idx][input.dataset.srvfield] = input.value;
          markDirty(true);
        };
        input.addEventListener("input", handler);
        input.addEventListener("change", handler);
      });
    });

    list.querySelectorAll("[data-del-srv]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.services.splice(Number(btn.dataset.delSrv), 1);
        markDirty(true);
        renderServicesEditor();
      });
    });
  }

  function renderEducationEditor() {
    const list = document.getElementById("education-editor-list");
    if (!list) return;
    state.education = state.education || [];

    if (state.education.length === 0) {
      list.innerHTML = `<div class="empty-state">No hay formación académica registrada. Haz clic en "+ Agregar educación".</div>`;
      return;
    }

    list.innerHTML = state.education
      .map(
        (edu, i) => `
      <div class="editor-card" data-edu-idx="${i}">
        <div class="editor-card-head">
          <span class="editor-card-title">${escapeAttr(edu.institution || "Nueva institución")}</span>
          <button class="btn-danger-ghost" type="button" data-del-edu="${i}">Eliminar</button>
        </div>
        <div class="field-grid">
          <div class="form-group">
            <label class="form-label">Institución / Universidad</label>
            <input class="form-input" data-efield="institution" value="${escapeAttr(edu.institution)}" />
          </div>
          <div class="form-group">
            <label class="form-label">Título / Carrera</label>
            <input class="form-input" data-efield="degree" value="${escapeAttr(edu.degree)}" />
          </div>
          <div class="form-group">
            <label class="form-label">Periodo / Año de egreso</label>
            <input class="form-input mono" data-efield="period" value="${escapeAttr(edu.period)}" placeholder="Egreso: 2022 · Graduado" />
          </div>
          <div class="form-group field-full">
            <label class="form-label">Detalles (opcional)</label>
            <textarea class="form-textarea" rows="2" data-efield="details">${escapeAttr(edu.details)}</textarea>
          </div>
          <div class="form-group field-full">
            <label class="form-label">Documento probatorio — diploma / grado bachiller (PDF o imagen)</label>
            <div style="display:flex;gap:0.5rem;flex-wrap:wrap;">
              <input class="form-input" style="flex:1;min-width:200px;" data-efield="documentUrl" value="${escapeAttr(edu.documentUrl || "")}" placeholder="assets/docs/bachiller.pdf" />
              <button class="btn btn-secondary btn-sm" type="button" data-upload-edu="${i}">Subir PDF / Imagen</button>
            </div>
          </div>
        </div>
      </div>`
      )
      .join("");

    list.querySelectorAll(".editor-card").forEach((card) => {
      const idx = Number(card.dataset.eduIdx);
      card.querySelectorAll("[data-efield]").forEach((input) => {
        input.addEventListener("input", () => {
          state.education[idx][input.dataset.efield] = input.value;
          markDirty(true);
        });
      });
    });

    list.querySelectorAll("[data-upload-edu]").forEach((btn) => {
      btn.addEventListener("click", () => triggerInlineDocUpload("education", Number(btn.dataset.uploadEdu), btn));
    });

    list.querySelectorAll("[data-del-edu]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.education.splice(Number(btn.dataset.delEdu), 1);
        markDirty(true);
        renderEducationEditor();
      });
    });
  }

  function renderCertsEditor() {
    const list = document.getElementById("certs-editor-list");
    if (!list) return;
    state.certifications = state.certifications || [];

    if (state.certifications.length === 0) {
      list.innerHTML = `<div class="empty-state">No hay certificaciones aún. Haz clic en "+ Agregar certificación".</div>`;
      return;
    }

    list.innerHTML = state.certifications
      .map(
        (cert, i) => `
      <div class="editor-card" data-cert-idx="${i}">
        <div class="editor-card-head">
          <span class="editor-card-title">${escapeAttr(cert.name || "Nueva certificación")}</span>
          <button class="btn-danger-ghost" type="button" data-del-cert="${i}">Eliminar</button>
        </div>
        <div class="field-grid">
          <div class="form-group">
            <label class="form-label">Nombre de la licencia o certificación</label>
            <input class="form-input" data-cfield="name" value="${escapeAttr(cert.name)}" />
          </div>
          <div class="form-group">
            <label class="form-label">Entidad emisora</label>
            <input class="form-input" data-cfield="issuer" value="${escapeAttr(cert.issuer)}" />
          </div>
          <div class="form-group">
            <label class="form-label">Fecha / Año</label>
            <input class="form-input mono" data-cfield="date" value="${escapeAttr(cert.date)}" placeholder="2023" />
          </div>
          <div class="form-group">
            <label class="form-label">URL externa (opcional)</label>
            <input class="form-input" data-cfield="credentialUrl" value="${escapeAttr(cert.credentialUrl)}" placeholder="https://..." />
          </div>
          <div class="form-group field-full">
            <label class="form-label">Certificado probatorio — se abre en popup sin salir de tu web (PDF o imagen)</label>
            <div style="display:flex;gap:0.5rem;flex-wrap:wrap;">
              <input class="form-input" style="flex:1;min-width:200px;" data-cfield="documentUrl" value="${escapeAttr(cert.documentUrl || "")}" placeholder="assets/docs/certificado.pdf" />
              <button class="btn btn-secondary btn-sm" type="button" data-upload-cert="${i}">Subir PDF / Imagen</button>
            </div>
          </div>
        </div>
      </div>`
      )
      .join("");

    list.querySelectorAll(".editor-card").forEach((card) => {
      const idx = Number(card.dataset.certIdx);
      card.querySelectorAll("[data-cfield]").forEach((input) => {
        input.addEventListener("input", () => {
          state.certifications[idx][input.dataset.cfield] = input.value;
          markDirty(true);
        });
      });
    });

    list.querySelectorAll("[data-upload-cert]").forEach((btn) => {
      btn.addEventListener("click", () => triggerInlineDocUpload("certifications", Number(btn.dataset.uploadCert), btn));
    });

    list.querySelectorAll("[data-del-cert]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.certifications.splice(Number(btn.dataset.delCert), 1);
        markDirty(true);
        renderCertsEditor();
      });
    });
  }

  /* ------------------------------------------------------------------
     Open Dashboard & Event Wiring
  ------------------------------------------------------------------ */
  async function openDashboard(demo = false) {
    isDemoMode = demo;
    state = await loadPortfolioState();

    authScreen.hidden = true;
    dashboardScreen.hidden = false;
    demoBanner.hidden = !demo;
    exportBtn.hidden = false;
    publishBtn.hidden = demo;
    logoutBtn.hidden = false;

    populateProfileForm();
    renderServicesEditor();
    renderExperienceEditor();
    renderEducationEditor();
    renderCertsEditor();
    renderSkillsEditor();
    renderCustomProjectsEditor();
    markDirty(false);
    window.scrollTo(0, 0);
  }

  document.querySelectorAll("#tab-profile input, #tab-profile textarea, #f-featured-repos").forEach((el) => {
    el.addEventListener("input", () => markDirty(true));
    el.addEventListener("change", () => markDirty(true));
  });

  document.querySelectorAll(".admin-tab-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.dataset.tab;
      document.querySelectorAll(".admin-tab-btn").forEach((b) => b.classList.toggle("is-active", b === btn));
      document.querySelectorAll(".panel-section").forEach((sec) => {
        sec.hidden = sec.id !== `tab-${target}`;
      });
    });
  });

  document.getElementById("add-service-btn")?.addEventListener("click", () => {
    state.services = state.services || [];
    state.services.unshift({
      icon: "web",
      title: "",
      description: ""
    });
    markDirty(true);
    renderServicesEditor();
  });

  document.getElementById("add-exp-btn")?.addEventListener("click", () => {
    state.experience.unshift({
      tag: "tag: nuevo",
      role: "",
      organization: "",
      period: "2027 — Presente",
      description: "",
      tags: []
    });
    markDirty(true);
    renderExperienceEditor();
  });

  document.getElementById("add-edu-btn")?.addEventListener("click", () => {
    state.education = state.education || [];
    state.education.unshift({
      institution: "",
      degree: "",
      period: "",
      details: ""
    });
    markDirty(true);
    renderEducationEditor();
  });

  document.getElementById("add-cert-btn")?.addEventListener("click", () => {
    state.certifications = state.certifications || [];
    state.certifications.unshift({
      name: "",
      issuer: "",
      date: "",
      credentialUrl: ""
    });
    markDirty(true);
    renderCertsEditor();
  });

  document.getElementById("add-skill-btn")?.addEventListener("click", () => {
    state.skills.push({ category: "Nueva categoría", items: [] });
    markDirty(true);
    renderSkillsEditor();
  });

  document.getElementById("add-project-btn")?.addEventListener("click", () => {
    const now = new Date();
    const dd = String(now.getDate()).padStart(2, "0");
    const mm = String(now.getMonth() + 1).padStart(2, "0");
    const yy = String(now.getFullYear()).slice(-2);
    state.customProjects.unshift({
      name: "",
      language: "Web",
      demoUrl: "",
      url: "",
      date: `${dd}/${mm}/${yy}`,
      description: ""
    });
    markDirty(true);
    renderCustomProjectsEditor();
  });

  publishBtn?.addEventListener("click", publishToGitHub);

  exportBtn?.addEventListener("click", () => {
    syncProfileFieldsToState();
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "portfolio.json";
    a.click();
    URL.revokeObjectURL(url);
    showToast("Archivo portfolio.json descargado");
  });

  function showAuthScreen() {
    clearToken();
    dashboardScreen.hidden = true;
    authScreen.hidden = false;
    statusBadge.hidden = true;
    exportBtn.hidden = true;
    publishBtn.hidden = true;
    logoutBtn.hidden = true;
  }

  logoutBtn?.addEventListener("click", showAuthScreen);
  document.getElementById("demo-connect-btn")?.addEventListener("click", showAuthScreen);

  document.getElementById("demo-mode-btn")?.addEventListener("click", () => openDashboard(true));

  /* Auth Submit */
  document.getElementById("auth-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const tokenInput = document.getElementById("github-token-input");
    const remember = document.getElementById("remember-token")?.checked || false;
    const loginBtn = document.getElementById("login-btn");

    const token = tokenInput?.value.trim() || "";
    if (!token) return;

    authError.hidden = true;
    loginBtn.disabled = true;
    loginBtn.textContent = "Verificando permisos...";

    try {
      githubToken = token;
      const repo = await ghRequest("");
      if (!repo.permissions?.push) {
        throw new Error("El token no tiene permiso de escritura (Contents: Read and write) en AbelDM/inicio.");
      }
      saveToken(token, remember);
      tokenInput.value = "";
      await openDashboard(false);
      showToast("Conectado a AbelDM/inicio");
    } catch (err) {
      clearToken();
      authError.textContent = err.message || "Token inválido o sin permisos.";
      authError.hidden = false;
    } finally {
      loginBtn.disabled = false;
      loginBtn.textContent = "Conectar con GitHub";
    }
  });

  /* Auto-login if token already stored */
  (async () => {
    const existing = getSavedToken();
    if (existing) {
      githubToken = existing;
      try {
        const repo = await ghRequest("");
        if (repo.permissions?.push) {
          await openDashboard(false);
          return;
        }
      } catch {
        clearToken();
      }
    }
  })();
})();
