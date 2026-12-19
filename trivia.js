/* ==========================================================
   TCU-782 GAMES — Saberes del Golfo
   Juego de preguntas con Modo Host (Guía) y Modo Jugar (4 opciones)
   ========================================================== */

const DEFAULT_TRIVIA_BANK = [
  /* ---------- Manglares y mar ---------- */
  {
    id: "m1",
    category: "Manglares y mar",
    question: "¿Qué es una piangua?",
    options: [
      "Un molusco bivalvo que vive en el lodo entre las raíces del manglar",
      "Un pez pequeño que habita en arrecifes profundos",
      "Un ave marina que anida en los acantilados",
      "Una red artesanal tejida con fibra vegetal"
    ],
    correct: 0,
    note: "La recolección de piangua durante la marea baja es un oficio tradicional clave para muchas familias del Golfo de Nicoya."
  },
  {
    id: "m2",
    category: "Manglares y mar",
    question: "¿Para qué sirven principalmente las raíces aéreas ('zancos') del mangle rojo?",
    options: [
      "Sostener el árbol en el fango y proteger la costa del oleaje y la erosión",
      "Atraer peces voladores hacia la superficie",
      "Almacenar agua de lluvia en las hojas",
      "Enfriar la arena durante la marea alta"
    ],
    correct: 0,
    note: "Las raíces en forma de zanco frenan la fuerza de las olas y estabilizan los sedimentos costeros."
  },
  {
    id: "m3",
    category: "Manglares y mar",
    question: "¿Cómo se llama la red circular con plomos que se lanza abierta a mano sobre el agua?",
    options: [
      "Atarraya",
      "Palangre",
      "Nasa",
      "Ancla"
    ],
    correct: 0,
    note: "Lanzar la atarraya requiere técnica y cálculo del viento y la corriente para atrapar peces o camarones cerca de la orilla."
  },
  {
    id: "m4",
    category: "Manglares y mar",
    question: "¿Por qué se dice que los manglares funcionan como una 'guardería' marina?",
    options: [
      "Porque sus raíces dan refugio y alimento a peces, camarones y moluscos juveniles",
      "Porque allí duermen las ballenas durante el verano",
      "Porque impiden la entrada de agua salada al océano",
      "Porque producen arena blanca todo el año"
    ],
    correct: 0,
    note: "Sin manglares saludables, muchas especies de pesca artesanal pierden el lugar donde crecen sus crías."
  },
  {
    id: "m5",
    category: "Manglares y mar",
    question: "¿Qué nombre reciben las mareas más altas y más bajas del mes, asociadas a luna llena y luna nueva?",
    options: [
      "Mareas vivas",
      "Mareas calmas",
      "Corrientes térmicas",
      "Oleaje de fondo"
    ],
    correct: 0,
    note: "Las comunidades pesqueras planifican faenas, piangüeo y navegación observando el ciclo lunar y las mareas."
  },

  /* ---------- Patrimonio y tradiciones ---------- */
  {
    id: "p1",
    category: "Patrimonio y tradiciones",
    question: "¿Por qué la pesca artesanal y la cocina tradicional forman parte del patrimonio intangible?",
    options: [
      "Porque son saberes vivos, prácticas y oficios transmitidos de generación en generación",
      "Porque solo existen en museos y libros antiguos",
      "Porque están hechos únicamente de piedra y metal",
      "Porque cambian por decreto cada diez años"
    ],
    correct: 0,
    note: "El patrimonio intangible vive en la memoria, el lenguaje, la música, las recetas y los oficios de las comunidades."
  },
  {
    id: "p2",
    category: "Patrimonio y tradiciones",
    question: "¿En qué comunidades de la Península de Nicoya destaca la alfarería tradicional de herencia chorotega?",
    options: [
      "Guaitil y San Vicente",
      "Cahuita y Puerto Viejo",
      "Golfito y Puerto Jiménez",
      "Tortuguero y Barra del Colorado"
    ],
    correct: 0,
    note: "En Guaitil (Santa Cruz) y San Vicente (Nicoya) se moldean vasijas y comales con arcillas y tintes naturales."
  },
  {
    id: "p3",
    category: "Patrimonio y tradiciones",
    question: "¿Qué instrumento de percusión con teclas de madera es emblema musical de Guanacaste y la Península de Nicoya?",
    options: [
      "La marimba",
      "El acordeón de botones",
      "La gaita",
      "El arpa llanera"
    ],
    correct: 0,
    note: "Tanto la música como la técnica artesanal para construir marimbas son parte esencial de la identidad regional."
  },
  {
    id: "p4",
    category: "Patrimonio y tradiciones",
    question: "¿Qué es una 'bomba' en las fiestas y bailes tradicionales de la región?",
    options: [
      "Una copla corta y rimada, muchas veces ingeniosa o pícara, que se recita entre bailes",
      "Un tambor grande hecho de cuero de venado",
      "Un tipo de fogata que se enciende en la playa",
      "Un sombrero tejido con palma real"
    ],
    correct: 0,
    note: "Al grito de '¡Bomba!', la música se detiene para dar espacio al ingenio oral de quien recita."
  },
  {
    id: "p5",
    category: "Patrimonio y tradiciones",
    question: "¿Cómo se llama el grupo musical tradicional de vientos y percusión que acompaña mascaradas y turnos?",
    options: [
      "Cimarrona",
      "Estudiantina",
      "Rondalla",
      "Trova"
    ],
    correct: 0,
    note: "Las cimarronas animan pasacalles, fiestas patronales y celebraciones comunitarias con ritmo alegre."
  },

  /* ---------- Gastronomía nicoyana ---------- */
  {
    id: "g1",
    category: "Gastronomía nicoyana",
    question: "¿Qué bebida tradicional nicoyana se elabora a base de maíz con especias como canela y jengibre?",
    options: [
      "Chicheme",
      "Agua de pipa",
      "Tamarindo",
      "Linaza"
    ],
    correct: 0,
    note: "El chicheme es una bebida ancestral de maíz muy presente en festividades y hogares de la península."
  },
  {
    id: "g2",
    category: "Gastronomía nicoyana",
    question: "¿Qué bocadillo horneado de maíz en forma de aro y textura crujiente es típico de Nicoya y Santa Cruz?",
    options: [
      "Rosquillas",
      "Pan bon",
      "Melcochas",
      "Patí"
    ],
    correct: 0,
    note: "Las rosquillas se preparan tradicionalmente en horno de leña con masa de maíz cascado y queso."
  },
  {
    id: "g3",
    category: "Gastronomía nicoyana",
    question: "¿Qué es una 'tanela' en la cocina tradicional guanacasteca?",
    options: [
      "Un pan o bizcocho de maíz mezclado con queso o cuajada y tapa de dulce",
      "Una sopa picante de pescado y yuca",
      "Un refresco frío de marañón",
      "Un tipo de tortilla rellena de frijol molido"
    ],
    correct: 0,
    note: "Se hornea muchas veces sobre hojas de plátano o latas tradicionales acompañando el café."
  },
  {
    id: "g4",
    category: "Gastronomía nicoyana",
    question: "¿Cuál ingrediente cítrico es indispensable para preparar un ceviche costero tradicional?",
    options: [
      "Jugo de limón ácido",
      "Vinagre balsámico",
      "Leche de coco",
      "Salsa inglesa"
    ],
    correct: 0,
    note: "En la costa se prepara con pescado fresco, camarón o piangua, cebolla, culantro, chile dulce y limón."
  },
  {
    id: "g5",
    category: "Gastronomía nicoyana",
    question: "¿Qué bebida caliente tradicional se prepara disolviendo tapa de dulce en agua hirviendo?",
    options: [
      "Agua dulce",
      "Chicha",
      "Resbaladera",
      "Pinol"
    ],
    correct: 0,
    note: "Es una costumbre cotidiana compartida en tardes lluviosas, desayunos y encuentros familiares."
  },

  /* ---------- Golfo y comunidad ---------- */
  {
    id: "c1",
    category: "Golfo y comunidad",
    question: "¿Qué es una 'panga' en las comunidades pesqueras del Golfo de Nicoya?",
    options: [
      "Una lancha pequeña y abierta con motor fuera de borda",
      "Un puente flotante de madera",
      "Una trampa de bambú para cangrejos",
      "Una caseta para secar sal"
    ],
    correct: 0,
    note: "La panga es el medio de trabajo y transporte diario entre islas, esteros y muelles del golfo."
  },
  {
    id: "c2",
    category: "Golfo y comunidad",
    question: "¿Qué embarcación alargada se labraba tradicionalmente de un solo tronco ahuecado?",
    options: [
      "Cayuco",
      "Goleta",
      "Transbordador",
      "Balandro"
    ],
    correct: 0,
    note: "Los cayucos permitían navegar aguas tranquilas de ríos y manglares con remo o canalete."
  },
  {
    id: "c3",
    category: "Golfo y comunidad",
    question: "¿Cuál es la isla habitada más grande dentro del Golfo de Nicoya?",
    options: [
      "Isla de Chira",
      "Isla del Caño",
      "Isla Uvita",
      "Isla del Coco"
    ],
    correct: 0,
    note: "En Isla de Chira la pesca responsable, los manglares y el turismo rural comunitario sostienen la vida local."
  },
  {
    id: "c4",
    category: "Golfo y comunidad",
    question: "¿Qué isla del Golfo de Nicoya guarda la memoria de una antigua prisión y hoy es Parque Nacional?",
    options: [
      "Isla San Lucas",
      "Isla Caballo",
      "Isla Bejuco",
      "Isla Tortuga"
    ],
    correct: 0,
    note: "Sus edificaciones históricas, senderos y bosque seco forman parte de la memoria cultural del golfo."
  },
  {
    id: "c5",
    category: "Golfo y comunidad",
    question: "¿Qué significa la expresión costera 'ir a piangüear'?",
    options: [
      "Salir a recolectar pianguas entre el barro del manglar cuando baja la marea",
      "Ir a reparar redes rotas en el muelle",
      "Navegar mar adentro al amanecer",
      "Secar pescado con sal al sol"
    ],
    correct: 0,
    note: "Es un oficio que combina conocimiento de las mareas, orientación en el manglar y cuidado del recurso."
  }
];

