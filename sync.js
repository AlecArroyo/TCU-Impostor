/* ==========================================================
   SINCRONIZACIÓN CON GOOGLE SHEETS (APPS SCRIPT) + ROLES
   Mantiene localStorage como respaldo offline y valida el rol
   contra la pestaña "Config" del Google Sheet:
   - none        → solo puede leer y jugar
   - contributor → solo puede AGREGAR (cuando el permiso está ON)
   - admin       → profesora: agregar, editar, borrar y permisos
   ========================================================== */

// URL de la Aplicación web de Google Apps Script:
const SHEETS_API_URL = "https://script.google.com/macros/s/AKfycbwnIc_6MCpN9sTZoooHmqplUTZJBlUPG56tiQjk-dy6LykFnvECosbogQ253ScM7vyFtg/exec";

const SHEETS_SESSION_KEY = "tcu-access-session-v1";

const syncState = {
  suppressPush: false,
  wordsTimer: null,
  questionsTimer: null,
  role: "none", // "none" | "contributor" | "admin"
  pin: "",
  config: {
    allowContributors: false,
    contributorPin: ""
  }
};


/* ---------- sesión local ---------- */

function loadSavedSession() {
  try {
    const raw = sessionStorage.getItem(SHEETS_SESSION_KEY);
    if (!raw) {
      return;
    }
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed.pin === "string" && parsed.pin) {
      syncState.pin = parsed.pin;
      syncState.role = parsed.role === "admin" || parsed.role === "contributor"
        ? parsed.role
        : "none";
      if (parsed.config && typeof parsed.config === "object") {
        syncState.config = {
          allowContributors: Boolean(parsed.config.allowContributors),
          contributorPin: String(parsed.config.contributorPin || "")
        };
      }
    }
  } catch {
    // ignorar si sessionStorage no está disponible
  }
}

function persistSession() {
  try {
    if (!syncState.pin || syncState.role === "none") {
      sessionStorage.removeItem(SHEETS_SESSION_KEY);
      return;
    }
    sessionStorage.setItem(
      SHEETS_SESSION_KEY,
      JSON.stringify({
        pin: syncState.pin,
        role: syncState.role,
        config: syncState.role === "admin" ? syncState.config : null
      })
    );
  } catch {
    // ignorar
  }
}

function clearAccessSession() {
  syncState.role = "none";
  syncState.pin = "";
  syncState.config = { allowContributors: false, contributorPin: "" };
  clearTimeout(syncState.wordsTimer);
  clearTimeout(syncState.questionsTimer);
  persistSession();
}

function getAccessRole() {
  return syncState.role;
}

function getAdminConfig() {
  return { ...syncState.config };
}

loadSavedSession();


/* ---------- conversión de formatos ---------- */

function serializeWordBank(bank) {
  const rows = [];
  Object.entries(bank).forEach(([category, words]) => {
    if (!Array.isArray(words)) {
      return;
    }
    words.forEach(raw => {
      const entry = normalizeWordEntry(raw);
      if (!entry.word) {
        return;
      }
      rows.push({
        category,
        word: entry.word,
        image: entry.image || "",
        credit: entry.credit || ""
      });
    });
  });
  return rows;
}

function hydrateWordBank(rows) {
  const bank = {};
  rows.forEach(item => {
    const cat = String(item.category || "").trim();
    const word = String(item.word || "").trim();
    if (!cat || !word) {
      return;
    }
    if (!bank[cat]) {
      bank[cat] = [];
    }
    bank[cat].push(
      item.image
        ? { word, image: item.image, credit: item.credit || null }
        : word
    );
  });
  return bank;
}

function serializeTriviaBank(list) {
  return list.map(q => {
    const opts = Array.isArray(q.options) ? q.options : [];
    const correctIdx = typeof q.correct === "number" ? q.correct : 0;
    const correctText = opts[correctIdx] || opts[0] || "";
    const wrongs = opts.filter((_, i) => i !== correctIdx);
    return {
      id: q.id || `q-${Date.now()}`,
      category: q.category || "",
      question: q.question || "",
      correctText,
      wrongs: wrongs.length === 3 ? wrongs : [],
      note: q.note || ""
    };
  });
}


/* ---------- comunicación con Apps Script ---------- */

function notifySyncIssue(message) {
  if (typeof showAdminToast === "function") {
    showAdminToast(message);
  }
}

async function postToSheets(payload, pinOverride) {
  if (!SHEETS_API_URL) {
    return { ok: false, skipped: true, error: "Falta configurar la URL de Google Sheets." };
  }

  const pin = pinOverride !== undefined ? pinOverride : syncState.pin;
  const body = { ...payload, pin };

  try {
    const response = await fetch(SHEETS_API_URL, {
      method: "POST",
      // text/plain evita el preflight CORS que bloquea Apps Script
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(body)
    });

    const data = await response.json();
    return data;
  } catch (error) {
    console.warn("Sin conexión con Google Sheets:", error);
    return {
      ok: false,
      code: "NETWORK",
      error: "Sin conexión con Google Sheets. Revisá tu internet."
    };
  }
}

async function verifyAccessCode(rawPin) {
  const pin = String(rawPin || "").trim();
  if (!pin) {
    return { ok: false, error: "Escribí tu código para continuar." };
  }

  const data = await postToSheets({ action: "check_access" }, pin);

  if (data.ok && (data.role === "admin" || data.role === "contributor")) {
    syncState.pin = pin;
    syncState.role = data.role;
    if (data.role === "admin" && data.config) {
      syncState.config = {
        allowContributors: Boolean(data.config.allowContributors),
        contributorPin: String(data.config.contributorPin || "")
      };
    } else {
      syncState.config = { allowContributors: false, contributorPin: "" };
    }
    persistSession();
    return data;
  }

  if (data.code === "UNAUTHORIZED" || data.code === "DISABLED") {
    clearAccessSession();
  }

  return data;
}

