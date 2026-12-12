/* ==========================================================
   TCU IMPOSTOR — lógica del juego
   ========================================================== */


/* ==========================================================
   BANCO DE PALABRAS
   ========================================================== */

const DEFAULT_WORD_BANK = {

  "Pesca y mar": [
    "Atarraya",
    "Panga",
    "Cayuco",
    "Chinchorro",
    "Boya",
    "Marea viva",
    "Marea baja",
    "Anzuelo",
    "Plomada",
    "Carnada",
    "Hielera",
    "Remo",
    "Faro",
    "Muelle",
    "Estero",
    "Arrecife",
    "Pescador artesanal",
    "Salazón"
  ],

  "Manglar y fauna costera": [
    "Piangua",
    "Mangle rojo",
    "Raíz de mangle",
    "Cangrejo violinista",
    "Camarón",
    "Pargo rojo",
    "Corvina",
    "Robalo",
    "Chucheca",
    "Almeja",
    "Pelícano",
    "Garza",
    "Fragata",
    "Tortuga marina",
    "Delfín",
    "Iguana",
    "Mono congo",
    "Concha"
  ],

  "Gastronomía nicoyana": [
    "Ceviche",
    "Rosquillas",
    "Tanela",
    "Chicheme",
    "Arroz de maíz",
    "Gallo pinto",
    "Tortilla palmeada",
    "Cuajada",
    "Tamal",
    "Horno de barro",
    "Fogón de leña",
    "Agua dulce",
    "Café chorreado",
    "Pescado entero",
    "Arroz con camarones",
    "Pipa fría",
    "Tapa de dulce",
    "Plátano maduro"
  ],

  "Tradiciones y patrimonio": [
    "Marimba",
    "Cimarrona",
    "Mascarada",
    "Bomba",
    "Leyenda",
    "Cerámica chorotega",
    "Tinaja de barro",
    "Comal",
    "Turno",
    "Tope",
    "Baile típico",
    "Copla",
    "Jícara",
    "Calabazo",
    "Hamaca",
    "Cuento de camino"
  ],

  "Juegos y vida comunitaria": [
    "Trompo",
    "Bolinchas",
    "Rayuela",
    "Mecate",
    "Escondido",
    "Papalote",
    "Saco de gangoche",
    "Pulpería",
    "Malecón",
    "Salón comunal",
    "Lancha de pasaje",
    "Ferri",
    "Sombrero de palma",
    "Canasto"
  ],

  "Golfo y Península": [
    "Golfo de Nicoya",
    "Isla de Chira",
    "Isla Venado",
    "Isla San Lucas",
    "Isla Caballo",
    "Guaitil",
    "Nicoya",
    "Santa Cruz",
    "Puntarenas",
    "Paquera",
    "Lepanto",
    "Jicaral",
    "Costa de Pájaros",
    "Manzanillo",
    "Salina"
  ]

};


/* ==========================================================
   REPOSITORIO DEL BANCO
   ----------------------------------------------------------
   Actualmente usa localStorage.

   En el futuro, esta capa puede sustituirse por:

   GET    /api/categories
   POST   /api/categories
   POST   /api/categories/:id/words
   DELETE /api/categories/:id/words/:wordId

   El resto del juego no tendría que cambiar.
   ========================================================== */

function normalizeWordEntry(entry) {

  if (typeof entry === "string") {
    return {
      word: entry,
      image: null,
      credit: null
    };
  }

  if (entry && typeof entry === "object" && typeof entry.word === "string") {
    return {
      word: entry.word,
      image: entry.image || null,
      credit: entry.credit || null
    };
  }

  return {
    word: "",
    image: null,
    credit: null
  };
}


const WORD_BANK_STORAGE_KEY = "tcu-impostor-word-bank-v2";

const wordBankRepository = {

  load() {

    try {

      const saved = localStorage.getItem(WORD_BANK_STORAGE_KEY);

      if (!saved) {
        return structuredClone(DEFAULT_WORD_BANK);
      }

      const parsed = JSON.parse(saved);

      if (
        !parsed ||
        typeof parsed !== "object" ||
        Array.isArray(parsed)
      ) {
        return structuredClone(DEFAULT_WORD_BANK);
      }

      return parsed;

    } catch (error) {

      console.error(
        "No se pudo cargar el banco de palabras:",
        error
      );

      return structuredClone(DEFAULT_WORD_BANK);
    }
  },


  save(bank) {

    try {

      localStorage.setItem(
        WORD_BANK_STORAGE_KEY,
        JSON.stringify(bank)
      );

    } catch (error) {

      console.error(
        "No se pudo guardar el banco de palabras:",
        error
      );
    }
  },


  getCategories(bank) {
    return Object.keys(bank);
  },


  getWords(bank, category) {
    return Array.isArray(bank[category])
      ? bank[category]
      : [];
  },


  addCategory(bank, category, words = []) {

    if (bank[category]) {
      return false;
    }

    bank[category] = words;

    this.save(bank);

    return true;
  },


  deleteCategory(bank, category) {

    if (!bank[category]) {
      return false;
    }

    delete bank[category];

    this.save(bank);

    return true;
  },


  addWord(bank, category, word) {

    if (!bank[category]) {
      return false;
    }

    const cleanWord = word.trim();

    if (!cleanWord) {
      return false;
    }

    const exists = bank[category].some(
      existing =>
        normalizeWordEntry(existing).word.toLowerCase() ===
        cleanWord.toLowerCase()
    );

    if (exists) {
      return false;
    }

    bank[category].push(cleanWord);

    this.save(bank);

    return true;
  },


  setWordImage(bank, category, index, imageData) {

    if (!bank[category] || !bank[category][index]) {
      return false;
    }

    const current = normalizeWordEntry(bank[category][index]);

    if (!imageData || !imageData.image) {
      bank[category][index] = current.word;
    } else {
      bank[category][index] = {
        word: current.word,
        image: imageData.image,
        credit: imageData.credit || null
      };
    }

    this.save(bank);

    return true;
  },


  deleteWord(bank, category, index) {

    if (!bank[category]) {
      return false;
    }

    bank[category].splice(index, 1);

    this.save(bank);

    return true;
  }
};


/* Banco actual */

const WORD_BANK = wordBankRepository.load();


/* ==========================================================
   ESTADO DEL JUEGO
   ========================================================== */

const state = {

  players: [],

  category: null,

  numImpostors: 1,

  secretWord: null,

  secretCategory: null,

  secretImage: null,

  secretImageCredit: null,

  showWordImages: true,

  impostorIndices: [],

  revealIndex: 0,

  starter: null,

  votes: {},

  timerSeconds: 90,

  timerDefault: 90,

  timerInterval: null,

  editingCategory: null,

  editingWordIndex: null,

  wordReturnScreen: "banco"
};


/* ==========================================================
   REFERENCIAS AL DOM
   ========================================================== */

const screens = document.querySelectorAll(".screen");

const btnEmpezar =
  document.getElementById("btn-empezar");

const btnComoJugar =
  document.getElementById("btn-como-jugar");


/* Setup */

const playerForm =
  document.getElementById("player-form");

const playerNameInput =
  document.getElementById("player-name-input");

