/* ==========================================================
   ADMINISTRAR CONTENIDO
   Flujo simple: Juego → Categoría → Palabras / Preguntas.
   Usa WORD_BANK / wordBankRepository (script.js) y
   TRIVIA_BANK / triviaBankRepository (trivia.js).
   ========================================================== */

const adminEls = {
  openBtn: document.getElementById("btn-open-admin"),
  accessForm: document.getElementById("access-form"),
  accessInput: document.getElementById("access-code-input"),
  accessToggle: document.getElementById("access-code-toggle"),
  accessError: document.getElementById("access-code-error"),
  accessSubmit: document.getElementById("access-code-submit"),

  contribLogout: document.getElementById("contrib-logout"),
  contribAddWord: document.getElementById("contrib-add-word"),
  contribAddQuestion: document.getElementById("contrib-add-question"),

  adminLogout: document.getElementById("admin-logout"),
  permToggle: document.getElementById("admin-perm-toggle"),
  permCodeInput: document.getElementById("admin-perm-code-input"),
  permGen: document.getElementById("admin-perm-gen"),
  permSave: document.getElementById("admin-perm-save"),
  permStatus: document.getElementById("admin-perm-status"),

  pinDetails: document.getElementById("admin-pin-details"),
  pinForm: document.getElementById("admin-pin-form"),
  newPinInput: document.getElementById("admin-new-pin-input"),
  newPinConfirm: document.getElementById("admin-new-pin-confirm"),
  newPinStatus: document.getElementById("admin-new-pin-status"),
  newPinSave: document.getElementById("admin-new-pin-save"),

  pickImpostor: document.getElementById("admin-pick-impostor"),
  pickSaberes: document.getElementById("admin-pick-saberes"),
  impostorCount: document.getElementById("admin-impostor-count"),
  saberesCount: document.getElementById("admin-saberes-count"),

  backToHome: document.getElementById("admin-back-to-home"),
  catTitle: document.getElementById("admin-cat-title"),
  catSubtitle: document.getElementById("admin-cat-subtitle"),
  catList: document.getElementById("admin-cat-list"),
  addNew: document.getElementById("admin-add-new"),
  restore: document.getElementById("admin-restore"),

  viewSwitch: document.getElementById("admin-view-switch"),
  tabCats: document.getElementById("admin-tab-cats"),
  tabAll: document.getElementById("admin-tab-all"),
  allPanel: document.getElementById("admin-all-words-panel"),
  allSearch: document.getElementById("admin-all-search"),
  allSearchClear: document.getElementById("admin-all-search-clear"),
  allStatus: document.getElementById("admin-all-status"),
  allList: document.getElementById("admin-all-list"),
  allPager: document.getElementById("admin-all-pager"),
  allPrev: document.getElementById("admin-all-prev"),
  allNext: document.getElementById("admin-all-next"),
  allPageInfo: document.getElementById("admin-all-page-info"),

  backToCats: document.getElementById("admin-back-to-cats"),
  itemsEyebrow: document.getElementById("admin-items-eyebrow"),
  itemsTitle: document.getElementById("admin-items-title"),
  itemsCount: document.getElementById("admin-items-count"),
  renameCat: document.getElementById("admin-rename-cat"),
  deleteCat: document.getElementById("admin-delete-cat"),
  itemSearchBox: document.getElementById("admin-item-search-box"),
  itemSearch: document.getElementById("admin-item-search"),
  itemSearchClear: document.getElementById("admin-item-search-clear"),
  itemStatus: document.getElementById("admin-item-status"),
  itemList: document.getElementById("admin-item-list"),
  itemPager: document.getElementById("admin-item-pager"),
  itemPrev: document.getElementById("admin-item-prev"),
  itemNext: document.getElementById("admin-item-next"),
  itemPageInfo: document.getElementById("admin-item-page-info"),

  dialog: document.getElementById("admin-dialog"),
  dialogEyebrow: document.getElementById("admin-dialog-eyebrow"),
  dialogTitle: document.getElementById("admin-dialog-title"),
  dialogBody: document.getElementById("admin-dialog-body"),
  dialogError: document.getElementById("admin-dialog-error"),
  dialogConfirm: document.getElementById("admin-dialog-confirm"),
  dialogCancel: document.getElementById("admin-dialog-cancel"),

  toast: document.getElementById("admin-toast"),
  toastText: document.getElementById("admin-toast-text"),
  toastUndo: document.getElementById("admin-toast-undo")
};

const ADMIN_WORDS_PAGE_SIZE = 10;
const ADMIN_QUESTIONS_PAGE_SIZE = 6;

const adminState = {
  game: "impostor", // "impostor" | "saberes"
  wordView: "all", // "all" | "categories"
  allQuery: "",
  allPage: 1,
  category: null,
  itemQuery: "",
  itemPage: 1,
  dialogAction: null,
  undoAction: null,
  toastTimer: null
};


/* ---------- utilidades ---------- */

function plural(n, singular, pluralWord) {
  return `${n} ${n === 1 ? singular : pluralWord}`;
}

function sameText(a, b) {
  return a.trim().toLowerCase() === b.trim().toLowerCase();
}

