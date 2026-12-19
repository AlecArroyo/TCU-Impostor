/**
 * ==========================================================
 * TCU-782 GAMES · BACKEND EN GOOGLE APPS SCRIPT (CON ROLES)
 * ==========================================================
 * Pestañas que usa/crea automáticamente en el Google Sheet:
 * - Palabras:  Categoria | Palabra | Imagen | Credito
 * - Preguntas: ID | Categoria | Pregunta | Respuesta correcta |
 *              Incorrecta 1 | Incorrecta 2 | Incorrecta 3 | Dato cultural
 * - Config:    Clave | Valor
 *              - PERMITIR_AGREGAR ("SI" o "NO")
 *              - PIN_COLABORADOR  (código temporal para invitados)
 *
 * Seguridad de la clave de la profesora (PIN_ADMIN):
 * - Se guarda HASHEADA (SHA-256 + salt) en Script Properties,
 *   nunca en texto plano dentro de una celda del Google Sheet.
 * - Si ya tenías un PIN_ADMIN en la hoja "Config", se migra
 *   automáticamente a Script Properties la primera vez que corre.
 *
 * Cómo actualizar tu implementación en Apps Script:
 * 1. Abrí Extensiones → Apps Script en tu Google Sheet.
 * 2. Reemplazá TODO el código con este archivo y guardá (Ctrl + S).
 * 3. Arriba a la derecha: Implementar → Gestionar implementaciones.
 * 4. Tocá el lápiz (Editar) → Versión: "Nueva versión" → Implementar.
 *    (Así mantenés EXACTAMENTE la misma URL /exec sin cambiar sync.js).
 */

// Valores iniciales que se escriben en la pestaña "Config" si no existe todavía.
// Después podés cambiarlos directo en el Google Sheet (o desde Modo Profe en la app).
const DEFAULT_ADMIN_PIN = "7820";
const DEFAULT_ALLOW_CONTRIBUTORS = "NO";
const DEFAULT_CONTRIBUTOR_PIN = "MANGLE";

const WORDS_SHEET_NAME = "Palabras";
const QUESTIONS_SHEET_NAME = "Preguntas";
const CONFIG_SHEET_NAME = "Config";

const WORDS_HEADERS = ["Categoria", "Palabra", "Imagen", "Credito"];
const QUESTIONS_HEADERS = [
  "ID",
  "Categoria",
  "Pregunta",
  "Respuesta correcta",
  "Incorrecta 1",
  "Incorrecta 2",
  "Incorrecta 3",
  "Dato cultural"
];
const CONFIG_HEADERS = ["Clave", "Valor"];

function jsonResponse(payload) {
  return ContentService
    .createTextOutput(JSON.stringify(payload))
    .setMimeType(ContentService.MimeType.JSON);
}

function getOrCreateSheet(ss, name, headers) {
  let sheet = ss.getSheetByName(name);
  if (!sheet) {
    sheet = ss.insertSheet(name);
  }
  if (sheet.getLastRow() === 0) {
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
    sheet.setFrozenRows(1);
    sheet.getRange(1, 1, 1, headers.length).setFontWeight("bold");
  }
  return sheet;
}

/* ---------- configuración y roles ---------- */

function isTruthyFlag(value) {
  const clean = String(value || "").trim().toUpperCase();
  return clean === "SI" || clean === "SÍ" || clean === "YES" || clean === "TRUE" || clean === "ON" || clean === "1";
}

const PROP_ADMIN_SALT = "ADMIN_PIN_SALT";
const PROP_ADMIN_HASH = "ADMIN_PIN_HASH";

function bytesToHex(bytes) {
  return bytes
    .map(b => ("0" + (b & 0xff).toString(16)).slice(-2))
    .join("");
}

function hashPinWithSalt(pin, salt) {
  const digest = Utilities.computeDigest(
    Utilities.DigestAlgorithm.SHA_256,
    `${salt}:${pin}`,
    Utilities.Charset.UTF_8
  );
  return bytesToHex(digest);
}

function safeEqual(a, b) {
  const sa = String(a || "");
  const sb = String(b || "");
  if (sa.length !== sb.length) {
    return false;
  }
  let diff = 0;
  for (let i = 0; i < sa.length; i++) {
    diff |= sa.charCodeAt(i) ^ sb.charCodeAt(i);
  }
  return diff === 0;
}