const playerListEl =
  document.getElementById("player-list");

const playerCountEl =
  document.getElementById("player-count");

const playerHintEl =
  document.getElementById("player-hint");

const categoryGridEl =
  document.getElementById("category-grid");

const impostorStepperEl =
  document.getElementById("impostor-stepper");

const impostorValueEl =
  document.getElementById("impostor-value");

const toggleWordImages =
  document.getElementById("toggle-word-images");

const btnRepartir =
  document.getElementById("btn-repartir");


/* Banco */

const categoryManagerListEl =
  document.getElementById("category-manager-list");

const categoryTotalLabel =
  document.getElementById("category-total-label");

const btnNuevaCategoria =
  document.getElementById("btn-nueva-categoria");


/* Detalle categoría */

const btnVolverBanco =
  document.getElementById("btn-volver-banco");

const categoryDetailTitle =
  document.getElementById("category-detail-title");

const categoryDetailCount =
  document.getElementById("category-detail-count");

const wordForm =
  document.getElementById("word-form");

const wordInput =
  document.getElementById("word-input");

const wordListEl =
  document.getElementById("word-list");

const btnEliminarCategoria =
  document.getElementById("btn-eliminar-categoria");


/* Nueva categoría */

const btnVolverBancoForm =
  document.getElementById("btn-volver-banco-form");

const categoryForm =
  document.getElementById("category-form");

const categoryNameInput =
  document.getElementById("category-name-input");

const categoryWordsInput =
  document.getElementById("category-words-input");


/* Juego */

const handoffNameEl =
  document.getElementById("handoff-name");

const handoffProgressEl =
  document.getElementById("handoff-progress");

const btnSoyYo =
  document.getElementById("btn-soy-yo");

const carnetEl =
  document.getElementById("carnet");

const carnetBackEl =
  document.getElementById("carnet-back");

const btnListoSiguiente =
  document.getElementById("btn-listo-siguiente");

const starterNameEl =
  document.getElementById("starter-name");

const timerDisplayEl =
  document.getElementById("timer-display");

const timerStartBtn =
  document.getElementById("timer-start");

const timerResetBtn =
  document.getElementById("timer-reset");

const btnAVotar =
  document.getElementById("btn-a-votar");

const voteListEl =
  document.getElementById("vote-list");

const btnCerrarVotacion =
  document.getElementById("btn-cerrar-votacion");

const resultBannerEl =
  document.getElementById("result-banner");

const resultTitleEl =
  document.getElementById("result-title");

const resultSubtitleEl =
  document.getElementById("result-subtitle");

const resultWordEl =
  document.getElementById("result-word");

const resultImpostorsEl =
  document.getElementById("result-impostors");

const btnOtraRonda =
  document.getElementById("btn-otra-ronda");

const btnNuevaPartida =
  document.getElementById("btn-nueva-partida");


/* Selector de imagen */

const imagePickerDialog =
  document.getElementById("image-picker-dialog");

const imagePickerTitle =
  document.getElementById("image-picker-title");

const btnCloseImageDialog =
  document.getElementById("btn-close-image-dialog");

const imagePickerCurrent =
  document.getElementById("image-picker-current");

const imagePickerPreview =
  document.getElementById("image-picker-preview");

const imagePickerCredit =
  document.getElementById("image-picker-credit");

const btnRemoveWordImage =
  document.getElementById("btn-remove-word-image");

const imageSearchForm =
  document.getElementById("image-search-form");

const imageSearchInput =
  document.getElementById("image-search-input");

const btnImageSearch =
  document.getElementById("btn-image-search");

const imageSearchStatus =
  document.getElementById("image-search-status");

const imageResultsGrid =
  document.getElementById("image-results-grid");


/* ==========================================================
   NAVEGACIÓN
   ========================================================== */

function showScreen(name) {

  screens.forEach(screen => {

    screen.classList.toggle(
      "is-active",
      screen.dataset.screen === name
    );

  });

}


const portadaScreen =
  document.getElementById("portada-screen");

const btnPressStart =
  document.getElementById("btn-press-start");

const btnOpenImpostor =
  document.getElementById("btn-open-impostor");

function unlockPortada(event) {

  if (portadaScreen.classList.contains("is-unlocked")) {
    return;
  }

  if (event) {
    event.stopPropagation();
  }

  portadaScreen.classList.add("is-unlocked");
}

btnPressStart.addEventListener(
  "click",
  unlockPortada
);

portadaScreen.addEventListener(
  "click",
  event => {

    if (!portadaScreen.classList.contains("is-unlocked")) {
      unlockPortada(event);
    }

  }
);

document.addEventListener(
  "keydown",
  event => {

    if (
      portadaScreen.classList.contains("is-active") &&
      !portadaScreen.classList.contains("is-unlocked") &&
      (event.key === "Enter" || event.key === " ")
    ) {
      event.preventDefault();
      unlockPortada();
    }

  }
);

document
  .querySelectorAll('[data-action="volver-portada"]')
  .forEach(btn => {

    btn.addEventListener(
      "click",
      () => showScreen("portada")
    );

  });

document
  .querySelectorAll('[data-action="volver-impostor"]')
  .forEach(btn => {

    btn.addEventListener(
      "click",
      () => showScreen("impostor-home")
    );

  });

btnOpenImpostor.addEventListener(
  "click",
  () => showScreen("impostor-home")
);


btnEmpezar.addEventListener(
  "click",
  () => showScreen("setup")
);

btnComoJugar.addEventListener(
  "click",
  () => showScreen("reglas")
);


/* ==========================================================
   BANCO DE PALABRAS — ADMINISTRACIÓN
   ========================================================== */

function openWordBank() {

  state.wordReturnScreen = "banco";

  renderCategoryManager();

  showScreen("banco");
}


function renderCategoryManager(
  targetListEl = categoryManagerListEl,
  returnScreen = state.wordReturnScreen
) {

  const categories =
    wordBankRepository.getCategories(WORD_BANK);

  targetListEl.innerHTML = "";

  if (targetListEl === categoryManagerListEl) {
    categoryTotalLabel.textContent =
      `${categories.length} categorías`;
  }


  if (categories.length === 0) {

    targetListEl.innerHTML = `
      <div class="empty-words">
        <strong>No hay categorías</strong>
        Creá tu primera categoría para comenzar.
      </div>
    `;

    return;
  }


  categories.forEach(category => {

    const words =
      wordBankRepository.getWords(
        WORD_BANK,
        category
      );

    const card =
      document.createElement("button");

    card.type = "button";
    card.className = "category-manager-card";

    card.innerHTML = `
      <div class="category-manager-info">

        <div class="category-manager-name">
          ${escapeHTML(category)}
        </div>

        <div class="category-manager-count">
          ${words.length}
          ${words.length === 1 ? "palabra" : "palabras"}
        </div>

      </div>

      <span
        class="category-manager-arrow"
        aria-hidden="true"
      >
        →
      </span>
    `;

    card.addEventListener(
      "click",
      () => {
        state.wordReturnScreen = returnScreen;
        openCategory(category);
      }
    );

    targetListEl.appendChild(card);

  });
}