const TRIVIA_STORAGE_KEY = "tcu-saberes-questions-v1";

const triviaBankRepository = {
  load() {
    try {
      const saved = localStorage.getItem(TRIVIA_STORAGE_KEY);
      if (!saved) {
        return structuredClone(DEFAULT_TRIVIA_BANK);
      }
      const parsed = JSON.parse(saved);
      if (!Array.isArray(parsed)) {
        return structuredClone(DEFAULT_TRIVIA_BANK);
      }
      return parsed;
    } catch (error) {
      console.error("No se pudo cargar el banco de preguntas:", error);
      return structuredClone(DEFAULT_TRIVIA_BANK);
    }
  },

  save(list) {
    try {
      localStorage.setItem(TRIVIA_STORAGE_KEY, JSON.stringify(list));
    } catch (error) {
      console.error("No se pudo guardar el banco de preguntas:", error);
    }
  },

  addQuestion(list, questionObj) {
    list.unshift(questionObj);
    this.save(list);
  },

  deleteQuestion(list, id) {
    const idx = list.findIndex(item => item.id === id);
    if (idx === -1) {
      return false;
    }
    list.splice(idx, 1);
    this.save(list);
    return true;
  },

  resetDefaults() {
    const fresh = structuredClone(DEFAULT_TRIVIA_BANK);
    this.save(fresh);
    return fresh;
  }
};

let TRIVIA_BANK = triviaBankRepository.load();

const QUIZ_ROUND_SIZE = 8;
const QUIZ_POINTS = [100, 200, 300, 500, 800, 1000, 1500, 2000];
const OPTION_LETTERS = ["A", "B", "C", "D"];

const triviaState = {
  selectedModeIndex: 0,
  manageTab: "words",
  manageFilter: "Todas",

  /* Host */
  hostCategory: "Todas",
  hostActiveId: TRIVIA_BANK[0]?.id || null,
  hostHideAnswer: true,
  hostAskedIds: new Set(),

  /* Play (Millonario) */
  playCategory: "Todas",
  deck: [],
  backupPool: [],
  currentIndex: 0,
  score: 0,
  correctCount: 0,
  results: [],
  answered: false,
  used5050: false,
  usedSkip: false,
  currentOptions: []
};


/* ==========================================================
   REFERENCIAS AL DOM — SABERES DEL GOLFO
   ========================================================== */