async function saveContributorConfig({ allowContributors, contributorPin }) {
  const data = await postToSheets({
    action: "update_config",
    allowContributors: Boolean(allowContributors),
    contributorPin: String(contributorPin || "").trim()
  });

  if (data.ok && data.config) {
    syncState.config = {
      allowContributors: Boolean(data.config.allowContributors),
      contributorPin: String(data.config.contributorPin || "")
    };
    persistSession();
  } else if (data.code === "UNAUTHORIZED") {
    clearAccessSession();
  }

  return data;
}

async function changeAdminPin(newPin) {
  const clean = String(newPin || "").trim();
  const data = await postToSheets({
    action: "change_admin_pin",
    newPin: clean
  });

  if (data.ok) {
    syncState.pin = clean;
    persistSession();
  } else if (data.code === "UNAUTHORIZED") {
    clearAccessSession();
  }

  return data;
}

async function pushNewWordToSheets(wordObj) {
  const data = await postToSheets({
    action: "add_word",
    word: wordObj
  });

  if (!data.ok && (data.code === "UNAUTHORIZED" || data.code === "DISABLED")) {
    clearAccessSession();
  }
  return data;
}

async function pushNewQuestionToSheets(questionObj) {
  const data = await postToSheets({
    action: "add_question",
    question: questionObj
  });

  if (!data.ok && (data.code === "UNAUTHORIZED" || data.code === "DISABLED")) {
    clearAccessSession();
  }
  return data;
}

function scheduleWordsSync(bank) {
  // Solo la profesora (admin) puede sincronizar la hoja completa.
  if (!SHEETS_API_URL || syncState.suppressPush || syncState.role !== "admin") {
    return;
  }
  clearTimeout(syncState.wordsTimer);
  syncState.wordsTimer = setTimeout(async () => {
    const data = await postToSheets({
      action: "sync_words",
      words: serializeWordBank(bank)
    });
    if (!data.ok) {
      if (data.code === "UNAUTHORIZED" || data.code === "FORBIDDEN") {
        clearAccessSession();
      }
      notifySyncIssue(data.error || "No se pudo guardar en Google Sheets.");
    }
  }, 250);
}

function scheduleQuestionsSync(list) {
  if (!SHEETS_API_URL || syncState.suppressPush || syncState.role !== "admin") {
    return;
  }
  clearTimeout(syncState.questionsTimer);
  syncState.questionsTimer = setTimeout(async () => {
    const data = await postToSheets({
      action: "sync_questions",
      questions: serializeTriviaBank(list)
    });
    if (!data.ok) {
      if (data.code === "UNAUTHORIZED" || data.code === "FORBIDDEN") {
        clearAccessSession();
      }
      notifySyncIssue(data.error || "No se pudo guardar en Google Sheets.");
    }
  }, 250);
}


/* ---------- interceptar guardados existentes ---------- */

if (typeof wordBankRepository !== "undefined") {
  const originalWordSave = wordBankRepository.save.bind(wordBankRepository);
  wordBankRepository.save = function syncedWordSave(bank) {
    originalWordSave(bank);
    scheduleWordsSync(bank);
  };
}

if (typeof triviaBankRepository !== "undefined") {
  const originalTriviaSave = triviaBankRepository.save.bind(triviaBankRepository);
  triviaBankRepository.save = function syncedTriviaSave(list) {
    originalTriviaSave(list);
    scheduleQuestionsSync(list);
  };
}


/* ---------- carga inicial desde Google Sheets ---------- */

function refreshAllViewsAfterSync() {
  if (typeof renderCategories === "function") {
    renderCategories();
  }
  if (typeof ensureValidHostSelection === "function") {
    ensureValidHostSelection();
  }
  if (typeof renderTriviaPlayCategories === "function") {
    renderTriviaPlayCategories();
  }
  if (typeof renderAdminCategories === "function") {
    const active = document.querySelector(".screen.is-active")?.dataset.screen;
    if (active === "admin-categories") {
      renderAdminCategories();
    } else if (active === "admin-items" && typeof renderAdminItems === "function") {
      renderAdminItems();
    }
  }
}

async function initSheetsSync() {
  if (!SHEETS_API_URL) {
    return;
  }

  try {
    const response = await fetch(SHEETS_API_URL, { cache: "no-store" });
    if (!response.ok) {
      return;
    }
    const data = await response.json();
    if (!data.ok) {
      return;
    }

    syncState.suppressPush = true;

    if (Array.isArray(data.words) && data.words.length > 0) {
      const freshBank = hydrateWordBank(data.words);
      Object.keys(WORD_BANK).forEach(k => delete WORD_BANK[k]);
      Object.entries(freshBank).forEach(([k, v]) => { WORD_BANK[k] = v; });
      wordBankRepository.save(WORD_BANK);
    }

    if (Array.isArray(data.questions) && data.questions.length > 0) {
      TRIVIA_BANK.splice(0, TRIVIA_BANK.length, ...data.questions);
      triviaBankRepository.save(TRIVIA_BANK);
    }

    syncState.suppressPush = false;
    refreshAllViewsAfterSync();
  } catch (error) {
    syncState.suppressPush = false;
    console.warn("Usando copia local (sin conexión a Google Sheets):", error);
  }

  // Si había una sesión abierta en esta pestaña, revalidamos el permiso por si la profe lo apagó.
  if (syncState.pin) {
    verifyAccessCode(syncState.pin);
  }
}

initSheetsSync();