function openCategory(category) {

  if (!WORD_BANK[category]) {
    return;
  }

  state.editingCategory = category;

  renderCategoryDetail();

  showScreen("categoria");

  setTimeout(
    () => wordInput.focus(),
    250
  );
}


function renderCategoryDetail() {

  const category =
    state.editingCategory;

  if (!category || !WORD_BANK[category]) {
    return;
  }

  const words =
    wordBankRepository.getWords(
      WORD_BANK,
      category
    );

  categoryDetailTitle.textContent =
    category;

  categoryDetailCount.textContent =
    `${words.length} ${
      words.length === 1
        ? "palabra"
        : "palabras"
    }`;

  wordListEl.innerHTML = "";


  if (words.length === 0) {

    wordListEl.innerHTML = `
      <div class="empty-words">

        <strong>Categoría vacía</strong>

        Agregá algunas palabras para que
        pueda utilizarse en una partida.

      </div>
    `;

    return;
  }


  words.forEach((rawEntry, index) => {

    const entry =
      normalizeWordEntry(rawEntry);

    const item =
      document.createElement("div");

    item.className = "word-item";

    const text =
      document.createElement("span");

    text.className =
      "word-item-text";

    text.textContent = entry.word;


    const actions =
      document.createElement("div");

    actions.className =
      "word-item-actions";


    const imgBtn =
      document.createElement("button");

    imgBtn.type = "button";

    imgBtn.className =
      entry.image
        ? "word-item-img-btn has-image"
        : "word-item-img-btn";

    imgBtn.textContent =
      entry.image ? "Foto ✓" : "+ Foto";

    imgBtn.setAttribute(
      "aria-label",
      entry.image
        ? `Cambiar imagen de ${entry.word}`
        : `Agregar imagen a ${entry.word}`
    );

    imgBtn.addEventListener(
      "click",
      () => openImagePicker(index)
    );


    const remove =
      document.createElement("button");

    remove.type = "button";

    remove.className =
      "word-item-remove";

    remove.textContent = "×";

    remove.setAttribute(
      "aria-label",
      `Eliminar ${entry.word}`
    );


    remove.addEventListener(
      "click",
      () => {

        const confirmed =
          confirm(
            `¿Eliminar "${entry.word}" de la categoría "${state.editingCategory}"?`
          );

        if (!confirmed) {
          return;
        }

        wordBankRepository.deleteWord(
          WORD_BANK,
          state.editingCategory,
          index
        );

        renderCategoryDetail();
        renderCategories();

      }
    );


    actions.append(
      imgBtn,
      remove
    );

    item.append(
      text,
      actions
    );

    wordListEl.appendChild(item);

  });

}


/* ---------- selector de imagen (Wikipedia + Wikimedia Commons) ---------- */

function stripHtml(value) {

  if (!value) {
    return "";
  }

  const tmp =
    document.createElement("div");

  tmp.innerHTML = value;

  return (tmp.textContent || "").trim();
}


function openImagePicker(wordIndex) {

  const category =
    state.editingCategory;

  if (!category || !WORD_BANK[category]) {
    return;
  }

  const entry =
    normalizeWordEntry(
      WORD_BANK[category][wordIndex]
    );

  state.editingWordIndex = wordIndex;

  imagePickerTitle.textContent = entry.word;

  updateCurrentImagePreview(entry);

  imageSearchInput.value = entry.word;

  imageResultsGrid.innerHTML = "";

  imagePickerDialog.showModal();

  runImageSearch(entry.word);
}


function updateCurrentImagePreview(entry) {

  if (entry.image) {

    imagePickerCurrent.hidden = false;

    imagePickerPreview.src = entry.image;

    imagePickerCredit.textContent =
      entry.credit || "Imagen guardada desde Wikimedia";

  } else {

    imagePickerCurrent.hidden = true;

    imagePickerPreview.removeAttribute("src");

    imagePickerCredit.textContent = "";

  }
}


async function fetchWikipediaLeadImage(query) {

  const url =
    "https://es.wikipedia.org/w/api.php" +
    `?action=query&titles=${encodeURIComponent(query)}` +
    "&redirects=1&prop=pageimages&piprop=thumbnail&pithumbsize=480" +
    "&format=json&origin=*";

  const response = await fetch(url);

  if (!response.ok) {
    return null;
  }

  const data = await response.json();

  const pages = data?.query?.pages;

  if (!pages) {
    return null;
  }

  const page = Object.values(pages)[0];

  if (!page?.thumbnail?.source) {
    return null;
  }

  return {
    image: page.thumbnail.source,
    credit: `Wikipedia · ${page.title || query}`,
    sourceLabel: "Wikipedia"
  };
}


async function fetchCommonsImages(query) {

  const url =
    "https://commons.wikimedia.org/w/api.php" +
    `?action=query&generator=search&gsrsearch=${encodeURIComponent(query)}` +
    "&gsrnamespace=6&gsrlimit=8&prop=imageinfo" +
    "&iiprop=url|mime|extmetadata&iiurlwidth=480" +
    "&format=json&origin=*";

  const response = await fetch(url);

  if (!response.ok) {
    return [];
  }

  const data = await response.json();

  const pages = data?.query?.pages;

  if (!pages) {
    return [];
  }

  const allowedMimes = new Set([
    "image/jpeg",
    "image/png",
    "image/webp"
  ]);

  return Object.values(pages)
    .sort((a, b) => (a.index ?? 0) - (b.index ?? 0))
    .map(page => {

      const info = page.imageinfo?.[0];

      if (!info || !allowedMimes.has(info.mime)) {
        return null;
      }

      const thumb = info.thumburl || info.url;

      if (!thumb) {
        return null;
      }

      const meta = info.extmetadata || {};

      const artist =
        stripHtml(meta.Artist?.value)
          .slice(0, 48);

      const license =
        stripHtml(meta.LicenseShortName?.value);

      const creditParts = [artist, license].filter(Boolean);

      return {
        image: thumb,
        credit:
          creditParts.length > 0
            ? creditParts.join(" · ")
            : "Wikimedia Commons",
        sourceLabel:
          license || "Wikimedia Commons"
      };
    })
    .filter(Boolean);
}


async function searchWikimediaImages(query) {

  const [wikiResult, commonsResult] =
    await Promise.allSettled([
      fetchWikipediaLeadImage(query),
      fetchCommonsImages(query)
    ]);

  const combined = [];

  const seenUrls = new Set();

  if (
    wikiResult.status === "fulfilled" &&
    wikiResult.value
  ) {
    seenUrls.add(wikiResult.value.image);
    combined.push(wikiResult.value);
  }

  if (
    commonsResult.status === "fulfilled" &&
    Array.isArray(commonsResult.value)
  ) {
    commonsResult.value.forEach(item => {

      if (!seenUrls.has(item.image)) {
        seenUrls.add(item.image);
        combined.push(item);
      }

    });
  }

  return combined.slice(0, 6);
}