const btnOpenTrivia = document.getElementById("btn-open-trivia");
const btnTriviaEmpezar = document.getElementById("btn-trivia-empezar");
const btnTriviaComoJugar = document.getElementById("btn-trivia-como-jugar");
const btnModePrev = document.getElementById("btn-mode-prev");
const btnModeNext = document.getElementById("btn-mode-next");
const btnModeStart = document.getElementById("btn-mode-start");
const modeViewportEl = document.getElementById("mode-viewport");
const modeTrackEl = document.getElementById("mode-track");
const modeSlides = document.querySelectorAll("[data-mode-slide]");
const modeDots = document.querySelectorAll("[data-mode-dot]");
const triviaPlayCategoriesEl = document.getElementById("trivia-play-categories");

/* Host */
const hostProgressLabel = document.getElementById("host-progress-label");
const hostCategoryFilterEl = document.getElementById("host-category-filter");
const btnCatPrev = document.getElementById("btn-cat-prev");
const btnCatNext = document.getElementById("btn-cat-next");
const hostActiveCardEl = document.getElementById("host-active-card");
const btnHostPrev = document.getElementById("btn-host-prev");
const btnHostRandom = document.getElementById("btn-host-random");
const btnHostToggleAnswer = document.getElementById("btn-host-toggle-answer");
const btnHostReset = document.getElementById("btn-host-reset");
const hostActiveCategory = document.getElementById("host-active-category");
const hostActiveIndex = document.getElementById("host-active-index");
const hostActiveQuestion = document.getElementById("host-active-question");
const hostAnswerBox = document.getElementById("host-answer-box");
const hostActiveAnswer = document.getElementById("host-active-answer");
const hostActiveNote = document.getElementById("host-active-note");
const btnHostMark = document.getElementById("btn-host-mark");
const btnHostNext = document.getElementById("btn-host-next");
const hostQuestionListEl = document.getElementById("host-question-list");

/* Play */
const quizProgressEl = document.getElementById("quiz-progress");
const quizScoreEl = document.getElementById("quiz-score");
const quizLadderEl = document.getElementById("quiz-ladder");
const quizCategoryEl = document.getElementById("quiz-category");
const quizQuestionEl = document.getElementById("quiz-question");
const btnLifeline5050 = document.getElementById("btn-lifeline-5050");
const btnLifelineSkip = document.getElementById("btn-lifeline-skip");
const quizOptionsEl = document.getElementById("quiz-options");
const quizFeedbackEl = document.getElementById("quiz-feedback");
const quizFeedbackTitleEl = document.getElementById("quiz-feedback-title");
const quizFeedbackNoteEl = document.getElementById("quiz-feedback-note");
const btnQuizNext = document.getElementById("btn-quiz-next");

/* Result */
const quizResultBanner = document.getElementById("quiz-result-banner");
const quizResultTitle = document.getElementById("quiz-result-title");
const quizResultSubtitle = document.getElementById("quiz-result-subtitle");
const quizResultCorrect = document.getElementById("quiz-result-correct");
const quizResultPoints = document.getElementById("quiz-result-points");
const btnQuizReplay = document.getElementById("btn-quiz-replay");
const btnQuizToMenu = document.getElementById("btn-quiz-to-menu");


/* ==========================================================
   UTILIDADES
   ========================================================== */

function getTriviaCategories(onlyPlayable = false) {
  const source = onlyPlayable
    ? TRIVIA_BANK.filter(q => Array.isArray(q.options) && q.options.length >= 4)
    : TRIVIA_BANK;
  const unique = [...new Set(source.map(q => q.category))];
  return ["Todas", ...unique];
}

function getFilteredQuestions(category, onlyPlayable = false) {
  const source = onlyPlayable
    ? TRIVIA_BANK.filter(q => Array.isArray(q.options) && q.options.length >= 4)
    : TRIVIA_BANK;

  if (category === "Todas") {
    return source;
  }
  return source.filter(q => q.category === category);
}


/* ==========================================================
   NAVEGACIÓN DE SABERES DEL GOLFO
   ========================================================== */

btnOpenTrivia.addEventListener("click", () => {
  showScreen("trivia-home");
});

btnTriviaEmpezar.addEventListener("click", () => {
  renderTriviaPlayCategories();
  showScreen("trivia-menu");
  renderModeCarousel();
});

btnTriviaComoJugar.addEventListener("click", () => {
  showScreen("trivia-reglas");
});

document
  .querySelectorAll('[data-action="volver-trivia-home"]')
  .forEach(btn => {
    btn.addEventListener("click", () => {
      showScreen("trivia-home");
    });
  });

document
  .querySelectorAll('[data-action="volver-trivia-menu"]')
  .forEach(btn => {
    btn.addEventListener("click", () => {
      renderTriviaPlayCategories();
      showScreen("trivia-menu");
      renderModeCarousel();
    });
  });

function setModeSlide(index) {
  const total = modeSlides.length;
  triviaState.selectedModeIndex = ((index % total) + total) % total;
  renderModeCarousel();
}

function syncModeViewportHeight() {
  const activeSlide = modeSlides[triviaState.selectedModeIndex];
  if (activeSlide && activeSlide.offsetHeight > 0) {
    modeViewportEl.style.height = `${activeSlide.offsetHeight + 14}px`;
  }
}

function renderModeCarousel() {
  const idx = triviaState.selectedModeIndex;

  modeTrackEl.classList.remove("is-dragging");
  modeTrackEl.style.transform = `translate3d(calc(-${idx * 100}% - ${idx * 14}px), 0, 0)`;

  modeSlides.forEach(slide => {
    slide.classList.toggle(
      "is-active",
      Number(slide.dataset.modeSlide) === idx
    );
  });

  modeDots.forEach(dot => {
    dot.classList.toggle(
      "is-active",
      Number(dot.dataset.modeDot) === idx
    );
  });

  btnModeStart.textContent =
    idx === 0 ? "Abrir Modo Host" : "Empezar a jugar";

  syncModeViewportHeight();
}

window.addEventListener("resize", syncModeViewportHeight);

btnModePrev.addEventListener("click", () => {
  setModeSlide(triviaState.selectedModeIndex - 1);
});

btnModeNext.addEventListener("click", () => {
  setModeSlide(triviaState.selectedModeIndex + 1);
});

modeDots.forEach(dot => {
  dot.addEventListener("click", () => {
    setModeSlide(Number(dot.dataset.modeDot));
  });
});

/* Arrastre suave con dedo o mouse en el carrusel */
let dragStartX = null;
let dragDeltaX = 0;

function startModeDrag(clientX) {
  dragStartX = clientX;
  dragDeltaX = 0;
  modeTrackEl.classList.add("is-dragging");
}

