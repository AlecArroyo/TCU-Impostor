/* ==========================================================
   TCU IMPOSTOR — lógica del juego
   ========================================================== */


/* ==========================================================
   BANCO DE PALABRAS
   ========================================================== */

const DEFAULT_WORD_BANK = {

  "Costa y comunidad": [
    "Atarraya",
    "Panga",
    "Manglar",
    "Marea",
    "Boya",
    "Malecón",
    "Muelle",
    "Salazón",
    "Cayuco",
    "Arrecife",
    "Faro",
    "Concha",
    "Caracol",
    "Pargo",
    "Camarón",
    "Pescador artesanal",
    "Red de pesca",
    "Isla Venado",
    "Hamaca",
    "Golfo",
    "Chinchorro",
    "Marisco",
    "Corvina",
    "Punta de lanza"
  ],

  "Comida": [
    "Gallo pinto",
    "Ceviche",
    "Tamal",
    "Casado",
    "Chifrijo",
    "Empanada",
    "Arroz con pollo",
    "Picadillo",
    "Tortilla",
    "Plátano maduro",
    "Olla de carne",
    "Chicharrón",
    "Pan bon",
    "Café chorreado",
    "Agua dulce"
  ],

  "Animales": [
    "Perezoso",
    "Mono congo",
    "Tucán",
    "Iguana",
    "Delfín",
    "Tortuga marina",
    "Cangrejo",
    "Garza",
    "Jaguar",
    "Mapache",
    "Colibrí",
    "Pelícano",
    "Rana venenosa",
    "Mono cariblanco"
  ],

  "Deportes y juegos": [
    "Fútbol",
    "Natación",
    "Surf",
    "Ciclismo",
    "Voleibol de playa",
    "Ajedrez",
    "Baloncesto",
    "Atletismo",
    "Pesca deportiva",
    "Trompo",
    "Rayuela",
    "Escondite",
    "Naipes"
  ],

  "Objetos cotidianos": [
    "Celular",
    "Paraguas",
    "Bicicleta",
    "Mochila",
    "Lámpara",
    "Reloj",
    "Sombrilla",
    "Termo",
    "Machete",
    "Radio",
    "Linterna",
    "Cantimplora"
  ],

  "Lugares": [
    "Playa",
    "Muelle",
    "Feria del agricultor",
    "Plaza de deportes",
    "Escuela",
    "Iglesia del pueblo",
    "Mercado",
    "Puerto",
    "Malecón",
    "Finca",
    "Río",
    "Parque central"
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

const WORD_BANK_STORAGE_KEY = "tcu-impostor-word-bank-v1";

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
        existing.toLowerCase() === cleanWord.toLowerCase()
    );

    if (exists) {
      return false;
    }

    bank[category].push(cleanWord);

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

  impostorIndices: [],

  revealIndex: 0,

  starter: null,

  votes: {},

  timerSeconds: 90,

  timerDefault: 90,

  timerInterval: null,

  editingCategory: null
};


/* ==========================================================
   REFERENCIAS AL DOM
   ========================================================== */

const screens = document.querySelectorAll(".screen");

const btnEmpezar =
  document.getElementById("btn-empezar");

const btnComoJugar =
  document.getElementById("btn-como-jugar");

const btnBancoPalabras =
  document.getElementById("btn-banco-palabras");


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


document
  .querySelectorAll('[data-action="volver-portada"]')
  .forEach(btn => {

    btn.addEventListener(
      "click",
      () => showScreen("portada")
    );

  });


btnEmpezar.addEventListener(
  "click",
  () => showScreen("setup")
);

btnComoJugar.addEventListener(
  "click",
  () => showScreen("reglas")
);

btnBancoPalabras.addEventListener(
  "click",
  openWordBank
);


/* ==========================================================
   BANCO DE PALABRAS — ADMINISTRACIÓN
   ========================================================== */

function openWordBank() {

  renderCategoryManager();

  showScreen("banco");
}


function renderCategoryManager() {

  const categories =
    wordBankRepository.getCategories(WORD_BANK);

  categoryManagerListEl.innerHTML = "";

  categoryTotalLabel.textContent =
    `${categories.length} categorías`;


  if (categories.length === 0) {

    categoryManagerListEl.innerHTML = `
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
      () => openCategory(category)
    );

    categoryManagerListEl.appendChild(card);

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


  words.forEach((word, index) => {

    const item =
      document.createElement("div");

    item.className = "word-item";

    const text =
      document.createElement("span");

    text.className =
      "word-item-text";

    text.textContent = word;


    const remove =
      document.createElement("button");

    remove.type = "button";

    remove.className =
      "word-item-remove";

    remove.textContent = "×";

    remove.setAttribute(
      "aria-label",
      `Eliminar ${word}`
    );


    remove.addEventListener(
      "click",
      () => {

        const confirmed =
          confirm(
            `¿Eliminar "${word}" de la categoría "${state.editingCategory}"?`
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


    item.append(
      text,
      remove
    );

    wordListEl.appendChild(item);

  });

}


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

btnVolverBanco.addEventListener(
  "click",
  () => {

    renderCategoryManager();

    showScreen("banco");

  }
);


/* ---------- nueva categoría ---------- */

btnNuevaCategoria.addEventListener(
  "click",
  () => {

    categoryForm.reset();

    showScreen("nueva-categoria");

    setTimeout(
      () => categoryNameInput.focus(),
      250
    );

  }
);


btnVolverBancoForm.addEventListener(
  "click",
  () => {

    renderCategoryManager();

    showScreen("banco");

  }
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

    renderCategoryManager();

    showScreen("banco");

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

          words.forEach(word => {

            pool.push({
              word,
              category
            });

          });

        }
      );

  } else {

    pool =
      WORD_BANK[state.category]
        .map(
          word => ({
            word,
            category:state.category
          })
        );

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

    carnetBackEl.innerHTML = `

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

  state.impostorIndices = [];

  state.revealIndex = 0;

  state.starter = null;

  state.votes = {};

  state.timerSeconds =
    state.timerDefault;

  state.timerInterval = null;

  state.editingCategory = null;


  renderPlayers();

  renderCategories();


  impostorValueEl.textContent =
    "1";


  showScreen("portada");
}


/* ==========================================================
   INICIALIZACIÓN
   ========================================================== */

renderCategories();

renderPlayers();