async function runImageSearch(query) {

  const clean = query.trim();

  if (!clean) {
    imageSearchStatus.textContent =
      "Escribí un término para buscar.";
    imageResultsGrid.innerHTML = "";
    return;
  }

  btnImageSearch.disabled = true;

  imageSearchStatus.textContent =
    "Buscando imágenes en Wikipedia y Wikimedia Commons...";

  imageResultsGrid.innerHTML = "";

  try {

    const results =
      await searchWikimediaImages(clean);

    if (results.length === 0) {
      imageSearchStatus.textContent =
        "No encontramos fotos con ese término. Probá con otro nombre o sinónimo.";
      return;
    }

    imageSearchStatus.textContent =
      "Tocá una imagen para asignarla a la palabra:";

    const currentEntry =
      normalizeWordEntry(
        WORD_BANK[state.editingCategory]?.[state.editingWordIndex]
      );

    results.forEach(result => {

      const card =
        document.createElement("button");

      card.type = "button";

      card.className =
        currentEntry.image === result.image
          ? "image-result-card is-selected"
          : "image-result-card";

      const img =
        document.createElement("img");

      img.src = result.image;
      img.alt = clean;
      img.loading = "lazy";

      const meta =
        document.createElement("span");

      meta.className = "image-result-meta";
      meta.textContent = result.sourceLabel;

      card.append(img, meta);

      card.addEventListener(
        "click",
        () => selectWordImage(result)
      );

      imageResultsGrid.appendChild(card);

    });

  } catch (error) {

    console.error(
      "Error buscando imágenes:",
      error
    );

    imageSearchStatus.textContent =
      "No se pudo conectar con Wikimedia. Revisá tu conexión e intentá de nuevo.";

  } finally {

    btnImageSearch.disabled = false;

  }
}


function selectWordImage(imageData) {

  if (
    !state.editingCategory ||
    state.editingWordIndex === null
  ) {
    return;
  }

  wordBankRepository.setWordImage(
    WORD_BANK,
    state.editingCategory,
    state.editingWordIndex,
    imageData
  );

  renderCategoryDetail();

  imagePickerDialog.close();
}


imageSearchForm.addEventListener(
  "submit",
  event => {

    event.preventDefault();

    runImageSearch(imageSearchInput.value);

  }
);


btnRemoveWordImage.addEventListener(
  "click",
  () => {

    if (
      !state.editingCategory ||
      state.editingWordIndex === null
    ) {
      return;
    }

    wordBankRepository.setWordImage(
      WORD_BANK,
      state.editingCategory,
      state.editingWordIndex,
      null
    );

    const updated =
      normalizeWordEntry(
        WORD_BANK[state.editingCategory][state.editingWordIndex]
      );

    updateCurrentImagePreview(updated);

    renderCategoryDetail();

  }
);


btnCloseImageDialog.addEventListener(
  "click",
  () => imagePickerDialog.close()
);


imagePickerDialog.addEventListener(
  "click",
  event => {

    if (event.target === imagePickerDialog) {
      imagePickerDialog.close();
    }

  }
);


/* ---------- agregar palabra ---------- */

wordForm.addEventListener(
  "submit",
  event => {

    event.preventDefault();

    const word =
      wordInput.value.trim();

    if (!word) {
      return;
    }

    const added =
      wordBankRepository.addWord(
        WORD_BANK,
        state.editingCategory,
        word
      );


    if (!added) {

      alert(
        "La palabra ya existe en esta categoría."
      );

      return;
    }


    wordInput.value = "";

    renderCategoryDetail();

    renderCategories();

    wordInput.focus();

  }
);


/* ---------- volver ---------- */

function returnToWordBankOrigin() {
  renderCategoryManager(categoryManagerListEl, "banco");
  showScreen("banco");
}


btnVolverBanco.addEventListener(
  "click",
  returnToWordBankOrigin
);


/* ---------- nueva categoría ---------- */

function openNewCategoryForm(returnScreen) {

  state.wordReturnScreen = returnScreen;

  categoryForm.reset();

  showScreen("nueva-categoria");

  setTimeout(
    () => categoryNameInput.focus(),
    250
  );
}

btnNuevaCategoria.addEventListener(
  "click",
  () => openNewCategoryForm("banco")
);


btnVolverBancoForm.addEventListener(
  "click",
  returnToWordBankOrigin
);


/* ---------- crear categoría ---------- */

categoryForm.addEventListener(
  "submit",
  event => {

    event.preventDefault();

    const name =
      categoryNameInput.value.trim();


    if (!name) {
      return;
    }


    const exists =
      Object.keys(WORD_BANK)
        .some(
          category =>
            category.toLowerCase() ===
            name.toLowerCase()
        );


    if (exists) {

      alert(
        "Ya existe una categoría con ese nombre."
      );

      return;
    }


    const rawWords =
      categoryWordsInput.value
        .split("\n")
        .map(word => word.trim())
        .filter(Boolean);


    const uniqueWords = [];

    rawWords.forEach(word => {

      const alreadyExists =
        uniqueWords.some(
          existing =>
            existing.toLowerCase() ===
            word.toLowerCase()
        );

      if (!alreadyExists) {
        uniqueWords.push(word);
      }

    });


    wordBankRepository.addCategory(
      WORD_BANK,
      name,
      uniqueWords
    );


    state.editingCategory = name;

    renderCategoryDetail();

    renderCategories();

    showScreen("categoria");

  }
);


/* ---------- eliminar categoría ---------- */

btnEliminarCategoria.addEventListener(
  "click",
  () => {

    const category =
      state.editingCategory;


    if (!category) {
      return;
    }


    const confirmed =
      confirm(
        `¿Eliminar la categoría "${category}" y todas sus palabras?`
      );


    if (!confirmed) {
      return;
    }


    wordBankRepository.deleteCategory(
      WORD_BANK,
      category
    );


    if (state.category === category) {
      state.category = null;
    }


    state.editingCategory = null;

    renderCategories();

    returnToWordBankOrigin();

  }
);


/* ==========================================================
   UTILIDADES
   ========================================================== */

function escapeHTML(value) {

  const div =
    document.createElement("div");

  div.textContent = value;

  return div.innerHTML;
}


function shuffle(arr) {

  const a = [...arr];

  for (
    let i = a.length - 1;
    i > 0;
    i--
  ) {

    const j =
      Math.floor(
        Math.random() * (i + 1)
      );

    [a[i], a[j]] =
      [a[j], a[i]];

  }

  return a;
}


function formatTime(totalSeconds) {

  const m =
    String(
      Math.floor(totalSeconds / 60)
    ).padStart(2, "0");

  const s =
    String(totalSeconds % 60)
      .padStart(2, "0");

  return `${m}:${s}`;
}


function maxImpostorsForPlayers(count) {

  return count >= 6 ? 2 : 1;
}


/* ==========================================================
   JUGADORES
   ========================================================== */

playerForm.addEventListener(
  "submit",
  event => {

    event.preventDefault();

    addPlayer(
      playerNameInput.value
    );

    playerNameInput.value = "";

    playerNameInput.focus();

  }
);


function addPlayer(rawName) {

  const name =
    rawName.trim();

  if (!name) {
    return;
  }

  if (state.players.length >= 14) {
    return;
  }

  const exists =
    state.players.some(
      player =>
        player.toLowerCase() ===
        name.toLowerCase()
    );


  if (exists) {
    return;
  }

  state.players.push(name);

  renderPlayers();
}


function removePlayer(index) {

  state.players.splice(index, 1);

  renderPlayers();
}