function moveModeDrag(clientX) {
  if (dragStartX === null) {
    return;
  }
  dragDeltaX = clientX - dragStartX;
  const idx = triviaState.selectedModeIndex;
  modeTrackEl.style.transform =
    `translate3d(calc(-${idx * 100}% - ${idx * 14}px + ${dragDeltaX}px), 0, 0)`;
}

function endModeDrag() {
  if (dragStartX === null) {
    return;
  }
  const delta = dragDeltaX;
  dragStartX = null;
  dragDeltaX = 0;

  if (Math.abs(delta) > 45) {
    setModeSlide(
      delta < 0
        ? triviaState.selectedModeIndex + 1
        : triviaState.selectedModeIndex - 1
    );
  } else {
    renderModeCarousel();
  }
}

modeViewportEl.addEventListener(
  "touchstart",
  event => startModeDrag(event.changedTouches[0].clientX),
  { passive: true }
);

modeViewportEl.addEventListener(
  "touchmove",
  event => moveModeDrag(event.changedTouches[0].clientX),
  { passive: true }
);

modeViewportEl.addEventListener("touchend", endModeDrag, { passive: true });

modeViewportEl.addEventListener("mousedown", event => {
  if (event.target.closest("button")) {
    return;
  }
  startModeDrag(event.clientX);
});

window.addEventListener("mousemove", event => {
  moveModeDrag(event.clientX);
});

window.addEventListener("mouseup", endModeDrag);

document.addEventListener("keydown", event => {
  const menuScreen = document.querySelector('[data-screen="trivia-menu"]');
  if (!menuScreen || !menuScreen.classList.contains("is-active")) {
    return;
  }

  if (event.key === "ArrowLeft") {
    setModeSlide(triviaState.selectedModeIndex - 1);
  } else if (event.key === "ArrowRight") {
    setModeSlide(triviaState.selectedModeIndex + 1);
  }
});

btnModeStart.addEventListener("click", () => {
  if (triviaState.selectedModeIndex === 0) {
    openTriviaHost();
  } else {
    startTriviaPlay();
  }
});

btnQuizReplay.addEventListener("click", startTriviaPlay);
btnQuizToMenu.addEventListener("click", () => {
  renderTriviaPlayCategories();
  showScreen("trivia-menu");
  renderModeCarousel();
});


function renderTriviaPlayCategories() {
  const categories = getTriviaCategories(true);
  if (!categories.includes(triviaState.playCategory)) {
    triviaState.playCategory = "Todas";
  }
  triviaPlayCategoriesEl.innerHTML = "";

  categories.forEach(cat => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className =
      triviaState.playCategory === cat
        ? "category-chip is-active"
        : "category-chip";
    btn.textContent = cat;

    btn.addEventListener("click", () => {
      triviaState.playCategory = cat;
      renderTriviaPlayCategories();
      syncModeViewportHeight();
    });

    triviaPlayCategoriesEl.appendChild(btn);
  });
}


/* ==========================================================
   MODO HOST (GUÍA EN CAMPO)
   ========================================================== */

function openTriviaHost() {
  triviaState.hostHideAnswer = true;
  renderHostFilters();
  ensureValidHostSelection();
  renderHostView();
  showScreen("trivia-host");
  requestAnimationFrame(updateHostCatArrows);
}

function ensureValidHostSelection() {
  let list = getFilteredQuestions(triviaState.hostCategory);
  if (list.length === 0 && triviaState.hostCategory !== "Todas") {
    triviaState.hostCategory = "Todas";
    list = getFilteredQuestions("Todas");
  }
  if (!list.some(q => q.id === triviaState.hostActiveId) && list.length > 0) {
    triviaState.hostActiveId = list[0].id;
  } else if (list.length === 0) {
    triviaState.hostActiveId = null;
  }
}

function updateHostCatArrows() {
  const maxScroll =
    hostCategoryFilterEl.scrollWidth - hostCategoryFilterEl.clientWidth;
  btnCatPrev.disabled = hostCategoryFilterEl.scrollLeft <= 2;
  btnCatNext.disabled = hostCategoryFilterEl.scrollLeft >= maxScroll - 2;
}

function renderHostFilters() {
  const categories = getTriviaCategories(false);
  const catsKey = categories.join("|");

  if (hostCategoryFilterEl.dataset.catsKey !== catsKey) {
    hostCategoryFilterEl.innerHTML = "";
    hostCategoryFilterEl.dataset.catsKey = catsKey;

    categories.forEach(cat => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "category-chip";
      btn.dataset.cat = cat;
      btn.textContent = cat;

      btn.addEventListener("click", () => {
        triviaState.hostCategory = cat;
        triviaState.hostHideAnswer = true;
        ensureValidHostSelection();
        renderHostFilters();
        renderHostView();
        btn.scrollIntoView({
          behavior: "smooth",
          inline: "center",
          block: "nearest"
        });
      });

      hostCategoryFilterEl.appendChild(btn);
    });
  }

  [...hostCategoryFilterEl.children].forEach(btn => {
    btn.classList.toggle(
      "is-active",
      btn.dataset.cat === triviaState.hostCategory
    );
  });

  updateHostCatArrows();
}

btnCatPrev.addEventListener("click", () => {
  hostCategoryFilterEl.scrollBy({ left: -170, behavior: "smooth" });
});

btnCatNext.addEventListener("click", () => {
  hostCategoryFilterEl.scrollBy({ left: 170, behavior: "smooth" });
});

hostCategoryFilterEl.addEventListener("scroll", updateHostCatArrows, {
  passive: true
});

window.addEventListener("resize", updateHostCatArrows);

