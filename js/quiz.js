// Preguntas del cuestionario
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
        q: "¿El usuario debería recibir feedback si falla una respuesta?",
        options: ["Sí", "No", "Sólo al final", "Nunca"],
        answer: 0
    }
];

// Estado del cuestionario
let actual = 0;              // índice de la pregunta actual
let puntuacion = 0;          // contador de respuestas correctas
let respondido = false;      // indica si la pregunta actual ya fue respondida

// Referencias al DOM
const preguntaEl = document.getElementById('question');
const opcionesEl = document.getElementById('options');
const retroEl = document.getElementById('feedback');
const progresoEl = document.getElementById('progress');
const sigBtn = document.getElementById('nextBtn');
const reiniciarBtn = document.getElementById('restartBtn');
const resultadoEl = document.getElementById('result');
const puntuacionEl = document.getElementById('score');
const botonVolverIndex = document.getElementById('volverIndex');

// Inicia o reinicia el cuestionario
function iniciarCuestionario(){
    actual = 0;
    puntuacion = 0;
    respondido = false;
    resultadoEl.style.display = 'none';
    document.getElementById('quiz-box').style.display = '';
    reiniciarBtn.style.display = 'none';
    cargarPregunta();
}

// Carga la pregunta actual en el DOM
function cargarPregunta(){
    const q = preguntas[actual];
    progresoEl.textContent = `Pregunta ${actual + 1} de ${preguntas.length}`;
    preguntaEl.textContent = q.q;
    opcionesEl.innerHTML = '';
    retroEl.textContent = '';
    retroEl.className = 'feedback';
    respondido = false;
    sigBtn.disabled = true;

    q.options.forEach((opt, i) => {
        const li = document.createElement('li');
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'option-btn';
        btn.textContent = opt;
        btn.addEventListener('click', () => seleccionarOpcion(i, btn));
        li.appendChild(btn);
        opcionesEl.appendChild(li);
    });
}

// Maneja la selección de una opción
function seleccionarOpcion(indice, btn){
    if(respondido) return;
    respondido = true;
    sigBtn.disabled = false;

    const q = preguntas[actual];
    const indiceCorrecto = q.answer;

    // Marca botones como correctos/incorrectos y los deshabilita
    const botones = opcionesEl.querySelectorAll('.option-btn');
    botones.forEach((b, i) => {
        b.disabled = true;
        if(i === indiceCorrecto){
            b.classList.add('correct');
        }
        if(i === indice && i !== indiceCorrecto){
            b.classList.add('wrong');
        }
    });

    if(indice === indiceCorrecto){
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
    if(!respondido){
        alert('Seleccione una respuesta antes de continuar.');
        return;
    }
    actual++;
    if(actual < preguntas.length){
        cargarPregunta();
    } else {
        mostrarResultado();
    }
});

reiniciarBtn.addEventListener('click', iniciarCuestionario);
botonVolverIndex && (botonVolverIndex.onclick = () => { window.location.href = 'index.html'; });

// Muestra el resultado final
function mostrarResultado(){
    document.getElementById('quiz-box').style.display = 'none';
    resultadoEl.style.display = '';
    puntuacionEl.textContent = `Puntuación: ${puntuacion} / ${preguntas.length}`;
    reiniciarBtn.style.display = '';
}

iniciarCuestionario();