function renderPlayers() {

  playerListEl.innerHTML = "";


  state.players.forEach(
    (name, index) => {

      const li =
        document.createElement("li");

      li.className = "chip";


      const span =
        document.createElement("span");

      span.textContent = name;


      const removeBtn =
        document.createElement("button");

      removeBtn.type = "button";

      removeBtn.className =
        "chip-remove";

      removeBtn.setAttribute(
        "aria-label",
        `Quitar a ${name}`
      );

      removeBtn.textContent = "×";


      removeBtn.addEventListener(
        "click",
        () => removePlayer(index)
      );


      li.append(
        span,
        removeBtn
      );

      playerListEl.appendChild(li);

    }
  );


  playerCountEl.textContent =
    String(state.players.length);

  updateImpostorStepper();

  validateSetup();
}


/* ==========================================================
   CATEGORÍAS DEL JUEGO
   ========================================================== */

function renderCategories() {

  const keys = [
    ...Object.keys(WORD_BANK),
    "Mixta"
  ];


  categoryGridEl.innerHTML = "";


  keys.forEach(key => {

    const btn =
      document.createElement("button");

    btn.type = "button";

    btn.className =
      "category-chip";

    btn.textContent = key;

    btn.dataset.category = key;


    btn.addEventListener(
      "click",
      () => selectCategory(key)
    );


    categoryGridEl.appendChild(btn);

  });


  if (state.category) {

    [...categoryGridEl.children]
      .forEach(btn => {

        btn.classList.toggle(
          "is-active",
          btn.dataset.category ===
          state.category
        );

      });

  }

}


function selectCategory(key) {

  state.category = key;


  [...categoryGridEl.children]
    .forEach(btn => {

      btn.classList.toggle(
        "is-active",
        btn.dataset.category === key
      );

    });


  validateSetup();
}


/* ==========================================================
   IMPOSTORES
   ========================================================== */

function updateImpostorStepper() {

  const max =
    maxImpostorsForPlayers(
      state.players.length
    );


  if (state.numImpostors > max) {
    state.numImpostors = max;
  }

  if (state.numImpostors < 1) {
    state.numImpostors = 1;
  }


  impostorValueEl.textContent =
    String(state.numImpostors);
}


impostorStepperEl.addEventListener(
  "click",
  event => {

    const btn =
      event.target.closest(".stepper-btn");

    if (!btn) {
      return;
    }


    const max =
      maxImpostorsForPlayers(
        state.players.length
      );

    const delta =
      Number(btn.dataset.step);


    state.numImpostors =
      Math.min(
        max,
        Math.max(
          1,
          state.numImpostors + delta
        )
      );


    impostorValueEl.textContent =
      String(state.numImpostors);

  }
);


/* ==========================================================
   VALIDACIÓN SETUP
   ========================================================== */

function validateSetup() {

  const enoughPlayers =
    state.players.length >= 3;

  const hasCategory =
    !!state.category;


  btnRepartir.disabled =
    !(enoughPlayers && hasCategory);


  if (!enoughPlayers) {

    playerHintEl.textContent =
      `Agregá al menos 3 personas para empezar (llevás ${state.players.length}).`;

    playerHintEl.classList.remove(
      "is-ready"
    );

  } else if (!hasCategory) {

    playerHintEl.textContent =
      "Elegí una categoría de palabras para continuar.";

    playerHintEl.classList.remove(
      "is-ready"
    );

  } else {

    playerHintEl.textContent =
      "¡Listo para repartir carnets!";

    playerHintEl.classList.add(
      "is-ready"
    );

  }
}


/* ==========================================================
   INICIAR RONDA
   ========================================================== */

toggleWordImages.addEventListener(
  "change",
  () => {
    state.showWordImages =
      toggleWordImages.checked;
  }
);


btnRepartir.addEventListener(
  "click",
  startRound
);


btnOtraRonda.addEventListener(
  "click",
  () => {

    state.votes = {};

    showScreen("setup");

    validateSetup();

  }
);


btnNuevaPartida.addEventListener(
  "click",
  resetAll
);


function startRound() {

  let pool = [];


  /* ---------- categoría mixta ---------- */

  if (state.category === "Mixta") {

    Object.entries(WORD_BANK)
      .forEach(
        ([category, words]) => {

          words.forEach(rawEntry => {

            const entry =
              normalizeWordEntry(rawEntry);

            pool.push({
              word: entry.word,
              image: entry.image,
              credit: entry.credit,
              category
            });

          });

        }
      );

  } else {

    pool =
      WORD_BANK[state.category]
        .map(rawEntry => {

          const entry =
            normalizeWordEntry(rawEntry);

          return {
            word: entry.word,
            image: entry.image,
            credit: entry.credit,
            category: state.category
          };
        });

  }


  /* Si una categoría no tiene palabras */

  if (pool.length === 0) {

    alert(
      "Esta categoría no tiene palabras. Agregá al menos una antes de jugar."
    );

    return;
  }


  const pick =
    pool[
      Math.floor(
        Math.random() * pool.length
      )
    ];


  state.secretWord =
    pick.word;

  state.secretCategory =
    pick.category;

  state.secretImage =
    pick.image;

  state.secretImageCredit =
    pick.credit;

  state.showWordImages =
    toggleWordImages.checked;


  if (
    state.showWordImages &&
    state.secretImage
  ) {
    const preload = new Image();
    preload.src = state.secretImage;
  }


  /* ---------- impostores ---------- */

  const indices =
    shuffle(
      state.players.map(
        (_, index) => index
      )
    );


  state.impostorIndices =
    indices.slice(
      0,
      state.numImpostors
    );


  /* ---------- starter ---------- */

  state.starter =
    state.players[
      Math.floor(
        Math.random() *
        state.players.length
      )
    ];


  state.votes = {};

  state.revealIndex = 0;


  goToHandoff();
}


/* ==========================================================
   HANDOFF + REVEAL
   ========================================================== */

function goToHandoff() {

  const name =
    state.players[
      state.revealIndex
    ];


  handoffNameEl.textContent =
    name;


  handoffProgressEl.textContent =
    `Carnet ${state.revealIndex + 1} de ${state.players.length}`;


  showScreen("handoff");
}


btnSoyYo.addEventListener(
  "click",
  () => {

    carnetEl.classList.remove(
      "is-flipped"
    );

    btnListoSiguiente.hidden = true;

    renderCarnetBack(
      state.revealIndex
    );

    showScreen("reveal");

  }
);


function renderCarnetBack(playerIndex) {

  const isImpostor =
    state.impostorIndices.includes(
      playerIndex
    );


  carnetBackEl.classList.toggle(
    "is-impostor",
    isImpostor
  );

  carnetBackEl.classList.toggle(
    "is-crew",
    !isImpostor
  );


  if (isImpostor) {

    carnetBackEl.innerHTML = `

      <span class="stamp">
        IMPOSTOR
      </span>

      <p class="carnet-msg">
        No conocés la palabra secreta.
      </p>

      <p class="carnet-hint">
        Escuchá bien las pistas y
        disimulá con algo creíble.
      </p>

      <span class="carnet-category">
        Categoría: ${escapeHTML(state.secretCategory)}
      </span>

    `;

  } else {

    const photoHTML =
      state.showWordImages && state.secretImage
        ? `<img class="carnet-photo" src="${escapeHTML(state.secretImage)}" alt="${escapeHTML(state.secretWord)}" onerror="this.remove()">`
        : "";

    carnetBackEl.innerHTML = `

      ${photoHTML}

      <span class="carnet-label">
        Palabra secreta
      </span>

      <span class="carnet-word">
        ${escapeHTML(state.secretWord)}
      </span>

      <span class="carnet-category">
        Categoría: ${escapeHTML(state.secretCategory)}
      </span>

    `;

  }
}