function renderHostView() {
  const list = getFilteredQuestions(triviaState.hostCategory);
  const doneInList = list.filter(q => triviaState.hostAskedIds.has(q.id)).length;
  const totalDoneInAll = triviaState.hostAskedIds.size;

  hostProgressLabel.textContent = `${doneInList} / ${list.length} hechas`;
  btnHostReset.hidden = totalDoneInAll === 0;

  const currentIdx = Math.max(
    0,
    list.findIndex(q => q.id === triviaState.hostActiveId)
  );
  const active = list[currentIdx];

  if (active) {
    const isAsked = triviaState.hostAskedIds.has(active.id);
    hostActiveCategory.textContent = active.category;
    hostActiveIndex.textContent = `${currentIdx + 1} / ${list.length}`;
    hostActiveQuestion.textContent = active.question;
    hostActiveAnswer.textContent = active.options[active.correct];
    hostActiveNote.textContent = active.note;

    hostAnswerBox.classList.toggle("is-hidden", triviaState.hostHideAnswer);
    btnHostToggleAnswer.textContent =
      triviaState.hostHideAnswer ? "Mostrar" : "Ocultar";

    btnHostMark.textContent = isAsked ? "✓ Hecha" : "Marcar hecha";
    btnHostMark.classList.toggle("is-done", isAsked);
  } else {
    hostActiveCategory.textContent = "Sin preguntas";
    hostActiveIndex.textContent = "0 / 0";
    hostActiveQuestion.textContent =
      "No hay preguntas cargadas. Agregá nuevas desde 'Añade palabras o preguntas'.";
    hostActiveAnswer.textContent = "—";
    hostActiveNote.textContent = "";
    hostAnswerBox.classList.remove("is-hidden");
  }

  hostQuestionListEl.innerHTML = "";

  list.forEach((q, idx) => {
    const isSelected = q.id === triviaState.hostActiveId;
    const isDone = triviaState.hostAskedIds.has(q.id);

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "host-question-item";

    if (isSelected) {
      btn.classList.add("is-selected");
    }
    if (isDone) {
      btn.classList.add("is-done");
    }

    const titleSpan = document.createElement("span");
    titleSpan.className = "host-q-title";
    titleSpan.textContent = `${idx + 1}. ${q.question}`;

    const statusSpan = document.createElement("span");
    statusSpan.className = "host-q-status";
    statusSpan.textContent = isDone ? "✓ Hecha" : "Elegir";

    btn.append(titleSpan, statusSpan);

    btn.addEventListener("click", () => {
      triviaState.hostActiveId = q.id;
      triviaState.hostHideAnswer = true;
      renderHostView();
      hostActiveCardEl.scrollIntoView({
        behavior: "smooth",
        block: "nearest"
      });
    });

    hostQuestionListEl.appendChild(btn);
  });
}

btnHostToggleAnswer.addEventListener("click", event => {
  event.stopPropagation();
  triviaState.hostHideAnswer = !triviaState.hostHideAnswer;
  renderHostView();
});

hostAnswerBox.addEventListener("click", () => {
  if (triviaState.hostHideAnswer) {
    triviaState.hostHideAnswer = false;
    renderHostView();
  }
});

btnHostMark.addEventListener("click", () => {
  const id = triviaState.hostActiveId;
  if (!id) {
    return;
  }

  if (triviaState.hostAskedIds.has(id)) {
    triviaState.hostAskedIds.delete(id);
  } else {
    triviaState.hostAskedIds.add(id);
  }

  renderHostView();
});

function stepHostQuestion(delta) {
  const list = getFilteredQuestions(triviaState.hostCategory);
  if (list.length === 0) {
    return;
  }

  const idx = list.findIndex(q => q.id === triviaState.hostActiveId);
  const nextIdx = ((idx + delta) % list.length + list.length) % list.length;
  triviaState.hostActiveId = list[nextIdx].id;
  triviaState.hostHideAnswer = true;
  renderHostView();
}

btnHostPrev.addEventListener("click", () => stepHostQuestion(-1));
btnHostNext.addEventListener("click", () => stepHostQuestion(1));

/* Swipe horizontal sobre la tarjeta de Host para pasar de pregunta */
let hostSwipeX = null;

hostActiveCardEl.addEventListener(
  "touchstart",
  event => {
    hostSwipeX = event.changedTouches[0].clientX;
  },
  { passive: true }
);

hostActiveCardEl.addEventListener(
  "touchend",
  event => {
    if (hostSwipeX === null) {
      return;
    }
    const delta = event.changedTouches[0].clientX - hostSwipeX;
    hostSwipeX = null;
    if (Math.abs(delta) > 50) {
      stepHostQuestion(delta < 0 ? 1 : -1);
    }
  },
  { passive: true }
);

btnHostRandom.addEventListener("click", () => {
  const list = getFilteredQuestions(triviaState.hostCategory);
  if (list.length === 0) {
    return;
  }

  const pending = list.filter(
    q => !triviaState.hostAskedIds.has(q.id) && q.id !== triviaState.hostActiveId
  );
  const pool =
    pending.length > 0
      ? pending
      : list.filter(q => q.id !== triviaState.hostActiveId);

  if (pool.length === 0) {
    return;
  }

  const pick = pool[Math.floor(Math.random() * pool.length)];
  triviaState.hostActiveId = pick.id;
  triviaState.hostHideAnswer = true;
  renderHostView();
});

btnHostReset.addEventListener("click", () => {
  triviaState.hostAskedIds.clear();
  renderHostView();
});


/* ==========================================================
   MODO JUGAR (ESTILO ¿QUIÉN QUIERE SER MILLONARIO?)
   ========================================================== */

function startTriviaPlay() {
  const pool = shuffle(getFilteredQuestions(triviaState.playCategory, true));
  if (pool.length === 0) {
    alert(
      "No hay preguntas de 4 opciones en esta categoría todavía. Probá con 'Todas' o agregá una con sus 3 opciones incorrectas."
    );
    return;
  }
  const roundSize = Math.min(QUIZ_ROUND_SIZE, pool.length);

  triviaState.deck = pool.slice(0, roundSize);
  triviaState.backupPool = pool.slice(roundSize);
  triviaState.currentIndex = 0;
  triviaState.score = 0;
  triviaState.correctCount = 0;
  triviaState.results = new Array(roundSize).fill(null);
  triviaState.answered = false;
  triviaState.used5050 = false;
  triviaState.usedSkip = false;

  renderQuizQuestion();
  showScreen("trivia-play");
}

function buildShuffledOptions(question) {
  const mapped = question.options.map((text, idx) => ({
    text,
    isCorrect: idx === question.correct,
    eliminated: false
  }));
  return shuffle(mapped);
}

function renderQuizLadder() {
  quizLadderEl.innerHTML = "";

  triviaState.deck.forEach((_, idx) => {
    const step = document.createElement("span");
    step.className = "quiz-step";

    const result = triviaState.results[idx];
    if (result === true) {
      step.classList.add("is-right");
    } else if (result === false) {
      step.classList.add("is-wrong");
    } else if (idx === triviaState.currentIndex) {
      step.classList.add("is-current");
    }

    quizLadderEl.appendChild(step);
  });
}