function setAdminPinSecret(newPin) {
  const salt = Utilities.getUuid();
  const hash = hashPinWithSalt(String(newPin), salt);
  PropertiesService.getScriptProperties().setProperties({
    [PROP_ADMIN_SALT]: salt,
    [PROP_ADMIN_HASH]: hash
  });
}

function ensureAdminPinStored(legacyPinFromSheet) {
  const props = PropertiesService.getScriptProperties();
  let salt = props.getProperty(PROP_ADMIN_SALT);
  let hash = props.getProperty(PROP_ADMIN_HASH);

  if (!salt || !hash) {
    const initialPin = String(legacyPinFromSheet || DEFAULT_ADMIN_PIN).trim();
    salt = Utilities.getUuid();
    hash = hashPinWithSalt(initialPin, salt);
    props.setProperties({
      [PROP_ADMIN_SALT]: salt,
      [PROP_ADMIN_HASH]: hash
    });
  }

  return { salt, hash };
}

function readConfig(ss) {
  const sheet = getOrCreateSheet(ss, CONFIG_SHEET_NAME, CONFIG_HEADERS);
  const lastRow = sheet.getLastRow();
  const map = {};
  let legacyAdminPinRow = -1;

  if (lastRow >= 2) {
    const rows = sheet.getRange(2, 1, lastRow - 1, 2).getValues();
    rows.forEach((row, i) => {
      const key = String(row[0] || "").trim().toUpperCase();
      if (key) {
        map[key] = String(row[1] == null ? "" : row[1]).trim();
        if (key === "PIN_ADMIN") {
          legacyAdminPinRow = i + 2;
        }
      }
    });
  }

  const adminSecret = ensureAdminPinStored(map.PIN_ADMIN);

  // Si existía un PIN_ADMIN en texto plano en el Sheet, lo borramos de la celda tras migrarlo
  if (legacyAdminPinRow !== -1) {
    sheet.deleteRow(legacyAdminPinRow);
  }

  const defaults = [
    ["PERMITIR_AGREGAR", DEFAULT_ALLOW_CONTRIBUTORS],
    ["PIN_COLABORADOR", DEFAULT_CONTRIBUTOR_PIN]
  ];

  let addedAny = false;
  defaults.forEach(([key, defVal]) => {
    if (!(key in map)) {
      sheet.appendRow([key, defVal]);
      map[key] = defVal;
      addedAny = true;
    }
  });

  if (addedAny) {
    sheet.autoResizeColumns(1, 2);
  }

  return {
    adminSalt: adminSecret.salt,
    adminHash: adminSecret.hash,
    allowContributors: isTruthyFlag(map.PERMITIR_AGREGAR),
    contributorPin: map.PIN_COLABORADOR || ""
  };
}

function writeConfigKey(ss, key, value) {
  const sheet = getOrCreateSheet(ss, CONFIG_SHEET_NAME, CONFIG_HEADERS);
  const targetKey = String(key || "").trim().toUpperCase();
  const lastRow = sheet.getLastRow();

  if (lastRow >= 2) {
    const keys = sheet.getRange(2, 1, lastRow - 1, 1).getValues();
    for (let i = 0; i < keys.length; i++) {
      if (String(keys[i][0] || "").trim().toUpperCase() === targetKey) {
        sheet.getRange(i + 2, 2).setValue(String(value));
        return;
      }
    }
  }
  sheet.appendRow([targetKey, String(value)]);
}

function resolveRole(config, rawPin) {
  const pin = String(rawPin || "").trim();
  if (!pin) {
    return "none";
  }
  if (config.adminSalt && config.adminHash) {
    const candidateHash = hashPinWithSalt(pin, config.adminSalt);
    if (safeEqual(candidateHash, config.adminHash)) {
      return "admin";
    }
  }
  if (config.contributorPin && pin.toLowerCase() === config.contributorPin.toLowerCase()) {
    return config.allowContributors ? "contributor" : "disabled";
  }
  return "none";
}

function denyForRole(role) {
  if (role === "disabled") {
    return jsonResponse({
      ok: false,
      code: "DISABLED",
      error: "En este momento solo la profesora puede agregar contenido."
    });
  }
  return jsonResponse({
    ok: false,
    code: "UNAUTHORIZED",
    error: "Código incorrecto."
  });
}

/* ---------- lectura / escritura de contenido ---------- */