function flipCarnet() {

  if (
    carnetEl.classList.contains(
      "is-flipped"
    )
  ) {
    return;
  }


  carnetEl.classList.add(
    "is-flipped"
  );


  setTimeout(
    () => {
      btnListoSiguiente.hidden = false;
    },
    350
  );
}


carnetEl.addEventListener(
  "click",
  flipCarnet
);


carnetEl.addEventListener(
  "keydown",
  event => {

    if (
      event.key === "Enter" ||
      event.key === " "
    ) {

      event.preventDefault();

      flipCarnet();

    }

  }
);


btnListoSiguiente.addEventListener(
  "click",
  () => {

    state.revealIndex += 1;


    if (
      state.revealIndex <
      state.players.length
    ) {

      goToHandoff();

    } else {

      goToPistas();

    }

  }
);


/* ==========================================================
   RONDA DE PISTAS
   ========================================================== */

function goToPistas() {

  starterNameEl.textContent =
    state.starter;

  resetTimer();

  showScreen("pistas");

  startTimer();
}


function tickTimer() {

  if (state.timerSeconds <= 0) {
    return;
  }


  state.timerSeconds -= 1;

  timerDisplayEl.textContent =
    formatTime(
      state.timerSeconds
    );


  if (
    state.timerSeconds === 0
  ) {

    clearInterval(
      state.timerInterval
    );

    state.timerInterval = null;

    timerDisplayEl.classList.add(
      "timer-done"
    );

    timerStartBtn.textContent =
      "Iniciar";

  }
}


function startTimer() {

  if (state.timerInterval) {

    clearInterval(
      state.timerInterval
    );

    state.timerInterval = null;

    timerStartBtn.textContent =
      "Reanudar";

    return;
  }


  timerDisplayEl.classList.remove(
    "timer-done"
  );

  timerStartBtn.textContent =
    "Pausar";


  state.timerInterval =
    setInterval(
      tickTimer,
      1000
    );
}


function resetTimer() {

  clearInterval(
    state.timerInterval
  );

  state.timerInterval = null;

  state.timerSeconds =
    state.timerDefault;


  timerDisplayEl.textContent =
    formatTime(
      state.timerSeconds
    );

  timerDisplayEl.classList.remove(
    "timer-done"
  );

  timerStartBtn.textContent =
    "Iniciar";
}


timerStartBtn.addEventListener(
  "click",
  startTimer
);


timerResetBtn.addEventListener(
  "click",
  resetTimer
);


btnAVotar.addEventListener(
  "click",
  () => {

    clearInterval(
      state.timerInterval
    );

    state.timerInterval = null;

    goToVotacion();

  }
);


/* ==========================================================
   VOTACIÓN
   ========================================================== */

function goToVotacion() {

  state.votes = {};


  state.players.forEach(
    name => {
      state.votes[name] = 0;
    }
  );


  renderVoteList();

  showScreen("votacion");
}


function renderVoteList() {

  const totalVotes =
    Object.values(
      state.votes
    )
    .reduce(
      (a, b) => a + b,
      0
    );


  voteListEl.innerHTML = "";


  state.players.forEach(
    name => {

      const count =
        state.votes[name] || 0;


      const pct =
        totalVotes > 0
          ? Math.round(
              (count / totalVotes) * 100
            )
          : 0;


      const li =
        document.createElement("li");

      li.className =
        "vote-row";

      li.style.setProperty(
        "--fill",
        `${pct}%`
      );


      const nameSpan =
        document.createElement("span");

      nameSpan.className =
        "vote-name";

      nameSpan.textContent =
        name;


      const controls =
        document.createElement("div");

      controls.className =
        "vote-controls";


      const minus =
        document.createElement("button");

      minus.type = "button";
      minus.className = "vote-btn";
      minus.textContent = "−";

      minus.setAttribute(
        "aria-label",
        `Quitar voto a ${name}`
      );


      minus.addEventListener(
        "click",
        () => adjustVote(name, -1)
      );


      const countSpan =
        document.createElement("span");

      countSpan.className =
        "vote-count";

      countSpan.textContent =
        String(count);


      const plus =
        document.createElement("button");

      plus.type = "button";
      plus.className = "vote-btn";
      plus.textContent = "+";

      plus.setAttribute(
        "aria-label",
        `Sumar voto a ${name}`
      );


      plus.addEventListener(
        "click",
        () => adjustVote(name, 1)
      );


      controls.append(
        minus,
        countSpan,
        plus
      );

      li.append(
        nameSpan,
        controls
      );

      voteListEl.appendChild(li);

    }
  );
}


function adjustVote(name, delta) {

  state.votes[name] =
    Math.max(
      0,
      (state.votes[name] || 0) +
      delta
    );


  renderVoteList();
}


btnCerrarVotacion.addEventListener(
  "click",
  closeVoting
);


function closeVoting() {

  const entries =
    Object.entries(
      state.votes
    );


  const maxVotes =
    Math.max(
      ...entries.map(
        ([, count]) => count
      )
    );


  const topNames =
    maxVotes > 0
      ? entries
          .filter(
            ([, count]) =>
              count === maxVotes
          )
          .map(
            ([name]) => name
          )
      : [];


  let outcome;

  let title;
  let subtitle;

  let eliminatedIndex = -1;


  if (
    topNames.length !== 1
  ) {

    outcome = "fail";

    title =
      topNames.length === 0
        ? "Nadie fue señalado"
        : "Hubo empate en la votación";

    subtitle =
      "El impostor se escapa con la marea.";

  } else {

    const eliminatedName =
      topNames[0];


    eliminatedIndex =
      state.players.indexOf(
        eliminatedName
      );


    const caught =
      state.impostorIndices.includes(
        eliminatedIndex
      );


    const remaining =
      state.impostorIndices.filter(
        index =>
          index !== eliminatedIndex
      );


    if (
      caught &&
      remaining.length === 0
    ) {

      outcome = "success";

      title =
        "¡Atraparon al impostor!";

      subtitle =
        `La tripulación descubrió a ${eliminatedName} a tiempo.`;

    } else if (
      caught &&
      remaining.length > 0
    ) {

      outcome = "partial";

      title =
        "Atraparon a un impostor";

      subtitle =
        "Pero todavía queda alguien libre en la tripulación.";

    } else {

      outcome = "fail";

      title =
        "Votaron mal";

      subtitle =
        `${eliminatedName} era inocente. El impostor se escapó.`;

    }

  }


  resultBannerEl.classList.remove(
    "is-success",
    "is-partial",
    "is-fail"
  );


  resultBannerEl.classList.add(
    `is-${outcome}`
  );


  resultTitleEl.textContent =
    title;

  resultSubtitleEl.textContent =
    subtitle;


  resultWordEl.textContent =
    `${state.secretWord} (${state.secretCategory})`;


  const impostorNames =
    state.impostorIndices.map(
      index =>
        state.players[index]
    );


  resultImpostorsEl.textContent =
    impostorNames.length > 1
      ? `Impostores: ${impostorNames.join(", ")}`
      : `Impostor: ${impostorNames[0]}`;


  showScreen("resultado");
}