function renderQuizQuestion() {
  const q = triviaState.deck[triviaState.currentIndex];
  const total = triviaState.deck.length;

  triviaState.answered = false;
  triviaState.currentOptions = buildShuffledOptions(q);

  quizProgressEl.textContent = `Pregunta ${triviaState.currentIndex + 1} de ${total}`;
  quizScoreEl.textContent = `${triviaState.score} pts`;
  quizCategoryEl.textContent = q.category;
  quizQuestionEl.textContent = q.question;

  quizFeedbackEl.hidden = true;
  quizFeedbackEl.classList.remove("is-right", "is-wrong");

  btnLifeline5050.disabled = triviaState.used5050;
  btnLifelineSkip.disabled =
    triviaState.usedSkip || triviaState.backupPool.length === 0;

  renderQuizLadder();
  renderQuizOptions();
}

function renderQuizOptions() {
  quizOptionsEl.innerHTML = "";

  triviaState.currentOptions.forEach((opt, idx) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "quiz-option";
    btn.disabled = triviaState.answered || opt.eliminated;

    if (opt.eliminated) {
      btn.classList.add("is-eliminated");
    }

    const letter = document.createElement("span");
    letter.className = "quiz-option-letter";
    letter.textContent = OPTION_LETTERS[idx];

    const text = document.createElement("span");
    text.className = "quiz-option-text";
    text.textContent = opt.text;

    btn.append(letter, text);

    btn.addEventListener("click", () => handleQuizAnswer(idx));
    quizOptionsEl.appendChild(btn);
  });
}

function handleQuizAnswer(selectedIndex) {
  if (triviaState.answered) {
    return;
  }

  triviaState.answered = true;
  btnLifeline5050.disabled = true;
  btnLifelineSkip.disabled = true;

  const q = triviaState.deck[triviaState.currentIndex];
  const chosen = triviaState.currentOptions[selectedIndex];
  const isCorrect = chosen.isCorrect;

  triviaState.results[triviaState.currentIndex] = isCorrect;

  if (isCorrect) {
    const levelPoints = QUIZ_POINTS[triviaState.currentIndex] || 500;
    triviaState.score += levelPoints;
    triviaState.correctCount += 1;
    quizScoreEl.textContent = `${triviaState.score} pts`;
  }

  const buttons = [...quizOptionsEl.children];
  buttons.forEach((btn, idx) => {
    btn.disabled = true;
    const opt = triviaState.currentOptions[idx];

    if (opt.isCorrect) {
      btn.classList.add("is-correct");
    } else if (idx === selectedIndex) {
      btn.classList.add("is-wrong");
    }
  });

  renderQuizLadder();

  quizFeedbackEl.classList.remove("is-right", "is-wrong");
  quizFeedbackEl.classList.add(isCorrect ? "is-right" : "is-wrong");

  if (isCorrect) {
    const earned = QUIZ_POINTS[triviaState.currentIndex] || 500;
    quizFeedbackTitleEl.textContent = `¡Correcto! (+${earned} pts)`;
  } else {
    const rightOption = triviaState.currentOptions.find(opt => opt.isCorrect);
    quizFeedbackTitleEl.textContent =
      `Respuesta correcta: ${rightOption.text}`;
  }

  quizFeedbackNoteEl.textContent = q.note;

  const isLast = triviaState.currentIndex >= triviaState.deck.length - 1;
  btnQuizNext.textContent = isLast ? "Ver resultado" : "Siguiente pregunta";

  quizFeedbackEl.hidden = false;
}

btnLifeline5050.addEventListener("click", () => {
  if (triviaState.used5050 || triviaState.answered) {
    return;
  }

  const wrongIndices = triviaState.currentOptions
    .map((opt, idx) => (!opt.isCorrect && !opt.eliminated ? idx : -1))
    .filter(idx => idx !== -1);

  const toEliminate = shuffle(wrongIndices).slice(0, 2);
  toEliminate.forEach(idx => {
    triviaState.currentOptions[idx].eliminated = true;
  });

  triviaState.used5050 = true;
  btnLifeline5050.disabled = true;
  renderQuizOptions();
});

btnLifelineSkip.addEventListener("click", () => {
  if (
    triviaState.usedSkip ||
    triviaState.answered ||
    triviaState.backupPool.length === 0
  ) {
    return;
  }

  const replacement = triviaState.backupPool.shift();
  triviaState.deck[triviaState.currentIndex] = replacement;
  triviaState.usedSkip = true;

  renderQuizQuestion();
});

btnQuizNext.addEventListener("click", () => {
  if (triviaState.currentIndex < triviaState.deck.length - 1) {
    triviaState.currentIndex += 1;
    renderQuizQuestion();
  } else {
    showTriviaResult();
  }
});

function showTriviaResult() {
  const total = triviaState.deck.length;
  const ratio = total > 0 ? triviaState.correctCount / total : 0;

  quizResultBanner.classList.remove("is-success", "is-partial", "is-fail");

  if (ratio >= 0.75) {
    quizResultBanner.classList.add("is-success");
    quizResultTitle.textContent = "¡Gran conocedor del Golfo!";
    quizResultSubtitle.textContent =
      "Dominás muy bien los saberes sobre mar, manglares y cultura nicoyana.";
  } else if (ratio >= 0.45) {
    quizResultBanner.classList.add("is-partial");
    quizResultTitle.textContent = "¡Buen recorrido!";
    quizResultSubtitle.textContent =
      "Cada ronda ayuda a mantener vivas las historias y costumbres de la costa.";
  } else {
    quizResultBanner.classList.add("is-fail");
    quizResultTitle.textContent = "Buena oportunidad para aprender";
    quizResultSubtitle.textContent =
      "Volvé a intentarlo o explorá las preguntas en el Modo Host.";
  }

  quizResultCorrect.textContent = `${triviaState.correctCount} / ${total}`;
  quizResultPoints.textContent = `${triviaState.score} pts`;

  showScreen("trivia-result");
}


/* ==========================================================
   ASISTENTE PASO A PASO (AÑADIR PREGUNTA A SABERES DEL GOLFO)
   ========================================================== */