function readWords(ss) {
  const sheet = getOrCreateSheet(ss, WORDS_SHEET_NAME, WORDS_HEADERS);
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) {
    return [];
  }
  const rows = sheet.getRange(2, 1, lastRow - 1, WORDS_HEADERS.length).getValues();
  return rows
    .map(row => ({
      category: String(row[0] || "").trim(),
      word: String(row[1] || "").trim(),
      image: String(row[2] || "").trim() || null,
      credit: String(row[3] || "").trim() || null
    }))
    .filter(item => item.category && item.word);
}

function readQuestions(ss) {
  const sheet = getOrCreateSheet(ss, QUESTIONS_SHEET_NAME, QUESTIONS_HEADERS);
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) {
    return [];
  }
  const rows = sheet.getRange(2, 1, lastRow - 1, QUESTIONS_HEADERS.length).getValues();
  return rows
    .map((row, idx) => {
      const id = String(row[0] || "").trim() || `sheet-${idx + 1}`;
      const category = String(row[1] || "").trim();
      const question = String(row[2] || "").trim();
      const correct = String(row[3] || "").trim();
      const wrongs = [row[4], row[5], row[6]]
        .map(v => String(v || "").trim())
        .filter(Boolean);
      const note = String(row[7] || "").trim();
      if (!category || !question || !correct) {
        return null;
      }
      return {
        id,
        category,
        question,
        options: wrongs.length === 3 ? [correct, ...wrongs] : [correct],
        correct: 0,
        note: note || "Pregunta agregada para esta actividad del TC-782."
      };
    })
    .filter(Boolean);
}

function writeRows(sheet, headers, rows) {
  sheet.clearContents();
  const allRows = [headers, ...rows];
  sheet.getRange(1, 1, allRows.length, headers.length).setValues(allRows);
  sheet.setFrozenRows(1);
  sheet.getRange(1, 1, 1, headers.length).setFontWeight("bold");
}

/**
 * GET: público solo para leer y jugar. Nunca expone claves ni configuración.
 */
function doGet() {
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    return jsonResponse({
      ok: true,
      words: readWords(ss),
      questions: readQuestions(ss),
      updatedAt: new Date().toISOString()
    });
  } catch (error) {
    return jsonResponse({
      ok: false,
      error: String(error)
    });
  }
}

/**
 * POST: acciones controladas por rol (enviado como text/plain para evitar CORS preflight).
 * - check_access    (público: valida el código)
 * - add_word        (admin o colaborador cuando PERMITIR_AGREGAR = SI)
 * - add_question    (admin o colaborador cuando PERMITIR_AGREGAR = SI)
 * - sync_words      (solo admin)
 * - sync_questions  (solo admin)
 * - update_config   (solo admin)
 */