/* ==========================================================
   REINICIO TOTAL
   ========================================================== */

function resetAll() {

  clearInterval(
    state.timerInterval
  );


  state.players = [];

  state.category = null;

  state.numImpostors = 1;

  state.secretWord = null;

  state.secretCategory = null;

  state.secretImage = null;

  state.secretImageCredit = null;

  state.showWordImages = true;

  toggleWordImages.checked = true;

  state.impostorIndices = [];

  state.revealIndex = 0;

  state.starter = null;

  state.votes = {};

  state.timerSeconds =
    state.timerDefault;

  state.timerInterval = null;

  state.editingCategory = null;

  state.editingWordIndex = null;


  renderPlayers();

  renderCategories();


  impostorValueEl.textContent =
    "1";


  showScreen("impostor-home");
}


/* ==========================================================
   ASISTENTE PASO A PASO (AÑADIR PALABRA A TCU IMPOSTOR)
   ========================================================== */

const wizardBackToGame =
  document.getElementById("wizard-back-to-game");
const wizardWordForm =
  document.getElementById("wizard-word-form");
const wizardWordInput =
  document.getElementById("wizard-word-input");
const wizardWordError =
  document.getElementById("wizard-word-error");

const wizardBackToWord =
  document.getElementById("wizard-back-to-word");
const wizardWordBadge =
  document.getElementById("wizard-word-badge");
const wizardImgSearchForm =
  document.getElementById("wizard-img-search-form");
const wizardImgSearchInput =
  document.getElementById("wizard-img-search-input");
const wizardImgSearchBtn =
  document.getElementById("wizard-img-search-btn");
const wizardImgStatus =
  document.getElementById("wizard-img-status");
const wizardImgGrid =
  document.getElementById("wizard-img-grid");
const wizardImgUse =
  document.getElementById("wizard-img-use");
const wizardImgSkip =
  document.getElementById("wizard-img-skip");

const wizardBackToImage =
  document.getElementById("wizard-back-to-image");
const wizardSummaryPreview =
  document.getElementById("wizard-summary-preview");
const wizardCatGrid =
  document.getElementById("wizard-cat-grid");
const wizardNewCatBox =
  document.getElementById("wizard-new-cat-box");
const wizardNewCatInput =
  document.getElementById("wizard-new-cat-input");
const wizardCatError =
  document.getElementById("wizard-cat-error");
const wizardSaveWord =
  document.getElementById("wizard-save-word");

const wizardDoneSummary =
  document.getElementById("wizard-done-summary");
const wizardAddAnother =
  document.getElementById("wizard-add-another");
const wizardBackToGames =
  document.getElementById("wizard-back-to-games");

const wizardState = {
  word: "",
  imageData: null,
  category: null,
  creatingNewCat: false,
  lastSearchedQuery: "",
  searchToken: 0
};


function setWizardError(el, message) {
  if (!el) {
    return;
  }
  if (!message) {
    el.textContent = "";
    el.hidden = true;
    return;
  }
  el.textContent = message;
  el.hidden = false;
}


function resetWizardState() {
  wizardState.word = "";
  wizardState.imageData = null;
  wizardState.category = null;
  wizardState.creatingNewCat = false;
  wizardState.lastSearchedQuery = "";
  wizardState.searchToken++;

  wizardWordInput.value = "";
  wizardImgSearchInput.value = "";
  wizardImgGrid.innerHTML = "";
  wizardImgStatus.textContent = "";
  wizardNewCatInput.value = "";
  wizardNewCatBox.hidden = true;
  setWizardError(wizardWordError, "");
  setWizardError(wizardCatError, "");
}


function openWizardStepWord(shouldReset = false) {
  if (shouldReset) {
    resetWizardState();
  }
  setWizardError(wizardWordError, "");
  showScreen("add-imp-word");
  setTimeout(() => wizardWordInput.focus(), 180);
}


function updateWizardImageButtons() {
  const hasImage = Boolean(wizardState.imageData?.image);
  wizardImgUse.hidden = !hasImage;
  wizardImgSkip.className = hasImage
    ? "btn btn-ghost btn-block"
    : "btn btn-primary btn-block";
  wizardImgSkip.textContent = hasImage
    ? "Mejor continuar sin imagen"
    : "Continuar sin imagen →";
}


function createWizardImageCard(result, altText) {
  const card = document.createElement("button");
  card.type = "button";
  const isSelected = wizardState.imageData?.image === result.image;
  card.className = isSelected
    ? "image-result-card is-selected"
    : "image-result-card";

  const img = document.createElement("img");
  img.src = result.image;
  img.alt = altText;
  img.loading = "lazy";

  const meta = document.createElement("span");
  meta.className = "image-result-meta";
  meta.textContent = result.sourceLabel || "Wikimedia";

  card.append(img, meta);

  card.addEventListener("click", () => {
    const alreadySelected =
      wizardState.imageData?.image === result.image;

    wizardState.imageData = alreadySelected
      ? null
      : {
          image: result.image,
          credit: result.credit || null
        };

    const cards = wizardImgGrid.querySelectorAll(".image-result-card");
    cards.forEach(c => c.classList.remove("is-selected"));
    if (!alreadySelected) {
      card.classList.add("is-selected");
    }

    updateWizardImageButtons();
  });

  return card;
}


async function runWizardImageSearch(query) {
  const clean = query.trim();
  const token = ++wizardState.searchToken;

  if (!clean) {
    wizardImgStatus.textContent =
      "Escribí un término para buscar o continuá sin imagen.";
    wizardImgGrid.innerHTML = "";
    return;
  }

  wizardState.lastSearchedQuery = clean;
  wizardImgSearchBtn.disabled = true;
  wizardImgStatus.textContent =
    "Buscando en Wikipedia y Wikimedia Commons...";
  wizardImgGrid.innerHTML = "";

  try {
    const results = await searchWikimediaImages(clean);

    if (token !== wizardState.searchToken) {
      return;
    }

    if (results.length === 0) {
      wizardImgStatus.textContent =
        `No encontramos fotos para "${clean}". Probá con otra palabra o continuá sin imagen.`;
      return;
    }

    wizardImgStatus.textContent =
      "Tocá la foto que mejor corresponda (opcional):";

    results.forEach(result => {
      wizardImgGrid.appendChild(
        createWizardImageCard(result, clean)
      );
    });
  } catch (error) {
    if (token !== wizardState.searchToken) {
      return;
    }
    console.error("Error buscando imagen en asistente:", error);
    wizardImgStatus.textContent =
      "No se pudo conectar con Wikimedia en este momento. Podés continuar sin imagen.";
  } finally {
    if (token === wizardState.searchToken) {
      wizardImgSearchBtn.disabled = false;
    }
  }
}


