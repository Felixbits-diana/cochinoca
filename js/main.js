// Código movido desde el <script> de index.html

// Código para manejar la apertura y cierre de juegos
document.addEventListener('DOMContentLoaded', function () {
    const gameCards = document.querySelectorAll('.game-card');
    const gameContainers = document.querySelectorAll('.game-container');
    const closeButtons = document.querySelectorAll('.close-game');

    // Abrir juego al hacer clic en una tarjeta
    gameCards.forEach(card => {
        card.addEventListener('click', function () {
            const gameType = this.getAttribute('data-game');
            document.getElementById(`${gameType}-game`).style.display = 'flex';

            // Inicializar el juego específico
            if (gameType === 'swipe') {
                initSwipeGame();
            } else if (gameType === 'quiz') {
                initQuizGame();
            } else if (gameType === 'match') {
                initMatchGame();
            }
        });
    });

    // Cerrar juego
    closeButtons.forEach(button => {
        button.addEventListener('click', function () {
            this.closest('.game-container').style.display = 'none';
        });
    });

    // Código para el juego de deslizar (swipe)
    function initSwipeGame() {
        // Banco de preguntas sobre Cochinoca y Jujuy
        const questions = [
            { question: "Cochinoca es un departamento de la provincia de Jujuy", answer: true, category: "Geografía" },
            { question: "La capital de Jujuy es San Salvador de Jujuy", answer: true, category: "Geografía" },
            { question: "Cochinoca es mayormente una zona urbana", answer: false, category: "Geografía" },
            { question: "La Quebrada de Humahuaca se encuentra en Jujuy", answer: true, category: "Turismo" },
            { question: "El Carnaval de Cochinoca es el más famoso de Argentina", answer: false, category: "Cultura" },
            { question: "La Laguna de Guayatayoc está en el departamento de Cochinoca", answer: true, category: "Geografía" },
            { question: "Jujuy limita con Chile y Bolivia", answer: true, category: "Geografía" },
            { question: "Cochinoca fue fundada en el siglo XX", answer: false, category: "Historia" }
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

        // Referencias al DOM
        const cardStack = document.querySelector('.swipe-game .card-stack');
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

        // Inicializar el juego
        function initGame() {
            currentCardIndex = 0;
            correctAnswers = 0;
            incorrectAnswers = 0;
            updateStats();
            gameOverEl.style.display = 'none';
            cardStack.innerHTML = `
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

                cardStack.appendChild(card);

                // Agregar eventos de arrastre
                addDragEvents(card);
            });

            // Actualizar contadores
            totalQuestionsEl.textContent = questions.length;
            updateCurrentCard();
        }

        // Actualizar la carta actual
        function updateCurrentCard() {
            const cards = document.querySelectorAll('.swipe-game .card');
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
    }

    // Código para el juego de quiz
    function initQuizGame() {
        // Preguntas del cuestionario sobre Cochinoca
        const preguntas = [
            {
                q: "¿En qué provincia argentina se encuentra el departamento de Cochinoca?",
                options: ["Jujuy", "Salta", "Tucumán", "Catamarca"],
                answer: 0
            },
            {
                q: "¿Cuál es la capital de la provincia de Jujuy?",
                options: ["San Salvador de Jujuy", "San Miguel de Tucumán", "Salta", "San Juan"],
                answer: 0
            },
            {
                q: "¿El departamento de Cochinoca es mayormente:",
                options: ["urbano", "rural", "industrial", "playero"],
                answer: 1
            },
            {
                q: "¿Qué actividad económica es tradicional en Cochinoca?",
                options: ["Minería", "Ganadería de camélidos", "Agricultura de altura", "Todas las anteriores"],
                answer: 3
            }
        ];

        // Estado del cuestionario
        let actual = 0;
        let puntuacion = 0;
        let respondido = false;

        // Referencias al DOM
        const preguntaEl = document.getElementById('question');
        const opcionesEl = document.getElementById('options');
        const retroEl = document.getElementById('feedback');
        const progresoEl = document.getElementById('progress');
        const sigBtn = document.getElementById('nextBtn');
        const reiniciarBtn = document.getElementById('restartBtn');
        const resultadoEl = document.getElementById('result');
        const puntuacionEl = document.getElementById('score');
        const restartQuizBtn = document.getElementById('restartQuiz');

        // Inicia o reinicia el cuestionario
        function iniciarCuestionario() {
            actual = 0;
            puntuacion = 0;
            respondido = false;
            resultadoEl.style.display = 'none';
            document.getElementById('quiz-box').style.display = '';
            reiniciarBtn.style.display = 'none';
            cargarPregunta();
        }

        // Carga la pregunta actual en el DOM
        function cargarPregunta() {
            const q = preguntas[actual];
            progresoEl.textContent = `Pregunta ${actual + 1} de ${preguntas.length}`;
            preguntaEl.textContent = q.q;
            opcionesEl.innerHTML = '';
            retroEl.textContent = '';
            retroEl.className = 'feedback';
            respondido = false;
            sigBtn.disabled = true;

            q.options.forEach((opt, i) => {
                const div = document.createElement('div');
                div.className = 'option';
                div.textContent = opt;
                div.addEventListener('click', () => seleccionarOpcion(i, div));
                opcionesEl.appendChild(div);
            });
        }

        // Maneja la selección de una opción
        function seleccionarOpcion(indice, div) {
            if (respondido) return;
            respondido = true;
            sigBtn.disabled = false;

            const q = preguntas[actual];
            const indiceCorrecto = q.answer;

            // Marca opciones como correctas/incorrectas y las deshabilita
            const opciones = opcionesEl.querySelectorAll('.option');
            opciones.forEach((op, i) => {
                op.style.pointerEvents = 'none';
                if (i === indiceCorrecto) {
                    op.classList.add('correct');
                }
                if (i === indice && i !== indiceCorrecto) {
                    op.classList.add('wrong');
                }
            });

            if (indice === indiceCorrecto) {
                retroEl.textContent = 'Correcto';
                retroEl.classList.add('correct');
                puntuacion++;
            } else {
                retroEl.textContent = `Incorrecto. Respuesta correcta: ${q.options[indiceCorrecto]}`;
                retroEl.classList.add('wrong');
            }
        }

        // Botón siguiente pregunta
        sigBtn.addEventListener('click', () => {
            if (!respondido) {
                alert('Seleccione una respuesta antes de continuar.');
                return;
            }
            actual++;
            if (actual < preguntas.length) {
                cargarPregunta();
            } else {
                mostrarResultado();
            }
        });

        reiniciarBtn.addEventListener('click', iniciarCuestionario);
        restartQuizBtn.addEventListener('click', iniciarCuestionario);

        // Muestra el resultado final
        function mostrarResultado() {
            document.getElementById('quiz-box').style.display = 'none';
            resultadoEl.style.display = '';
            puntuacionEl.textContent = `Puntuación: ${puntuacion} / ${preguntas.length}`;
            reiniciarBtn.style.display = '';
        }

        iniciarCuestionario();
    }

    // Código para el juego de emparejar
    function initMatchGame() {
        // Datos: pares (id, left, right)
        const PAIRS = [
            { id: 'laguna', left: 'Laguna de Guayatayoc', right: 'Flamencos en la laguna' },
            { id: 'cerro', left: 'Cerro Casabindo', right: 'Cumbre 5.030 m' },
            { id: 'mineria', left: 'Yacimientos minerales', right: 'Bórax, sal, yeso' },
            { id: 'camélidos', left: 'Ganadería de camélidos', right: 'Ovejas y llamas' },
            { id: 'quinua', left: 'Cultivos de altura', right: 'Quinua y productos locales' }
        ];

        const leftCol = document.getElementById('leftCol');
        const rightCol = document.getElementById('rightCol');
        const scoreEl = document.getElementById('score');
        const totalEl = document.getElementById('total');
        const messageEl = document.getElementById('message');
        const shuffleBtn = document.getElementById('shuffleBtn');
        const resetBtn = document.getElementById('resetBtn');
        const backBtn = document.getElementById('backBtn');

        let score = 0;
        let total = PAIRS.length;
        let selectedLeft = null;
        let selectedRight = null;
        let matched = new Set();

        function shuffle(arr) {
            return arr.map(v => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map(a => a[1]);
        }

        function render() {
            leftCol.innerHTML = '';
            rightCol.innerHTML = '';
            scoreEl.textContent = score;
            totalEl.textContent = total;

            const leftItems = shuffle(PAIRS.slice());
            const rightItems = shuffle(PAIRS.slice());

            leftItems.forEach(item => {
                const div = document.createElement('div');
                div.className = 'pair-item';
                div.textContent = item.left;
                div.dataset.id = item.id;
                div.addEventListener('click', () => selectLeft(div));
                if (matched.has(item.id)) div.classList.add('matched');
                leftCol.appendChild(div);
            });

            rightItems.forEach(item => {
                const div = document.createElement('div');
                div.className = 'pair-item';
                div.textContent = item.right;
                div.dataset.id = item.id;
                div.addEventListener('click', () => selectRight(div));
                if (matched.has(item.id)) div.classList.add('matched');
                rightCol.appendChild(div);
            });

            updateSelectionVisual();
        }

        function selectLeft(el) {
            if (el.classList.contains('matched')) return;
            selectedLeft = el;
            messageEl.textContent = '';
            updateSelectionVisual();
            tryMatch();
        }

        function selectRight(el) {
            if (el.classList.contains('matched')) return;
            selectedRight = el;
            messageEl.textContent = '';
            updateSelectionVisual();
            tryMatch();
        }

        function updateSelectionVisual() {
            document.querySelectorAll('.pair-item').forEach(it => {
                it.classList.remove('selected');
            });
            if (selectedLeft) selectedLeft.classList.add('selected');
            if (selectedRight) selectedRight.classList.add('selected');
        }

        function tryMatch() {
            if (!selectedLeft || !selectedRight) return;
            const idL = selectedLeft.dataset.id;
            const idR = selectedRight.dataset.id;
            if (idL === idR) {
                // correcto
                matched.add(idL);
                selectedLeft.classList.add('matched');
                selectedRight.classList.add('matched');
                score++;
                scoreEl.textContent = score;
                messageEl.textContent = 'Correcto ✅';
                // limpiar selección
                selectedLeft = null;
                selectedRight = null;
                updateSelectionVisual();
                if (score === total) {
                    messageEl.textContent = '¡Completaste el juego! 🎉';
                }
            } else {
                // incorrecto: señal breve y limpiar selección
                messageEl.textContent = 'Incorrecto — intenta de nuevo';
                selectedLeft.classList.add('wrong');
                selectedRight.classList.add('wrong');
                setTimeout(() => {
                    document.querySelectorAll('.wrong').forEach(el => el.classList.remove('wrong'));
                    selectedLeft = null;
                    selectedRight = null;
                    updateSelectionVisual();
                    messageEl.textContent = '';
                }, 700);
            }
        }

        shuffleBtn.addEventListener('click', () => {
            selectedLeft = null;
            selectedRight = null;
            render();
        });

        resetBtn.addEventListener('click', () => {
            matched.clear();
            score = 0;
            selectedLeft = null;
            selectedRight = null;
            render();
        });

        backBtn.addEventListener('click', () => {
            document.getElementById('match-game').style.display = 'none';
        });

        totalEl.textContent = total;
        render();
    }
});