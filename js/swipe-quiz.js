document.addEventListener('DOMContentLoaded', function () {
  // Elementos del DOM
  const gameContainer = document.querySelector('.game-container');
  const questionCountEl = document.getElementById('question-count');
  const totalQuestionsEl = document.getElementById('total-questions');
  const correctCountEl = document.getElementById('correct-count');
  const incorrectCountEl = document.getElementById('incorrect-count');
  const falseBtn = document.getElementById('false-btn');
  const trueBtn = document.getElementById('true-btn');
  const correctFeedback = document.getElementById('correct-feedback');
  const incorrectFeedback = document.getElementById('incorrect-feedback');
  const gameOverEl = document.getElementById('game-over');
  const finalCorrectEl = document.getElementById('final-correct');
  const finalTotalEl = document.getElementById('final-total');
  const restartBtn = document.getElementById('restart-btn');

  // Banco de preguntas
  const questions = [
    { question: "HTML significa HyperText Markup Language", answer: true, category: "Tecnología" },
    { question: "CSS se utiliza para dar estilo a las páginas web", answer: true, category: "Tecnología" },
    { question: "JavaScript es un lenguaje de programación compilado", answer: false, category: "Programación" },
    { question: "Python fue creado antes que Java", answer: false, category: "Programación" },
    { question: "El sol es una estrella", answer: true, category: "Ciencia" },
    { question: "La Tierra es el tercer planeta del sistema solar", answer: true, category: "Ciencia" },
    { question: "El agua hierve a 100 grados Fahrenheit", answer: false, category: "Ciencia" },
    { question: "La Mona Lisa fue pintada por Vincent van Gogh", answer: false, category: "Arte" },
    { question: "Shakespeare escribió 'Romeo y Julieta'", answer: true, category: "Literatura" },
    { question: "El río Amazonas es el más largo del mundo", answer: false, category: "Geografía" }
  ];

  // Variables del juego
  let currentCardIndex = 0;
  let correctAnswers = 0;
  let incorrectAnswers = 0;
  let isDragging = false;
  let startX = 0;
  let currentX = 0;
  let currentTranslate = 0;
  let currentCard = null;

  // Inicializar el juego
  function initGame() {
    currentCardIndex = 0;
    correctAnswers = 0;
    incorrectAnswers = 0;
    updateStats();
    gameOverEl.style.display = 'none';
    gameContainer.innerHTML = `
                    <div class="feedback correct-feedback" id="correct-feedback">✓ Correcto</div>
                    <div class="feedback incorrect-feedback" id="incorrect-feedback">✗ Incorrecto</div>
                `;
    createCards();
  }

  // Crear las cartas
  function createCards() {
    // Mezclar preguntas
    const shuffledQuestions = [...questions].sort(() => Math.random() - 0.5);

    shuffledQuestions.forEach((q, index) => {
      const card = document.createElement('div');
      card.className = 'card';
      card.style.zIndex = questions.length - index;
      card.innerHTML = `
                        <div class="card-header">
                            <div class="card-number">${index + 1}</div>
                            <div class="card-category">${q.category}</div>
                        </div>
                        <div class="card-question">${q.question}</div>
                        <div class="card-options">
                            <div class="option option-left">Falso</div>
                            <div class="option option-right">Verdadero</div>
                        </div>
                    `;

      // Almacenar la respuesta correcta en el elemento
      card.dataset.answer = q.answer;

      gameContainer.appendChild(card);

      // Agregar eventos de arrastre
      addDragEvents(card);
    });

    // Actualizar contadores
    totalQuestionsEl.textContent = questions.length;
    updateCurrentCard();
  }

  // Actualizar la carta actual
  function updateCurrentCard() {
    const cards = document.querySelectorAll('.card');
    if (cards.length > 0) {
      currentCard = cards[cards.length - 1];
      questionCountEl.textContent = currentCardIndex + 1;
    } else {
      endGame();
    }
  }

  // Agregar eventos de arrastre a una carta
  function addDragEvents(card) {
    card.addEventListener('mousedown', startDrag);
    card.addEventListener('touchstart', startDrag);

    card.addEventListener('mousemove', drag);
    card.addEventListener('touchmove', drag);

    card.addEventListener('mouseup', endDrag);
    card.addEventListener('touchend', endDrag);

    card.addEventListener('mouseleave', endDrag);
  }

  // Iniciar arrastre
  function startDrag(e) {
    isDragging = true;
    startX = getClientX(e);
    currentCard = e.currentTarget;
    currentCard.style.transition = 'none';
  }

  // Durante el arrastre
  function drag(e) {
    if (!isDragging) return;

    e.preventDefault();
    currentX = getClientX(e);
    currentTranslate = currentX - startX;

    // Rotación basada en el desplazamiento
    const rotate = currentTranslate * 0.1;
    currentCard.style.transform = `translateX(${currentTranslate}px) rotate(${rotate}deg)`;

    // Cambiar opacidad basada en el desplazamiento
    const opacity = 1 - Math.abs(currentTranslate) / 300;
    currentCard.style.opacity = Math.max(opacity, 0.5);
  }

  // Finalizar arrastre
  function endDrag() {
    if (!isDragging) return;

    isDragging = false;
    currentCard.style.transition = 'transform 0.5s ease, opacity 0.5s ease';

    const threshold = 150;

    if (Math.abs(currentTranslate) > threshold) {
      // Deslizamiento suficiente para responder
      const isTrue = currentTranslate > 0;
      checkAnswer(isTrue);
    } else {
      // Volver a la posición original
      currentCard.style.transform = 'translateX(0) rotate(0deg)';
      currentCard.style.opacity = '1';
    }
  }

  // Obtener coordenada X del evento (mouse o touch)
  function getClientX(e) {
    return e.type.includes('mouse') ? e.clientX : e.touches[0].clientX;
  }

  // Verificar respuesta
  function checkAnswer(userAnswer) {
    const correctAnswer = currentCard.dataset.answer === 'true';
    const isCorrect = userAnswer === correctAnswer;

    // Animar la salida de la carta
    const direction = userAnswer ? 1 : -1;
    currentCard.style.transform = `translateX(${direction * 500}px) rotate(${direction * 30}deg)`;
    currentCard.style.opacity = '0';

    // Mostrar feedback
    if (isCorrect) {
      correctAnswers++;
      showFeedback(correctFeedback);
    } else {
      incorrectAnswers++;
      showFeedback(incorrectFeedback);
    }

    // Actualizar estadísticas
    updateStats();

    // Avanzar a la siguiente carta
    setTimeout(() => {
      currentCard.remove();
      currentCardIndex++;
      updateCurrentCard();
    }, 500);
  }

  // Mostrar feedback de respuesta
  function showFeedback(feedbackEl) {
    feedbackEl.style.opacity = '1';
    setTimeout(() => {
      feedbackEl.style.opacity = '0';
    }, 1000);
  }

  // Actualizar estadísticas
  function updateStats() {
    correctCountEl.textContent = correctAnswers;
    incorrectCountEl.textContent = incorrectAnswers;
  }

  // Finalizar juego
  function endGame() {
    finalCorrectEl.textContent = correctAnswers;
    finalTotalEl.textContent = questions.length;
    gameOverEl.style.display = 'block';
  }

  // Event listeners para botones
  falseBtn.addEventListener('click', () => {
    if (currentCard) checkAnswer(false);
  });

  trueBtn.addEventListener('click', () => {
    if (currentCard) checkAnswer(true);
  });

  restartBtn.addEventListener('click', initGame);

  // Iniciar el juego
  initGame();
});