function openWizardStepImage(word) {
  const cleanWord = word.trim();
  const wordChanged =
    cleanWord.toLowerCase() !== wizardState.word.toLowerCase();

  wizardState.word = cleanWord;
  wizardWordBadge.textContent = `Palabra: ${cleanWord}`;

  if (wordChanged) {
    wizardState.imageData = null;
    wizardState.lastSearchedQuery = "";
    wizardImgGrid.innerHTML = "";
  }

  wizardImgSearchInput.value = cleanWord;
  updateWizardImageButtons();
  showScreen("add-imp-image");

  if (wordChanged || wizardImgGrid.children.length === 0) {
    runWizardImageSearch(cleanWord);
  }
}


function renderWizardSummaryPreview() {
  wizardSummaryPreview.innerHTML = "";

  if (wizardState.imageData?.image) {
    const thumb = document.createElement("img");
    thumb.className = "wizard-summary-thumb";
    thumb.src = wizardState.imageData.image;
    thumb.alt = wizardState.word;
    wizardSummaryPreview.appendChild(thumb);
  }

  const info = document.createElement("div");
  info.className = "wizard-summary-text";

  const wordEl = document.createElement("strong");
  wordEl.textContent = wizardState.word;

  const noteEl = document.createElement("span");
  noteEl.textContent = wizardState.imageData?.image
    ? "Con imagen seleccionada"
    : "Sin imagen (solo texto)";

  info.append(wordEl, noteEl);
  wizardSummaryPreview.appendChild(info);
}


function renderWizardCategories() {
  const categories = wordBankRepository.getCategories(WORD_BANK);
  wizardCatGrid.innerHTML = "";

  categories.forEach(cat => {
    const chip = document.createElement("button");
    chip.type = "button";
    const isActive =
      !wizardState.creatingNewCat && wizardState.category === cat;
    chip.className = isActive
      ? "category-chip is-active"
      : "category-chip";
    chip.textContent = cat;

    chip.addEventListener("click", () => {
      wizardState.creatingNewCat = false;
      wizardState.category = cat;
      wizardNewCatBox.hidden = true;
      setWizardError(wizardCatError, "");
      renderWizardCategories();
    });

    wizardCatGrid.appendChild(chip);
  });

  const newChip = document.createElement("button");
  newChip.type = "button";
  newChip.className = wizardState.creatingNewCat
    ? "category-chip is-active"
    : "category-chip";
  newChip.textContent = "+ Nueva categoría";

  newChip.addEventListener("click", () => {
    wizardState.creatingNewCat = true;
    wizardState.category = null;
    wizardNewCatBox.hidden = false;
    setWizardError(wizardCatError, "");
    renderWizardCategories();
    setTimeout(() => wizardNewCatInput.focus(), 80);
  });

  wizardCatGrid.appendChild(newChip);
}


function openWizardStepCategory() {
  setWizardError(wizardCatError, "");
  renderWizardSummaryPreview();
  renderWizardCategories();
  wizardNewCatBox.hidden = !wizardState.creatingNewCat;
  showScreen("add-imp-category");
}


function saveWizardWord() {
  setWizardError(wizardCatError, "");

  if (!wizardState.word) {
    openWizardStepWord(false);
    return;
  }

  let targetCategory = wizardState.category;

  if (wizardState.creatingNewCat) {
    const newCatName = wizardNewCatInput.value.trim();

    if (!newCatName) {
      setWizardError(
        wizardCatError,
        "Escribí el nombre de la nueva categoría."
      );
      wizardNewCatInput.focus();
      return;
    }

    const existingMatch = wordBankRepository
      .getCategories(WORD_BANK)
      .find(c => c.toLowerCase() === newCatName.toLowerCase());

    if (existingMatch) {
      setWizardError(
        wizardCatError,
        `Ya existe la categoría "${existingMatch}". Tocála arriba para usarla.`
      );
      return;
    }

    wordBankRepository.addCategory(WORD_BANK, newCatName, []);
    targetCategory = newCatName;
  } else if (!targetCategory || !WORD_BANK[targetCategory]) {
    setWizardError(
      wizardCatError,
      "Elegí una categoría o creá una nueva."
    );
    return;
  }

  const added = wordBankRepository.addWord(
    WORD_BANK,
    targetCategory,
    wizardState.word
  );

  if (!added) {
    setWizardError(
      wizardCatError,
      `La palabra "${wizardState.word}" ya existe en "${targetCategory}". Elegí otra categoría o regresá para cambiarla.`
    );
    return;
  }

  const hasImage = Boolean(wizardState.imageData?.image);
  if (hasImage) {
    const newIdx = WORD_BANK[targetCategory].length - 1;
    wordBankRepository.setWordImage(
      WORD_BANK,
      targetCategory,
      newIdx,
      wizardState.imageData
    );
  }

  renderCategories();
  renderCategoryManager(categoryManagerListEl, "banco");

  wizardDoneSummary.textContent =
    `Se guardó "${wizardState.word}" en la categoría "${targetCategory}" ` +
    `${hasImage ? "con imagen" : "sin imagen"}.`;

  showScreen("add-imp-done");
}


function returnFromImpostorWizard() {
  if (typeof openAdminCategories === "function") {
    openAdminCategories("impostor");
  } else {
    showScreen("portada");
  }
}

wizardBackToGame.addEventListener("click", returnFromImpostorWizard);

wizardWordInput.addEventListener("input", () => {
  setWizardError(wizardWordError, "");
});

wizardWordForm.addEventListener("submit", event => {
  event.preventDefault();
  const cleanWord = wizardWordInput.value.trim();

  if (!cleanWord) {
    setWizardError(
      wizardWordError,
      "Escribí la palabra que querés agregar."
    );
    wizardWordInput.focus();
    return;
  }

  setWizardError(wizardWordError, "");
  openWizardStepImage(cleanWord);
});

wizardBackToWord.addEventListener("click", () => {
  wizardState.searchToken++;
  showScreen("add-imp-word");
});

wizardImgSearchForm.addEventListener("submit", event => {
  event.preventDefault();
  runWizardImageSearch(wizardImgSearchInput.value);
});

wizardImgUse.addEventListener("click", () => {
  openWizardStepCategory();
});

wizardImgSkip.addEventListener("click", () => {
  wizardState.imageData = null;
  openWizardStepCategory();
});

wizardBackToImage.addEventListener("click", () => {
  updateWizardImageButtons();
  showScreen("add-imp-image");
});

wizardNewCatInput.addEventListener("input", () => {
  setWizardError(wizardCatError, "");
});

wizardNewCatInput.addEventListener("keydown", event => {
  if (event.key === "Enter") {
    event.preventDefault();
    saveWizardWord();
  }
});

wizardSaveWord.addEventListener("click", saveWizardWord);

wizardAddAnother.addEventListener("click", () => {
  openWizardStepWord(true);
});

wizardBackToGames.addEventListener("click", returnFromImpostorWizard);


/* ==========================================================
   INICIALIZACIÓN
   ========================================================== */

renderCategories();

renderPlayers();