const sabEls = {
  backToGame: document.getElementById("sab-back-to-game"),
  questionForm: document.getElementById("sab-question-form"),
  questionInput: document.getElementById("sab-question-input"),
  questionError: document.getElementById("sab-question-error"),

  backToQuestion: document.getElementById("sab-back-to-question"),
  answerForm: document.getElementById("sab-answer-form"),
  answerContext: document.getElementById("sab-answer-context"),
  answerInput: document.getElementById("sab-answer-input"),
  answerError: document.getElementById("sab-answer-error"),

  backToAnswer: document.getElementById("sab-back-to-answer"),
  optionsForm: document.getElementById("sab-options-form"),
  correctPreview: document.getElementById("sab-correct-preview"),
  wrongInputs: [
    document.getElementById("sab-wrong1-input"),
    document.getElementById("sab-wrong2-input"),
    document.getElementById("sab-wrong3-input")
  ],
  optionsError: document.getElementById("sab-options-error"),
  optionsNext: document.getElementById("sab-options-next"),

  backToOptions: document.getElementById("sab-back-to-options"),
  noteForm: document.getElementById("sab-note-form"),
  noteInput: document.getElementById("sab-note-input"),
  noteNext: document.getElementById("sab-note-next"),

  backToNote: document.getElementById("sab-back-to-note"),
  summaryPreview: document.getElementById("sab-summary-preview"),
  catGrid: document.getElementById("sab-cat-grid"),
  newCatBox: document.getElementById("sab-new-cat-box"),
  newCatInput: document.getElementById("sab-new-cat-input"),
  catError: document.getElementById("sab-cat-error"),
  saveBtn: document.getElementById("sab-save-question"),

  doneSummary: document.getElementById("sab-done-summary"),
  addAnother: document.getElementById("sab-add-another"),
  backToGames: document.getElementById("sab-back-to-games")
};

const sabState = {
  category: null,
  creatingNewCat: false
};

function setSabError(el, message) {
  el.textContent = message || "";
  el.hidden = !message;
}

function getSabWrongValues() {
  return sabEls.wrongInputs.map(input => input.value.trim());
}

function resetSaberesWizard() {
  sabEls.questionInput.value = "";
  sabEls.answerInput.value = "";
  sabEls.wrongInputs.forEach(input => { input.value = ""; });
  sabEls.noteInput.value = "";
  sabEls.newCatInput.value = "";
  sabEls.newCatBox.hidden = true;
  sabState.category = null;
  sabState.creatingNewCat = false;
  [
    sabEls.questionError,
    sabEls.answerError,
    sabEls.optionsError,
    sabEls.catError
  ].forEach(el => setSabError(el, ""));
  updateSabOptionsButton();
  updateSabNoteButton();
}

function goToSabStep(screen, focusEl) {
  showScreen(screen);
  if (focusEl) {
    setTimeout(() => focusEl.focus(), 180);
  }
}

function openSaberesWizard() {
  resetSaberesWizard();
  goToSabStep("add-sab-question", sabEls.questionInput);
}

/* ---------- Paso 4: botón adaptable ---------- */

function updateSabOptionsButton() {
  const filled = getSabWrongValues().filter(Boolean).length;

  if (filled === 0) {
    sabEls.optionsNext.textContent = "Continuar sin opciones →";
  } else if (filled < 3) {
    sabEls.optionsNext.textContent = `Faltan ${3 - filled} opción${3 - filled === 1 ? "" : "es"}`;
  } else {
    sabEls.optionsNext.textContent = "Siguiente →";
  }
}

function updateSabNoteButton() {
  sabEls.noteNext.textContent = sabEls.noteInput.value.trim()
    ? "Siguiente →"
    : "Omitir y continuar →";
}

/* ---------- Paso 6: categorías ---------- */

function getSabCategoryList() {
  return [...new Set([
    ...DEFAULT_TRIVIA_BANK.map(q => q.category),
    ...TRIVIA_BANK.map(q => q.category)
  ])];
}

function renderSabSummary() {
  const wrong = getSabWrongValues().filter(Boolean);
  const isPlayable = wrong.length === 3;

  sabEls.summaryPreview.innerHTML = "";

  const info = document.createElement("div");
  info.className = "wizard-summary-text";

  const q = document.createElement("strong");
  q.textContent = sabEls.questionInput.value.trim();

  const a = document.createElement("span");
  a.textContent = `Respuesta: ${sabEls.answerInput.value.trim()}`;

  const mode = document.createElement("span");
  mode.className = isPlayable
    ? "manage-q-mode"
    : "manage-q-mode is-host-only";
  mode.textContent = isPlayable ? "Host y Jugar" : "Solo Host";

  info.append(q, a, mode);
  sabEls.summaryPreview.appendChild(info);
}

function renderSabCategories() {
  sabEls.catGrid.innerHTML = "";

  getSabCategoryList().forEach(cat => {
    const chip = document.createElement("button");
    chip.type = "button";
    chip.className =
      !sabState.creatingNewCat && sabState.category === cat
        ? "category-chip is-active"
        : "category-chip";
    chip.textContent = cat;

    chip.addEventListener("click", () => {
      sabState.category = cat;
      sabState.creatingNewCat = false;
      sabEls.newCatBox.hidden = true;
      setSabError(sabEls.catError, "");
      renderSabCategories();
    });

    sabEls.catGrid.appendChild(chip);
  });

  const newChip = document.createElement("button");
  newChip.type = "button";
  newChip.className = sabState.creatingNewCat
    ? "category-chip is-active"
    : "category-chip";
  newChip.textContent = "+ Nueva categoría";

  newChip.addEventListener("click", () => {
    sabState.creatingNewCat = true;
    sabState.category = null;
    sabEls.newCatBox.hidden = false;
    setSabError(sabEls.catError, "");
    renderSabCategories();
    setTimeout(() => sabEls.newCatInput.focus(), 80);
  });

  sabEls.catGrid.appendChild(newChip);
}

function openSabCategoryStep() {
  setSabError(sabEls.catError, "");
  renderSabSummary();
  renderSabCategories();
  sabEls.newCatBox.hidden = !sabState.creatingNewCat;
  showScreen("add-sab-category");
}