function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);

    const body = JSON.parse((e && e.postData && e.postData.contents) || "{}");
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const config = readConfig(ss);
    const role = resolveRole(config, body.pin);

    if (body.action === "check_access") {
      if (role === "admin") {
        return jsonResponse({
          ok: true,
          role: "admin",
          config: {
            allowContributors: config.allowContributors,
            contributorPin: config.contributorPin
          }
        });
      }
      if (role === "contributor") {
        return jsonResponse({
          ok: true,
          role: "contributor"
        });
      }
      return denyForRole(role);
    }

    if (body.action === "add_word") {
      if (role !== "admin" && role !== "contributor") {
        return denyForRole(role);
      }

      const item = body.word || {};
      const category = String(item.category || "").trim();
      const word = String(item.word || "").trim();
      const image = String(item.image || "").trim();
      const credit = String(item.credit || "").trim();

      if (!category || !word) {
        return jsonResponse({ ok: false, error: "Falta la categoría o la palabra." });
      }

      const sheet = getOrCreateSheet(ss, WORDS_SHEET_NAME, WORDS_HEADERS);
      const lastRow = sheet.getLastRow();
      if (lastRow >= 2) {
        const existing = sheet.getRange(2, 1, lastRow - 1, 2).getValues();
        const dup = existing.some(r =>
          String(r[0] || "").trim().toLowerCase() === category.toLowerCase() &&
          String(r[1] || "").trim().toLowerCase() === word.toLowerCase()
        );
        if (dup) {
          return jsonResponse({
            ok: false,
            code: "DUPLICATE",
            error: `La palabra "${word}" ya existe en "${category}".`
          });
        }
      }

      sheet.appendRow([category, word, image, credit]);
      return jsonResponse({ ok: true, saved: 1 });
    }

    if (body.action === "add_question") {
      if (role !== "admin" && role !== "contributor") {
        return denyForRole(role);
      }

      const q = body.question || {};
      const id = String(q.id || "").trim() || `custom-${Date.now()}`;
      const category = String(q.category || "").trim();
      const question = String(q.question || "").trim();
      const correctText = String(q.correctText || "").trim();
      const wrongs = Array.isArray(q.wrongs) ? q.wrongs : [];
      const note = String(q.note || "").trim();

      if (!category || !question || !correctText) {
        return jsonResponse({ ok: false, error: "Faltan datos de la pregunta." });
      }

      const sheet = getOrCreateSheet(ss, QUESTIONS_SHEET_NAME, QUESTIONS_HEADERS);
      sheet.appendRow([
        id,
        category,
        question,
        correctText,
        String(wrongs[0] || "").trim(),
        String(wrongs[1] || "").trim(),
        String(wrongs[2] || "").trim(),
        note
      ]);
      return jsonResponse({ ok: true, saved: 1 });
    }

    /* ---------- acciones exclusivas de la profesora (admin) ---------- */

    if (role !== "admin") {
      if (role === "contributor") {
        return jsonResponse({
          ok: false,
          code: "FORBIDDEN",
          error: "Solo la profesora puede editar, borrar o cambiar permisos."
        });
      }
      return denyForRole(role);
    }

    if (body.action === "change_admin_pin") {
      const nextAdminPin = String(body.newPin || "").trim();

      if (nextAdminPin.length < 4) {
        return jsonResponse({
          ok: false,
          error: "La nueva clave debe tener al menos 4 caracteres."
        });
      }
      if (
        config.contributorPin &&
        nextAdminPin.toLowerCase() === config.contributorPin.toLowerCase()
      ) {
        return jsonResponse({
          ok: false,
          error: "Tu clave de profesora no puede ser igual al código de invitado."
        });
      }

      setAdminPinSecret(nextAdminPin);
      return jsonResponse({ ok: true });
    }

    if (body.action === "update_config") {
      const nextAllow = Boolean(body.allowContributors);
      const nextPin = String(body.contributorPin || "").trim();

      if (nextPin.length < 3) {
        return jsonResponse({
          ok: false,
          error: "El código de invitado debe tener al menos 3 caracteres."
        });
      }
      if (
        config.adminSalt &&
        config.adminHash &&
        safeEqual(hashPinWithSalt(nextPin, config.adminSalt), config.adminHash)
      ) {
        return jsonResponse({
          ok: false,
          error: "El código de invitado no puede ser igual a tu clave de profesora."
        });
      }

      writeConfigKey(ss, "PERMITIR_AGREGAR", nextAllow ? "SI" : "NO");
      writeConfigKey(ss, "PIN_COLABORADOR", nextPin);

      return jsonResponse({
        ok: true,
        config: {
          allowContributors: nextAllow,
          contributorPin: nextPin
        }
      });
    }

    if (body.action === "sync_words" && Array.isArray(body.words)) {
      const sheet = getOrCreateSheet(ss, WORDS_SHEET_NAME, WORDS_HEADERS);
      const rows = body.words
        .map(item => [
          String(item.category || "").trim(),
          String(item.word || "").trim(),
          String(item.image || "").trim(),
          String(item.credit || "").trim()
        ])
        .filter(r => r[0] && r[1]);

      writeRows(sheet, WORDS_HEADERS, rows);
      return jsonResponse({ ok: true, saved: rows.length });
    }

    if (body.action === "sync_questions" && Array.isArray(body.questions)) {
      const sheet = getOrCreateSheet(ss, QUESTIONS_SHEET_NAME, QUESTIONS_HEADERS);
      const rows = body.questions
        .map(q => {
          const wrongs = Array.isArray(q.wrongs) ? q.wrongs : [];
          return [
            String(q.id || "").trim() || `q-${Date.now()}`,
            String(q.category || "").trim(),
            String(q.question || "").trim(),
            String(q.correctText || "").trim(),
            String(wrongs[0] || "").trim(),
            String(wrongs[1] || "").trim(),
            String(wrongs[2] || "").trim(),
            String(q.note || "").trim()
          ];
        })
        .filter(r => r[1] && r[2] && r[3]);

      writeRows(sheet, QUESTIONS_HEADERS, rows);
      return jsonResponse({ ok: true, saved: rows.length });
    }

    return jsonResponse({ ok: false, error: "Acción no reconocida." });
  } catch (error) {
    return jsonResponse({ ok: false, error: String(error) });
  } finally {
    lock.releaseLock();
  }
}