function normalizeSearch(str) {
  return (str || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
}

function updatePagerUI({ total, page, pageSize, pagerEl, prevBtn, nextBtn, infoEl, statusEl, query, singular, pluralWord }) {
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const start = (safePage - 1) * pageSize;
  const end = Math.min(start + pageSize, total);

  if (total === 0) {
    pagerEl.hidden = true;
    statusEl.hidden = true;
    return { start: 0, end: 0, page: 1 };
  }

  if (query) {
    statusEl.textContent = `${plural(total, "resultado", "resultados")}${totalPages > 1 ? ` · mostrando ${start + 1}–${end}` : ""}`;
    statusEl.hidden = false;
  } else if (totalPages > 1) {
    statusEl.textContent = `Mostrando ${start + 1}–${end} de ${plural(total, singular, pluralWord)}`;
    statusEl.hidden = false;
  } else {
    statusEl.hidden = true;
  }

  pagerEl.hidden = totalPages <= 1;
  infoEl.textContent = `Página ${safePage} de ${totalPages}`;
  prevBtn.disabled = safePage <= 1;
  nextBtn.disabled = safePage >= totalPages;

  return { start, end, page: safePage };
}

function getWordCategories() {
  return Object.keys(WORD_BANK);
}

function getQuestionCategories() {
  return [...new Set(TRIVIA_BANK.map(q => q.category))];
}

function getQuestionsIn(category) {
  return TRIVIA_BANK.filter(q => q.category === category);
}

/* Reemplaza el contenido de WORD_BANK manteniendo la misma referencia. */
function replaceWordBank(entries) {
  Object.keys(WORD_BANK).forEach(key => delete WORD_BANK[key]);
  entries.forEach(([key, words]) => { WORD_BANK[key] = words; });
  wordBankRepository.save(WORD_BANK);
}

function refreshWordViews() {
  if (typeof renderCategories === "function") {
    renderCategories();
  }
}

function refreshTriviaViews() {
  if (typeof ensureValidHostSelection === "function") {
    ensureValidHostSelection();
  }
  if (typeof renderTriviaPlayCategories === "function") {
    renderTriviaPlayCategories();
  }
}

function resetTriviaFilters(category) {
  ["hostCategory", "manageFilter", "playCategory"].forEach(key => {
    if (!category || triviaState[key] === category) {
      triviaState[key] = "Todas";
    }
  });
}


/* ---------- aviso con Deshacer ---------- */

function showAdminToast(message, undoFn) {
  clearTimeout(adminState.toastTimer);
  adminState.undoAction = undoFn || null;
  adminEls.toastText.textContent = message;
  adminEls.toastUndo.hidden = !undoFn;
  adminEls.toast.hidden = false;

  adminState.toastTimer = setTimeout(hideAdminToast, 7000);
}

function hideAdminToast() {
  clearTimeout(adminState.toastTimer);
  adminEls.toast.hidden = true;
  adminState.undoAction = null;
}

adminEls.toastUndo.addEventListener("click", () => {
  const undo = adminState.undoAction;
  hideAdminToast();
  if (undo) {
    undo();
    showAdminToast("Listo, se recuperó.");
  }
});


/* ---------- diálogo reutilizable ---------- */

function openAdminDialog({ eyebrow, title, body, confirmText, danger, onConfirm }) {
  adminEls.dialogEyebrow.textContent = eyebrow || "";
  adminEls.dialogTitle.textContent = title;
  adminEls.dialogBody.innerHTML = "";
  if (body) {
    adminEls.dialogBody.appendChild(body);
  }
  adminEls.dialogError.hidden = true;
  adminEls.dialogConfirm.textContent = confirmText || "Guardar";
  adminEls.dialogConfirm.className = danger
    ? "btn btn-block admin-btn-danger-solid"
    : "btn btn-primary btn-block";
  adminState.dialogAction = onConfirm;

  adminEls.dialog.showModal();

  const firstInput = adminEls.dialogBody.querySelector("input, textarea");
  if (firstInput) {
    setTimeout(() => {
      firstInput.focus();
      if (firstInput.select) {
        firstInput.select();
      }
    }, 60);
  }
}

function closeAdminDialog() {
  adminState.dialogAction = null;
  if (adminEls.dialog.open) {
    adminEls.dialog.close();
  }
}

adminEls.dialogConfirm.addEventListener("click", () => {
  if (!adminState.dialogAction) {
    closeAdminDialog();
    return;
  }
  const error = adminState.dialogAction();
  if (typeof error === "string" && error) {
    adminEls.dialogError.textContent = error;
    adminEls.dialogError.hidden = false;
    return;
  }
  closeAdminDialog();
});

adminEls.dialogCancel.addEventListener("click", closeAdminDialog);

adminEls.dialog.addEventListener("click", event => {
  if (event.target === adminEls.dialog) {
    closeAdminDialog();
  }
});

adminEls.dialog.addEventListener("keydown", event => {
  if (event.key === "Enter" && event.target.tagName === "INPUT") {
    event.preventDefault();
    adminEls.dialogConfirm.click();
  }
});

function makeField(labelText, value, { multiline = false, maxLength = 140, placeholder = "" } = {}) {
  const wrap = document.createElement("div");
  wrap.className = "form-field";

  const id = `admin-field-${Math.random().toString(36).slice(2, 8)}`;

  const label = document.createElement("label");
  label.htmlFor = id;
  label.textContent = labelText;

  const input = document.createElement(multiline ? "textarea" : "input");
  input.id = id;
  if (!multiline) {
    input.type = "text";
    input.autocomplete = "off";
  } else {
    input.rows = 3;
  }
  input.maxLength = maxLength;
  input.placeholder = placeholder;
  input.value = value || "";

  wrap.append(label, input);
  return { wrap, input };
}

function makeMessage(html) {
  const p = document.createElement("p");
  p.className = "admin-dialog-message";
  p.innerHTML = html;
  return p;
}


/* ==========================================================
   ACCESO POR CÓDIGO Y ROLES
   ========================================================== */

const INVITE_CODE_WORDS = ["MANGLE", "CORAL", "OLA", "GOLFO", "BAHIA", "BRISA", "ARENA", "PALMA"];

function currentRole() {
  return typeof getAccessRole === "function" ? getAccessRole() : "none";
}

function setAccessError(message) {
  adminEls.accessError.textContent = message || "";
  adminEls.accessError.hidden = !message;
}

function openAdminAccess(initialError = "") {
  hideAdminToast();
  adminEls.accessInput.value = "";
  adminEls.accessInput.type = "password";
  adminEls.accessToggle.textContent = "Ver";
  setAccessError(initialError);
  showScreen("admin-access");
  setTimeout(() => adminEls.accessInput.focus(), 180);
}

function syncAdminPermsUI(statusMsg = "", isError = false) {
  const cfg = typeof getAdminConfig === "function"
    ? getAdminConfig()
    : { allowContributors: false, contributorPin: "" };

  adminEls.permToggle.checked = Boolean(cfg.allowContributors);
  adminEls.permCodeInput.value = cfg.contributorPin || "";

  adminEls.permStatus.classList.toggle("is-error", isError);
  if (statusMsg) {
    adminEls.permStatus.textContent = statusMsg;
  } else if (cfg.allowContributors && cfg.contributorPin) {
    adminEls.permStatus.textContent =
      `Activo: otras personas pueden agregar usando "${cfg.contributorPin}".`;
  } else {
    adminEls.permStatus.textContent =
      "Desactivado: solo vos podés agregar, editar o borrar.";
  }
}

async function persistAdminPerms() {
  const nextAllow = adminEls.permToggle.checked;
  const nextPin = adminEls.permCodeInput.value.trim();

  if (nextPin.length < 3) {
    syncAdminPermsUI("El código de invitado debe tener al menos 3 caracteres.", true);
    adminEls.permCodeInput.focus();
    return;
  }

  adminEls.permSave.disabled = true;
  adminEls.permToggle.disabled = true;
  adminEls.permGen.disabled = true;
  syncAdminPermsUI("Guardando permisos...");

  const res = await saveContributorConfig({
    allowContributors: nextAllow,
    contributorPin: nextPin
  });

  adminEls.permSave.disabled = false;
  adminEls.permToggle.disabled = false;
  adminEls.permGen.disabled = false;

  if (!res.ok) {
    if (res.code === "UNAUTHORIZED") {
      openAdminAccess("Tu sesión venció. Volvé a ingresar tu clave.");
      return;
    }
    syncAdminPermsUI(res.error || "No se pudieron guardar los permisos.", true);
    // Revertir el switch al último estado confirmado si falló
    const cfg = getAdminConfig();
    adminEls.permToggle.checked = Boolean(cfg.allowContributors);
    return;
  }

  syncAdminPermsUI(
    nextAllow
      ? `Guardado ✓ · Invitados pueden agregar con "${res.config.contributorPin}".`
      : "Guardado ✓ · Permiso desactivado para otros."
  );
}

adminEls.accessToggle.addEventListener("click", () => {
  const isHidden = adminEls.accessInput.type === "password";
  adminEls.accessInput.type = isHidden ? "text" : "password";
  adminEls.accessToggle.textContent = isHidden ? "Ocultar" : "Ver";
});

adminEls.accessInput.addEventListener("input", () => setAccessError(""));

adminEls.accessForm.addEventListener("submit", async event => {
  event.preventDefault();
  const code = adminEls.accessInput.value.trim();
  if (!code) {
    setAccessError("Escribí tu código para entrar.");
    adminEls.accessInput.focus();
    return;
  }

  adminEls.accessSubmit.disabled = true;
  adminEls.accessSubmit.textContent = "Revisando...";
  setAccessError("");

  const res = await verifyAccessCode(code);

  adminEls.accessSubmit.disabled = false;
  adminEls.accessSubmit.textContent = "Entrar";

  if (!res.ok) {
    setAccessError(res.error || "No se pudo verificar el código.");
    return;
  }

  openAdmin();
});

function logoutAdmin() {
  if (typeof clearAccessSession === "function") {
    clearAccessSession();
  }
  hideAdminToast();
  showScreen("portada");
}

adminEls.adminLogout.addEventListener("click", logoutAdmin);
adminEls.contribLogout.addEventListener("click", logoutAdmin);

adminEls.contribAddWord.addEventListener("click", () => {
  if (currentRole() === "none") {
    openAdminAccess();
    return;
  }
  if (typeof openWizardStepWord === "function") {
    openWizardStepWord(true);
  }
});

adminEls.contribAddQuestion.addEventListener("click", () => {
  if (currentRole() === "none") {
    openAdminAccess();
    return;
  }
  if (typeof openSaberesWizard === "function") {
    openSaberesWizard();
  }
});

adminEls.permToggle.addEventListener("change", persistAdminPerms);
adminEls.permSave.addEventListener("click", persistAdminPerms);

adminEls.permGen.addEventListener("click", () => {
  const word = INVITE_CODE_WORDS[Math.floor(Math.random() * INVITE_CODE_WORDS.length)];
  const num = Math.floor(10 + Math.random() * 90);
  adminEls.permCodeInput.value = `${word}${num}`;
  syncAdminPermsUI('Tocá "Guardar" para activar este nuevo código.');
});

function setAdminPinStatus(msg, isError = false) {
  adminEls.newPinStatus.textContent = msg || "";
  adminEls.newPinStatus.classList.toggle("is-error", isError);
}

adminEls.newPinInput.addEventListener("input", () => setAdminPinStatus(""));
adminEls.newPinConfirm.addEventListener("input", () => setAdminPinStatus(""));

adminEls.pinForm.addEventListener("submit", async event => {
  event.preventDefault();
  const nextPin = adminEls.newPinInput.value.trim();
  const confirmPin = adminEls.newPinConfirm.value.trim();

  if (nextPin.length < 4) {
    setAdminPinStatus("La nueva clave debe tener al menos 4 caracteres.", true);
    adminEls.newPinInput.focus();
    return;
  }
  if (nextPin !== confirmPin) {
    setAdminPinStatus("Las dos claves no coinciden.", true);
    adminEls.newPinConfirm.focus();
    return;
  }

  adminEls.newPinSave.disabled = true;
  adminEls.newPinSave.textContent = "Guardando...";
  setAdminPinStatus("");

  const res = await changeAdminPin(nextPin);

  adminEls.newPinSave.disabled = false;
  adminEls.newPinSave.textContent = "Guardar nueva clave";

  if (!res.ok) {
    if (res.code === "UNAUTHORIZED") {
      openAdminAccess("Tu sesión venció. Volvé a ingresar tu clave.");
      return;
    }
    setAdminPinStatus(res.error || "No se pudo cambiar la clave.", true);
    return;
  }

  adminEls.newPinInput.value = "";
  adminEls.newPinConfirm.value = "";
  setAdminPinStatus("Clave actualizada ✓ · Usala la próxima vez que entrés.");
  if (typeof showAdminToast === "function") {
    showAdminToast("Clave de profesora actualizada.");
  }
});


/* ==========================================================
   PANTALLA 1 · ELEGIR JUEGO
   ========================================================== */

function openAdmin() {
  hideAdminToast();
  const role = currentRole();

  if (role === "contributor") {
    showScreen("admin-contributor");
    return;
  }

  if (role !== "admin") {
    openAdminAccess();
    return;
  }

  const wordCats = getWordCategories();
  const wordTotal = wordCats.reduce((sum, c) => sum + WORD_BANK[c].length, 0);
  const qCats = getQuestionCategories();

  adminEls.impostorCount.textContent =
    `${plural(wordTotal, "palabra", "palabras")} en ${plural(wordCats.length, "categoría", "categorías")}`;
  adminEls.saberesCount.textContent =
    `${plural(TRIVIA_BANK.length, "pregunta", "preguntas")} en ${plural(qCats.length, "categoría", "categorías")}`;

  syncAdminPermsUI();
  showScreen("admin-home");
}

adminEls.openBtn.addEventListener("click", openAdmin);

adminEls.pickImpostor.addEventListener("click", () => openAdminCategories("impostor"));
adminEls.pickSaberes.addEventListener("click", () => openAdminCategories("saberes"));


/* ==========================================================
   PANTALLA 2 · CATEGORÍAS
   ========================================================== */

function openAdminCategories(game) {
  if (currentRole() !== "admin") {
    openAdmin();
    return;
  }
  if (game && game !== adminState.game) {
    adminState.game = game;
    adminState.wordView = "all";
    adminState.allQuery = "";
    adminState.allPage = 1;
    adminEls.allSearch.value = "";
    adminEls.allSearchClear.hidden = true;
  } else if (game) {
    adminState.game = game;
  }
  renderAdminCategories();
  showScreen("admin-categories");
}

function renderAdminCategories() {
  const isWords = adminState.game === "impostor";
  const showAllWords = isWords && adminState.wordView === "all";

  adminEls.catTitle.textContent = isWords
    ? "Palabras de TCU Impostor"
    : "Preguntas de Saberes del Golfo";
  adminEls.catSubtitle.textContent = showAllWords
    ? "Buscá cualquier palabra para corregirla o borrarla."
    : "Tocá una categoría para ver, corregir o borrar lo que tiene adentro.";
  adminEls.addNew.textContent = isWords
    ? "+ Agregar palabra nueva"
    : "+ Agregar pregunta nueva";

  adminEls.viewSwitch.hidden = !isWords;
  adminEls.tabCats.classList.toggle("is-active", !showAllWords);
  adminEls.tabCats.setAttribute("aria-selected", String(!showAllWords));
  adminEls.tabAll.classList.toggle("is-active", showAllWords);
  adminEls.tabAll.setAttribute("aria-selected", String(showAllWords));

  adminEls.catList.hidden = showAllWords;
  adminEls.allPanel.hidden = !showAllWords;

  if (showAllWords) {
    renderAllWordsList();
    return;
  }

  const categories = isWords ? getWordCategories() : getQuestionCategories();
  adminEls.catList.innerHTML = "";

  if (categories.length === 0) {
    adminEls.catList.innerHTML = `
      <div class="empty-words">
        <strong>No hay categorías todavía</strong>
        Tocá el botón de arriba para agregar contenido nuevo.
      </div>
    `;
    return;
  }

  categories.forEach(cat => {
    const count = isWords ? WORD_BANK[cat].length : getQuestionsIn(cat).length;

    const row = document.createElement("button");
    row.type = "button";
    row.className = "admin-row";

    const text = document.createElement("span");
    text.className = "admin-row-text";

    const name = document.createElement("strong");
    name.textContent = cat;

    const meta = document.createElement("span");
    meta.textContent = isWords
      ? plural(count, "palabra", "palabras")
      : plural(count, "pregunta", "preguntas");

    text.append(name, meta);

    const arrow = document.createElement("span");
    arrow.className = "admin-row-arrow";
    arrow.setAttribute("aria-hidden", "true");
    arrow.textContent = "›";

    row.append(text, arrow);
    row.addEventListener("click", () => openAdminItems(cat));

    adminEls.catList.appendChild(row);
  });
}

function renderAllWordsList() {
  const allEntries = [];
  getWordCategories().forEach(cat => {
    WORD_BANK[cat].forEach((raw, index) => {
      allEntries.push({ cat, index, entry: normalizeWordEntry(raw) });
    });
  });

  allEntries.sort((a, b) =>
    a.entry.word.localeCompare(b.entry.word, "es", { sensitivity: "base" })
  );

  const q = normalizeSearch(adminState.allQuery);
  const filtered = q
    ? allEntries.filter(
        item =>
          normalizeSearch(item.entry.word).includes(q) ||
          normalizeSearch(item.cat).includes(q)
      )
    : allEntries;

  const { start, end, page } = updatePagerUI({
    total: filtered.length,
    page: adminState.allPage,
    pageSize: ADMIN_WORDS_PAGE_SIZE,
    pagerEl: adminEls.allPager,
    prevBtn: adminEls.allPrev,
    nextBtn: adminEls.allNext,
    infoEl: adminEls.allPageInfo,
    statusEl: adminEls.allStatus,
    query: q,
    singular: "palabra",
    pluralWord: "palabras"
  });
  adminState.allPage = page;

  adminEls.allList.innerHTML = "";

  if (filtered.length === 0) {
    adminEls.allList.innerHTML = q
      ? `<div class="empty-words"><strong>Sin resultados</strong>No encontramos palabras con "${escapeHTML(adminState.allQuery.trim())}".</div>`
      : `<div class="empty-words"><strong>No hay palabras todavía</strong>Tocá el botón de arriba para agregar la primera.</div>`;
    return;
  }

  filtered.slice(start, end).forEach(item => {
    adminEls.allList.appendChild(
      buildWordItemElement(item.cat, item.index, item.entry, true, renderAllWordsList)
    );
  });
}

adminEls.tabCats.addEventListener("click", () => {
  adminState.wordView = "categories";
  renderAdminCategories();
});

adminEls.tabAll.addEventListener("click", () => {
  adminState.wordView = "all";
  adminState.allPage = 1;
  renderAdminCategories();
});

adminEls.allSearch.addEventListener("input", () => {
  adminState.allQuery = adminEls.allSearch.value;
  adminState.allPage = 1;
  adminEls.allSearchClear.hidden = !adminState.allQuery;
  renderAllWordsList();
});

adminEls.allSearchClear.addEventListener("click", () => {
  adminState.allQuery = "";
  adminState.allPage = 1;
  adminEls.allSearch.value = "";
  adminEls.allSearchClear.hidden = true;
  renderAllWordsList();
  adminEls.allSearch.focus();
});

adminEls.allPrev.addEventListener("click", () => {
  if (adminState.allPage > 1) {
    adminState.allPage--;
    renderAllWordsList();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
});

adminEls.allNext.addEventListener("click", () => {
  adminState.allPage++;
  renderAllWordsList();
  window.scrollTo({ top: 0, behavior: "smooth" });
});

adminEls.backToHome.addEventListener("click", openAdmin);

adminEls.addNew.addEventListener("click", () => {
  if (adminState.game === "impostor") {
    if (typeof openWizardStepWord === "function") {
      openWizardStepWord(true);
    }
  } else if (typeof openSaberesWizard === "function") {
    openSaberesWizard();
  }
});

adminEls.restore.addEventListener("click", () => {
  const isWords = adminState.game === "impostor";
  const what = isWords ? "las palabras" : "las preguntas";

  openAdminDialog({
    eyebrow: "Cuidado",
    title: "¿Volver al contenido original?",
    body: makeMessage(
      `Se borrarán ${what} que ustedes agregaron o cambiaron y quedarán solo las que traía el juego. <strong>Esto no se puede deshacer.</strong>`
    ),
    confirmText: "Sí, volver al original",
    danger: true,
    onConfirm: () => {
      if (isWords) {
        replaceWordBank(Object.entries(structuredClone(DEFAULT_WORD_BANK)));
        state.category = null;
        refreshWordViews();
      } else {
        TRIVIA_BANK = triviaBankRepository.resetDefaults();
        triviaState.hostActiveId = TRIVIA_BANK[0]?.id || null;
        triviaState.hostAskedIds.clear();
        resetTriviaFilters(null);
        refreshTriviaViews();
      }
      renderAdminCategories();
      showAdminToast("Se restauró el contenido original.");
    }
  });
});


/* ==========================================================
   PANTALLA 3 · CONTENIDO DE UNA CATEGORÍA
   ========================================================== */

function openAdminItems(category) {
  if (currentRole() !== "admin") {
    openAdmin();
    return;
  }
  adminState.category = category;
  adminState.itemQuery = "";
  adminState.itemPage = 1;
  adminEls.itemSearch.value = "";
  adminEls.itemSearchClear.hidden = true;
  renderAdminItems();
  showScreen("admin-items");
}

function buildWordItemElement(cat, index, entry, showCategory, onChanged) {
  const item = document.createElement("div");
  item.className = "admin-item";

  const main = document.createElement("div");
  main.className = "admin-item-main";

  if (entry.image) {
    const img = document.createElement("img");
    img.className = "admin-item-thumb";
    img.src = entry.image;
    img.alt = "";
    img.loading = "lazy";
    main.appendChild(img);
  }

  if (showCategory) {
    const info = document.createElement("div");
    info.className = "admin-item-word-info";

    const text = document.createElement("strong");
    text.className = "admin-item-title";
    text.textContent = entry.word;

    const tag = document.createElement("span");
    tag.className = "admin-item-cat-tag";
    tag.textContent = cat;

    info.append(text, tag);
    main.appendChild(info);
  } else {
    const text = document.createElement("strong");
    text.className = "admin-item-title";
    text.textContent = entry.word;
    main.appendChild(text);
  }

  item.append(
    main,
    makeItemActions(
      () => editWord(cat, index, onChanged),
      () => deleteWord(cat, index, onChanged)
    )
  );
  return item;
}

function makeItemActions(onEdit, onDelete) {
  const actions = document.createElement("div");
  actions.className = "admin-item-actions";

  const editBtn = document.createElement("button");
  editBtn.type = "button";
  editBtn.className = "admin-item-btn";
  editBtn.textContent = "Editar";
  editBtn.addEventListener("click", onEdit);

  const delBtn = document.createElement("button");
  delBtn.type = "button";
  delBtn.className = "admin-item-btn is-danger";
  delBtn.textContent = "Borrar";
  delBtn.addEventListener("click", onDelete);

  actions.append(editBtn, delBtn);
  return actions;
}

function renderAdminItems() {
  const cat = adminState.category;
  const isWords = adminState.game === "impostor";

  const exists = isWords
    ? Boolean(WORD_BANK[cat])
    : getQuestionsIn(cat).length > 0;

  if (!exists) {
    openAdminCategories();
    return;
  }

  adminEls.itemsEyebrow.textContent = isWords
    ? "Categoría · TCU Impostor"
    : "Categoría · Saberes del Golfo";
  adminEls.itemsTitle.textContent = cat;
  adminEls.itemSearch.placeholder = isWords
    ? "Buscar palabra en esta categoría..."
    : "Buscar pregunta o respuesta...";
  adminEls.itemList.innerHTML = "";

  const q = normalizeSearch(adminState.itemQuery);

  if (isWords) {
    const words = WORD_BANK[cat];
    adminEls.itemsCount.textContent = plural(words.length, "palabra", "palabras");
    adminEls.itemSearchBox.hidden = words.length === 0;

    if (words.length === 0) {
      adminEls.itemStatus.hidden = true;
      adminEls.itemPager.hidden = true;
      adminEls.itemList.innerHTML = `
        <div class="empty-words">
          <strong>Esta categoría está vacía</strong>
          Podés borrarla o volver a Categorías para agregar palabras nuevas.
        </div>
      `;
      return;
    }

    const mapped = words.map((raw, index) => ({ index, entry: normalizeWordEntry(raw) }));
    const filtered = q
      ? mapped.filter(item => normalizeSearch(item.entry.word).includes(q))
      : mapped;

    const { start, end, page } = updatePagerUI({
      total: filtered.length,
      page: adminState.itemPage,
      pageSize: ADMIN_WORDS_PAGE_SIZE,
      pagerEl: adminEls.itemPager,
      prevBtn: adminEls.itemPrev,
      nextBtn: adminEls.itemNext,
      infoEl: adminEls.itemPageInfo,
      statusEl: adminEls.itemStatus,
      query: q,
      singular: "palabra",
      pluralWord: "palabras"
    });
    adminState.itemPage = page;

    if (filtered.length === 0) {
      adminEls.itemList.innerHTML = `
        <div class="empty-words">
          <strong>Sin resultados</strong>
          No encontramos palabras con "${escapeHTML(adminState.itemQuery.trim())}" en esta categoría.
        </div>
      `;
      return;
    }

    filtered.slice(start, end).forEach(item => {
      adminEls.itemList.appendChild(
        buildWordItemElement(cat, item.index, item.entry, false, renderAdminItems)
      );
    });
  } else {
    const questions = getQuestionsIn(cat);
    adminEls.itemsCount.textContent = plural(questions.length, "pregunta", "preguntas");
    adminEls.itemSearchBox.hidden = questions.length === 0;

    const filtered = q
      ? questions.filter(
          item =>
            normalizeSearch(item.question).includes(q) ||
            normalizeSearch(item.options[item.correct]).includes(q) ||
            normalizeSearch(item.note).includes(q)
        )
      : questions;

    const { start, end, page } = updatePagerUI({
      total: filtered.length,
      page: adminState.itemPage,
      pageSize: ADMIN_QUESTIONS_PAGE_SIZE,
      pagerEl: adminEls.itemPager,
      prevBtn: adminEls.itemPrev,
      nextBtn: adminEls.itemNext,
      infoEl: adminEls.itemPageInfo,
      statusEl: adminEls.itemStatus,
      query: q,
      singular: "pregunta",
      pluralWord: "preguntas"
    });
    adminState.itemPage = page;

    if (filtered.length === 0) {
      adminEls.itemList.innerHTML = `
        <div class="empty-words">
          <strong>Sin resultados</strong>
          No encontramos preguntas con "${escapeHTML(adminState.itemQuery.trim())}" en esta categoría.
        </div>
      `;
      return;
    }

    filtered.slice(start, end).forEach(qItem => {
      const item = document.createElement("div");
      item.className = "admin-item admin-item--question";

      const main = document.createElement("div");
      main.className = "admin-item-main admin-item-main--stack";

      const title = document.createElement("strong");
      title.className = "admin-item-title";
      title.textContent = qItem.question;

      const answer = document.createElement("span");
      answer.className = "admin-item-sub";
      answer.textContent = `Respuesta: ${qItem.options[qItem.correct]}`;

      const isPlayable = Array.isArray(qItem.options) && qItem.options.length >= 4;
      const mode = document.createElement("span");
      mode.className = isPlayable ? "manage-q-mode" : "manage-q-mode is-host-only";
      mode.textContent = isPlayable ? "Host y Jugar" : "Solo Host";

      main.append(title, answer, mode);

      item.append(
        main,
        makeItemActions(
          () => editQuestion(qItem.id),
          () => deleteQuestion(qItem.id)
        )
      );
      adminEls.itemList.appendChild(item);
    });
  }
}

adminEls.itemSearch.addEventListener("input", () => {
  adminState.itemQuery = adminEls.itemSearch.value;
  adminState.itemPage = 1;
  adminEls.itemSearchClear.hidden = !adminState.itemQuery;
  renderAdminItems();
});

adminEls.itemSearchClear.addEventListener("click", () => {
  adminState.itemQuery = "";
  adminState.itemPage = 1;
  adminEls.itemSearch.value = "";
  adminEls.itemSearchClear.hidden = true;
  renderAdminItems();
  adminEls.itemSearch.focus();
});

adminEls.itemPrev.addEventListener("click", () => {
  if (adminState.itemPage > 1) {
    adminState.itemPage--;
    renderAdminItems();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
});

adminEls.itemNext.addEventListener("click", () => {
  adminState.itemPage++;
  renderAdminItems();
  window.scrollTo({ top: 0, behavior: "smooth" });
});

adminEls.backToCats.addEventListener("click", () => openAdminCategories());


/* ---------- palabras ---------- */

function editWord(cat, index, onChanged) {
  const refresh = onChanged || renderAdminItems;
  const entry = normalizeWordEntry(WORD_BANK[cat][index]);
  const body = document.createElement("div");
  body.className = "admin-dialog-fields";

  const { wrap, input } = makeField("Palabra", entry.word, { maxLength: 40 });
  body.appendChild(wrap);

  let currentImage = entry.image || null;
  let currentCredit = entry.credit || null;

  /* --- sección de foto --- */
  const photoSection = document.createElement("div");
  photoSection.className = "admin-photo-section";

  const photoLabel = document.createElement("span");
  photoLabel.className = "admin-photo-label";
  photoLabel.textContent = "Foto (opcional)";

  const imgBox = document.createElement("div");
  imgBox.className = "admin-image-box";

  const previewImg = document.createElement("img");
  previewImg.alt = "";

  const previewInfo = document.createElement("span");
  previewInfo.className = "admin-image-info";

  const removeBtn = document.createElement("button");
  removeBtn.type = "button";
  removeBtn.className = "btn btn-ghost btn-sm";
  removeBtn.textContent = "Quitar";

  imgBox.append(previewImg, previewInfo, removeBtn);

  const photoStatus = document.createElement("p");
  photoStatus.className = "admin-photo-status";
  photoStatus.hidden = true;

  const fileInput = document.createElement("input");
  fileInput.type = "file";
  fileInput.accept = "image/*";
  fileInput.hidden = true;

  const dropzone = document.createElement("div");
  dropzone.className = "photo-dropzone";
  dropzone.setAttribute("role", "button");
  dropzone.setAttribute("tabindex", "0");

  const dzIcon = document.createElement("span");
  dzIcon.className = "photo-dropzone-icon";
  dzIcon.setAttribute("aria-hidden", "true");
  dzIcon.textContent = "📷";

  const dzText = document.createElement("span");
  dzText.className = "photo-dropzone-text";
  dzText.textContent = "Subí o arrastrá una foto aquí";

  const dzHint = document.createElement("span");
  dzHint.className = "photo-dropzone-hint";
  dzHint.textContent = "Tocá para elegir o soltá una imagen";

  dropzone.append(dzIcon, dzText, dzHint);

  const wikiBtn = document.createElement("button");
  wikiBtn.type = "button";
  wikiBtn.className = "btn btn-ghost btn-sm btn-block";
  wikiBtn.textContent = "🔍 Buscar en Wikipedia / Commons";

  /* mini buscador de Wikipedia/Commons */
  const wikiPanel = document.createElement("div");
  wikiPanel.className = "admin-wiki-panel";
  wikiPanel.hidden = true;

  const wikiNote = document.createElement("p");
  wikiNote.className = "admin-wiki-note";
  wikiNote.textContent =
    "Resultados de Wikipedia/Commons: pueden no ser exactos para términos locales. Si ninguna calza, subí una foto propia o dejalo sin foto.";

  const wikiForm = document.createElement("div");
  wikiForm.className = "admin-wiki-bar";

  const wikiInput = document.createElement("input");
  wikiInput.type = "search";
  wikiInput.placeholder = "Buscar foto...";
  wikiInput.value = entry.word;

  const wikiGo = document.createElement("button");
  wikiGo.type = "button";
  wikiGo.className = "btn btn-secondary btn-sm";
  wikiGo.textContent = "Buscar";

  wikiForm.append(wikiInput, wikiGo);

  const wikiStatus = document.createElement("p");
  wikiStatus.className = "admin-photo-status";

  const wikiGrid = document.createElement("div");
  wikiGrid.className = "admin-wiki-grid";

  wikiPanel.append(wikiNote, wikiForm, wikiStatus, wikiGrid);

  function syncPreview() {
    if (currentImage) {
      previewImg.src = currentImage;
      previewInfo.textContent = currentCredit || "Foto lista";
      imgBox.hidden = false;
      dzText.textContent = "Cambiá o arrastrá otra foto aquí";
    } else {
      imgBox.hidden = true;
      dzText.textContent = "Subí o arrastrá una foto aquí";
    }
  }

  removeBtn.addEventListener("click", () => {
    currentImage = null;
    currentCredit = null;
    photoStatus.hidden = true;
    syncPreview();
  });

  attachImageDropzone(dropzone, fileInput, async file => {
    photoStatus.textContent = "Optimizando foto...";
    photoStatus.hidden = false;
    try {
      const dataUrl = await compressImageFile(file);
      currentImage = dataUrl;
      currentCredit = "Foto subida";
      photoStatus.hidden = true;
      wikiPanel.hidden = true;
      syncPreview();
    } catch (err) {
      photoStatus.textContent = err.message || "No se pudo cargar la foto.";
      photoStatus.hidden = false;
    }
  });

  async function runMiniWikiSearch() {
    if (typeof searchWikimediaImages !== "function") {
      return;
    }
    const q = wikiInput.value.trim();
    if (!q) {
      wikiStatus.textContent = "Escribí una palabra para buscar.";
      return;
    }
    wikiGo.disabled = true;
    wikiStatus.textContent = "Buscando en Wikipedia y Wikimedia Commons...";
    wikiGrid.innerHTML = "";
    try {
      const results = await searchWikimediaImages(q);
      if (results.length === 0) {
        wikiStatus.textContent = "No encontramos fotos con ese término.";
        return;
      }
      wikiStatus.textContent = "Tocá una foto para elegirla:";
      results.forEach(res => {
        const card = document.createElement("button");
        card.type = "button";
        card.className = currentImage === res.image
          ? "admin-wiki-thumb is-selected"
          : "admin-wiki-thumb";
        const thumb = document.createElement("img");
        thumb.src = res.image;
        thumb.alt = q;
        thumb.loading = "lazy";
        card.appendChild(thumb);
        card.addEventListener("click", () => {
          currentImage = res.image;
          currentCredit = res.credit || "Wikimedia Commons";
          wikiPanel.hidden = true;
          syncPreview();
        });
        wikiGrid.appendChild(card);
      });
    } catch {
      wikiStatus.textContent = "No se pudo conectar con Wikimedia.";
    } finally {
      wikiGo.disabled = false;
    }
  }

  wikiBtn.addEventListener("click", () => {
    wikiPanel.hidden = !wikiPanel.hidden;
    if (!wikiPanel.hidden) {
      wikiInput.value = input.value.trim() || entry.word;
      runMiniWikiSearch();
    }
  });

  wikiGo.addEventListener("click", runMiniWikiSearch);
  wikiInput.addEventListener("keydown", ev => {
    if (ev.key === "Enter") {
      ev.preventDefault();
      ev.stopPropagation();
      runMiniWikiSearch();
    }
  });

  syncPreview();
  photoSection.append(photoLabel, imgBox, fileInput, dropzone, photoStatus, wikiBtn, wikiPanel);
  body.appendChild(photoSection);

  openAdminDialog({
    eyebrow: cat,
    title: "Editar palabra",
    body,
    confirmText: "Guardar cambios",
    onConfirm: () => {
      const newWord = input.value.trim();
      if (!newWord) {
        return "La palabra no puede quedar vacía.";
      }
      const duplicate = WORD_BANK[cat].some(
        (w, i) => i !== index && sameText(normalizeWordEntry(w).word, newWord)
      );
      if (duplicate) {
        return `"${newWord}" ya está en esta categoría.`;
      }

      WORD_BANK[cat][index] = currentImage
        ? { word: newWord, image: currentImage, credit: currentCredit || null }
        : newWord;

      wordBankRepository.save(WORD_BANK);
      refreshWordViews();
      refresh();
      showAdminToast("Cambios guardados.");
    }
  });
}

function deleteWord(cat, index, onChanged) {
  const refresh = onChanged || renderAdminItems;
  const raw = WORD_BANK[cat][index];
  const word = normalizeWordEntry(raw).word;

  wordBankRepository.deleteWord(WORD_BANK, cat, index);
  refreshWordViews();
  refresh();

  showAdminToast(`Se borró "${word}".`, () => {
    if (!WORD_BANK[cat]) {
      return;
    }
    WORD_BANK[cat].splice(index, 0, raw);
    wordBankRepository.save(WORD_BANK);
    refreshWordViews();
    if (adminState.wordView === "all" && !adminEls.allPanel.hidden) {
      renderAllWordsList();
    } else if (adminState.category === cat) {
      renderAdminItems();
    }
  });
}


/* ---------- preguntas ---------- */

function editQuestion(id) {
  const q = TRIVIA_BANK.find(item => item.id === id);
  if (!q) {
    return;
  }

  const body = document.createElement("div");
  body.className = "admin-dialog-fields";

  const qField = makeField("Pregunta", q.question, { multiline: true, maxLength: 200 });
  const aField = makeField("Respuesta correcta", q.options[q.correct], { maxLength: 140 });
  const nField = makeField("Dato cultural (opcional)", q.note, { multiline: true, maxLength: 240 });

  body.append(qField.wrap, aField.wrap, nField.wrap);

  openAdminDialog({
    eyebrow: q.category,
    title: "Editar pregunta",
    body,
    confirmText: "Guardar cambios",
    onConfirm: () => {
      const questionText = qField.input.value.trim();
      const answerText = aField.input.value.trim();
      if (!questionText) {
        return "La pregunta no puede quedar vacía.";
      }
      if (!answerText) {
        return "La respuesta no puede quedar vacía.";
      }
      const clash = q.options.some(
        (opt, i) => i !== q.correct && sameText(opt, answerText)
      );
      if (clash) {
        return "La respuesta es igual a una de las opciones incorrectas.";
      }

      q.question = questionText;
      q.options[q.correct] = answerText;
      q.note = nField.input.value.trim() || "Pregunta agregada para esta actividad del TC-782.";

      triviaBankRepository.save(TRIVIA_BANK);
      refreshTriviaViews();
      renderAdminItems();
      showAdminToast("Cambios guardados.");
    }
  });
}

function deleteQuestion(id) {
  const index = TRIVIA_BANK.findIndex(item => item.id === id);
  if (index === -1) {
    return;
  }
  const removed = TRIVIA_BANK[index];
  const cat = removed.category;

  triviaBankRepository.deleteQuestion(TRIVIA_BANK, id);
  refreshTriviaViews();
  renderAdminItems();

  showAdminToast("Se borró la pregunta.", () => {
    TRIVIA_BANK.splice(Math.min(index, TRIVIA_BANK.length), 0, removed);
    triviaBankRepository.save(TRIVIA_BANK);
    refreshTriviaViews();
    if (adminState.category === cat) {
      openAdminItems(cat);
    }
  });
}


/* ---------- categoría: cambiar nombre ---------- */

adminEls.renameCat.addEventListener("click", () => {
  const oldName = adminState.category;
  const isWords = adminState.game === "impostor";

  const body = document.createElement("div");
  body.className = "admin-dialog-fields";
  const { wrap, input } = makeField("Nuevo nombre", oldName, { maxLength: 40 });
  body.appendChild(wrap);

  openAdminDialog({
    eyebrow: "Categoría",
    title: "Cambiar nombre",
    body,
    confirmText: "Guardar nombre",
    onConfirm: () => {
      const newName = input.value.trim();
      if (!newName) {
        return "El nombre no puede quedar vacío.";
      }
      if (newName === oldName) {
        return null;
      }

      const others = (isWords ? getWordCategories() : getQuestionCategories())
        .filter(c => c !== oldName);
      if (others.some(c => sameText(c, newName))) {
        return "Ya existe otra categoría con ese nombre.";
      }

      if (isWords) {
        replaceWordBank(
          Object.entries(WORD_BANK).map(([key, words]) =>
            [key === oldName ? newName : key, words]
          )
        );
        if (state.category === oldName) {
          state.category = newName;
        }
        refreshWordViews();
      } else {
        TRIVIA_BANK.forEach(q => {
          if (q.category === oldName) {
            q.category = newName;
          }
        });
        triviaBankRepository.save(TRIVIA_BANK);
        resetTriviaFilters(oldName);
        refreshTriviaViews();
      }

      adminState.category = newName;
      renderAdminItems();
      showAdminToast("Nombre actualizado.");
    }
  });
});


/* ---------- categoría: borrar ---------- */

adminEls.deleteCat.addEventListener("click", () => {
  const cat = adminState.category;
  const isWords = adminState.game === "impostor";
  const count = isWords ? WORD_BANK[cat].length : getQuestionsIn(cat).length;
  const contentText = isWords
    ? plural(count, "palabra", "palabras")
    : plural(count, "pregunta", "preguntas");

  openAdminDialog({
    eyebrow: "Borrar categoría",
    title: `¿Borrar "${cat}"?`,
    body: makeMessage(
      count > 0
        ? `También se borrarán sus <strong>${contentText}</strong>.`
        : "La categoría está vacía."
    ),
    confirmText: "Sí, borrar",
    danger: true,
    onConfirm: () => {
      let undo;

      if (isWords) {
        const snapshot = Object.entries(WORD_BANK);
        wordBankRepository.deleteCategory(WORD_BANK, cat);
        if (state.category === cat) {
          state.category = null;
        }
        refreshWordViews();
        undo = () => {
          replaceWordBank(snapshot);
          refreshWordViews();
          renderAdminCategories();
        };
      } else {
        const snapshot = TRIVIA_BANK.slice();
        TRIVIA_BANK = TRIVIA_BANK.filter(q => q.category !== cat);
        triviaBankRepository.save(TRIVIA_BANK);
        resetTriviaFilters(cat);
        refreshTriviaViews();
        undo = () => {
          TRIVIA_BANK = snapshot;
          triviaBankRepository.save(TRIVIA_BANK);
          refreshTriviaViews();
          renderAdminCategories();
        };
      }

      adminState.category = null;
      openAdminCategories();
      showAdminToast(`Se borró la categoría "${cat}".`, undo);
    }
  });
});


/* Ocultar el aviso al salir del administrador */
document.addEventListener("click", event => {
  const btn = event.target.closest('[data-action="volver-portada"]');
  if (btn) {
    hideAdminToast();
  }
});
