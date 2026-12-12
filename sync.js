/* ==========================================================
   SINCRONIZACIÓN CON GOOGLE SHEETS (APPS SCRIPT)
   Mantiene localStorage como respaldo offline y sincroniza en
   segundo plano con el Google Sheet cuando SHEETS_API_URL está
   configurada.
   ========================================================== */

// Pegá aquí la URL que te da Google Apps Script al implementar como Aplicación web:
const SHEETS_API_URL = "https://script.google.com/macros/s/AKfycbwnIc_6MCpN9sTZoooHmqplUTZJBlUPG56tiQjk-dy6LykFnvECosbogQ253ScM7vyFtg/exec";

const SHEETS_PIN_STORAGE_KEY = "tcu-sheets-pin-session";

const syncState = {
  suppressPush: false,
  wordsTimer: null,
  questionsTimer: null
};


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

function getSavedPin() {
  try {
    return sessionStorage.getItem(SHEETS_PIN_STORAGE_KEY) || "";
  } catch {
    return "";
  }
}

function savePin(pin) {
  try {
    sessionStorage.setItem(SHEETS_PIN_STORAGE_KEY, pin);
  } catch {
    // ignorar si el navegador bloquea sessionStorage
  }
}

function notifySyncIssue(message) {
  if (typeof showAdminToast === "function") {
    showAdminToast(message);
  }
}

async function postToSheets(payload, allowPinPrompt = true) {
  if (!SHEETS_API_URL) {
    return { ok: false, skipped: true };
  }

  const body = { ...payload, pin: getSavedPin() };

  try {
    const response = await fetch(SHEETS_API_URL, {
      method: "POST",
      // text/plain evita el preflight CORS que bloquea Apps Script
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(body)
    });

    const data = await response.json();

    if (!data.ok && data.code === "UNAUTHORIZED" && allowPinPrompt) {
      const entered = prompt("Escribí el PIN para guardar los cambios en Google Sheets:");
      if (entered === null) {
        notifySyncIssue("Cambio guardado solo en este dispositivo (faltó el PIN).");
        return data;
      }
      savePin(entered.trim());
      return postToSheets(payload, false);
    }

    if (!data.ok) {
      console.warn("Google Sheets rechazó el guardado:", data.error);
      notifySyncIssue("No se pudo guardar en Google Sheets (quedó en este dispositivo).");
    }

    return data;
  } catch (error) {
    console.warn("Sin conexión con Google Sheets:", error);
    notifySyncIssue("Sin conexión: guardado solo en este dispositivo.");
    return { ok: false, error };
  }
}

function scheduleWordsSync(bank) {
  if (!SHEETS_API_URL || syncState.suppressPush) {
    return;
  }
  clearTimeout(syncState.wordsTimer);
  syncState.wordsTimer = setTimeout(() => {
    postToSheets({
      action: "sync_words",
      words: serializeWordBank(bank)
    });
  }, 250);
}

function scheduleQuestionsSync(list) {
  if (!SHEETS_API_URL || syncState.suppressPush) {
    return;
  }
  clearTimeout(syncState.questionsTimer);
  syncState.questionsTimer = setTimeout(() => {
    postToSheets({
      action: "sync_questions",
      questions: serializeTriviaBank(list)
    });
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
    } else if (Array.isArray(data.words) && data.words.length === 0) {
      // Hoja recién creada: subimos las palabras iniciales del juego
      postToSheets({ action: "sync_words", words: serializeWordBank(WORD_BANK) }, false);
    }

    if (Array.isArray(data.questions) && data.questions.length > 0) {
      TRIVIA_BANK.splice(0, TRIVIA_BANK.length, ...data.questions);
      triviaBankRepository.save(TRIVIA_BANK);
    } else if (Array.isArray(data.questions) && data.questions.length === 0) {
      // Hoja recién creada: subimos las preguntas iniciales del juego
      postToSheets({ action: "sync_questions", questions: serializeTriviaBank(TRIVIA_BANK) }, false);
    }

    syncState.suppressPush = false;
    refreshAllViewsAfterSync();
  } catch (error) {
    syncState.suppressPush = false;
    console.warn("Usando copia local (sin conexión a Google Sheets):", error);
  }
}

initSheetsSync();