async function saveSaberesQuestion() {
  setSabError(sabEls.catError, "");

  const role = typeof getAccessRole === "function" ? getAccessRole() : "none";
  if (role === "none") {
    if (typeof openAdminAccess === "function") {
      openAdminAccess("Ingresá tu código para agregar preguntas.");
    }
    return;
  }

  let category = sabState.category;

  if (sabState.creatingNewCat) {
    const name = sabEls.newCatInput.value.trim();
    if (!name) {
      setSabError(sabEls.catError, "Escribí el nombre de la nueva categoría.");
      sabEls.newCatInput.focus();
      return;
    }
    const existing = getSabCategoryList()
      .find(c => c.toLowerCase() === name.toLowerCase());
    category = existing || name;
  }

  if (!category) {
    setSabError(sabEls.catError, "Elegí una categoría o creá una nueva.");
    return;
  }

  const questionText = sabEls.questionInput.value.trim();
  const correctText = sabEls.answerInput.value.trim();
  const wrong = getSabWrongValues().filter(Boolean);
  const noteText = sabEls.noteInput.value.trim();

  if (!questionText) {
    goToSabStep("add-sab-question", sabEls.questionInput);
    return;
  }
  if (!correctText) {
    goToSabStep("add-sab-answer", sabEls.answerInput);
    return;
  }

  const isPlayable = wrong.length === 3;
  const finalNote = noteText || "Pregunta agregada para esta actividad del TC-782.";

  const newQuestion = {
    id: `custom-${Date.now()}`,
    category,
    question: questionText,
    options: isPlayable ? [correctText, ...wrong] : [correctText],
    correct: 0,
    note: finalNote
  };

  // Modo colaborador: guarda directo con add_question y espera confirmación del servidor
  if (role === "contributor") {
    sabEls.saveBtn.disabled = true;
    sabEls.saveBtn.textContent = "Guardando...";

    const res = await pushNewQuestionToSheets({
      id: newQuestion.id,
      category,
      question: questionText,
      correctText,
      wrongs: isPlayable ? wrong : [],
      note: finalNote
    });

    sabEls.saveBtn.disabled = false;
    sabEls.saveBtn.textContent = "Guardar pregunta";

    if (!res.ok) {
      if (res.code === "UNAUTHORIZED" || res.code === "DISABLED") {
        if (typeof openAdminAccess === "function") {
          openAdminAccess(res.error || "No tenés permiso para agregar en este momento.");
        }
        return;
      }
      setSabError(
        sabEls.catError,
        res.error || "No se pudo guardar la pregunta. Intentá de nuevo."
      );
      return;
    }
  }

  triviaBankRepository.addQuestion(TRIVIA_BANK, newQuestion);
  triviaState.hostActiveId = newQuestion.id;
  triviaState.manageFilter = "Todas";
  ensureValidHostSelection();
  renderTriviaPlayCategories();

  sabEls.doneSummary.textContent = isPlayable
    ? `Se guardó en "${category}" y ya aparece en Modo Host y Modo Jugar.`
    : `Se guardó en "${category}" y ya aparece en Modo Host. Si luego querés usarla en Modo Jugar, agregala con 3 opciones incorrectas.`;

  sabEls.backToGames.textContent =
    role === "contributor" ? "Volver al menú" : "Ver categorías";

  showScreen("add-sab-done");
}

/* ---------- eventos ---------- */

function returnFromSaberesWizard() {
  const role = typeof getAccessRole === "function" ? getAccessRole() : "none";
  if (role === "contributor") {
    showScreen("admin-contributor");
    return;
  }
  if (typeof openAdminCategories === "function") {
    openAdminCategories("saberes");
  } else {
    showScreen("portada");
  }
}

sabEls.backToGame.addEventListener("click", returnFromSaberesWizard);

sabEls.questionInput.addEventListener("input", () => setSabError(sabEls.questionError, ""));

sabEls.questionForm.addEventListener("submit", event => {
  event.preventDefault();
  const text = sabEls.questionInput.value.trim();
  if (!text) {
    setSabError(sabEls.questionError, "Escribí la pregunta que querés agregar.");
    sabEls.questionInput.focus();
    return;
  }
  sabEls.answerContext.textContent = text;
  goToSabStep("add-sab-answer", sabEls.answerInput);
});

sabEls.backToQuestion.addEventListener("click", () => {
  goToSabStep("add-sab-question", sabEls.questionInput);
});

sabEls.answerInput.addEventListener("input", () => setSabError(sabEls.answerError, ""));

sabEls.answerForm.addEventListener("submit", event => {
  event.preventDefault();
  const text = sabEls.answerInput.value.trim();
  if (!text) {
    setSabError(sabEls.answerError, "Escribí la respuesta correcta.");
    sabEls.answerInput.focus();
    return;
  }
  sabEls.correctPreview.textContent = text;
  setSabError(sabEls.optionsError, "");
  updateSabOptionsButton();
  goToSabStep("add-sab-options", sabEls.wrongInputs[0]);
});

sabEls.backToAnswer.addEventListener("click", () => {
  goToSabStep("add-sab-answer", sabEls.answerInput);
});

sabEls.wrongInputs.forEach(input => {
  input.addEventListener("input", () => {
    setSabError(sabEls.optionsError, "");
    updateSabOptionsButton();
  });
});

sabEls.optionsForm.addEventListener("submit", event => {
  event.preventDefault();
  const wrong = getSabWrongValues().filter(Boolean);

  if (wrong.length > 0 && wrong.length < 3) {
    setSabError(
      sabEls.optionsError,
      "Completá las 3 opciones para usarla en Modo Jugar, o borralas para continuar solo con Modo Host."
    );
    return;
  }

  const correct = sabEls.answerInput.value.trim().toLowerCase();
  const lowered = wrong.map(w => w.toLowerCase());

  if (lowered.includes(correct)) {
    setSabError(sabEls.optionsError, "Una opción incorrecta es igual a la respuesta correcta.");
    return;
  }
  if (new Set(lowered).size !== lowered.length) {
    setSabError(sabEls.optionsError, "Hay opciones incorrectas repetidas.");
    return;
  }

  updateSabNoteButton();
  goToSabStep("add-sab-note", sabEls.noteInput);
});

sabEls.backToOptions.addEventListener("click", () => {
  updateSabOptionsButton();
  showScreen("add-sab-options");
});

sabEls.noteInput.addEventListener("input", updateSabNoteButton);

sabEls.noteForm.addEventListener("submit", event => {
  event.preventDefault();
  openSabCategoryStep();
});

sabEls.backToNote.addEventListener("click", () => {
  goToSabStep("add-sab-note", sabEls.noteInput);
});

sabEls.newCatInput.addEventListener("input", () => setSabError(sabEls.catError, ""));

sabEls.newCatInput.addEventListener("keydown", event => {
  if (event.key === "Enter") {
    event.preventDefault();
    saveSaberesQuestion();
  }
});

sabEls.saveBtn.addEventListener("click", saveSaberesQuestion);

sabEls.addAnother.addEventListener("click", openSaberesWizard);

sabEls.backToGames.addEventListener("click", returnFromSaberesWizard);

renderTriviaPlayCategories();
