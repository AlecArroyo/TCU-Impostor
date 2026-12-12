/**
 * ==========================================================
 * TCU-782 GAMES · BACKEND EN GOOGLE APPS SCRIPT
 * ==========================================================
 * Cómo instalarlo:
 * 1. Creá un Google Sheet vacío (o abrí uno existente).
 * 2. Menú: Extensiones → Apps Script.
 * 3. Borrá el código que trae por defecto y pegá todo este archivo.
 * 4. (Opcional) Si querés pedir clave para editar/borrar desde la app,
 *    escribí un PIN en ADMIN_PIN abajo (ej. "7820").
 * 5. Arriba a la derecha: Implementar → Nueva implementación.
 *    - Tipo: Aplicación web
 *    - Ejecutar como: Yo
 *    - Quién tiene acceso: Cualquier persona
 * 6. Autorizá los permisos y copiá la URL de la aplicación web.
 * 7. Pegá esa URL en sync.js (const SHEETS_API_URL = "...").
 */

// Dejalo vacío "" mientras probás; cuando lo compartan, poné un PIN (ej. "7820").
const ADMIN_PIN = "";

const WORDS_SHEET_NAME = "Palabras";
const QUESTIONS_SHEET_NAME = "Preguntas";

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
 * GET: devuelve todas las palabras y preguntas del Google Sheet.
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
 * POST: recibe cambios desde la app (enviados como text/plain para evitar CORS preflight).
 * Acciones:
 * - { action: "sync_words", pin: "...", words: [{ category, word, image, credit }] }
 * - { action: "sync_questions", pin: "...", questions: [{ id, category, question, correctText, wrongs, note }] }
 */
function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);

    const body = JSON.parse((e && e.postData && e.postData.contents) || "{}");

    if (ADMIN_PIN && String(body.pin || "") !== String(ADMIN_PIN)) {
      return jsonResponse({
        ok: false,
        code: "UNAUTHORIZED",
        error: "PIN incorrecto."
      });
    }

    const ss = SpreadsheetApp.getActiveSpreadsheet();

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
