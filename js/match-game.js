// Datos: pares (id, label, hint/image) - ajusta textos o usa imágenes en images/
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

let score = 0;
let total = PAIRS.length;
let selectedLeft = null;
let selectedRight = null;
let matched = new Set();

function shuffle(arr){ return arr.map(v=>[Math.random(),v]).sort((a,b)=>a[0]-b[0]).map(a=>a[1]); }

function render(){
  leftCol.innerHTML = '';
  rightCol.innerHTML = '';
  scoreEl.textContent = score;
  totalEl.textContent = total;

  const leftItems = shuffle(PAIRS.slice());
  const rightItems = shuffle(PAIRS.slice());

  leftItems.forEach(item=>{
    const div = document.createElement('div');
    div.className = 'pair-item';
    div.textContent = item.left;
    div.dataset.id = item.id;
    div.tabIndex = 0;
    div.addEventListener('click', ()=>selectLeft(div));
    div.addEventListener('keydown', e=>{ if(e.key==='Enter') selectLeft(div); });
    if(matched.has(item.id)) div.classList.add('matched');
    leftCol.appendChild(div);
  });

  rightItems.forEach(item=>{
    const div = document.createElement('div');
    div.className = 'pair-item';
    div.textContent = item.right;
    div.dataset.id = item.id;
    div.tabIndex = 0;
    div.addEventListener('click', ()=>selectRight(div));
    div.addEventListener('keydown', e=>{ if(e.key==='Enter') selectRight(div); });
    if(matched.has(item.id)) div.classList.add('matched');
    rightCol.appendChild(div);
  });

  updateSelectionVisual();
}

function selectLeft(el){
  if(el.classList.contains('matched')) return;
  selectedLeft = el;
  messageEl.textContent = '';
  updateSelectionVisual();
  tryMatch();
}

function selectRight(el){
  if(el.classList.contains('matched')) return;
  selectedRight = el;
  messageEl.textContent = '';
  updateSelectionVisual();
  tryMatch();
}

function updateSelectionVisual(){
  document.querySelectorAll('.pair-item').forEach(it=>{
    it.classList.remove('selected');
  });
  if(selectedLeft) selectedLeft.classList.add('selected');
  if(selectedRight) selectedRight.classList.add('selected');
}

function tryMatch(){
  if(!selectedLeft || !selectedRight) return;
  const idL = selectedLeft.dataset.id;
  const idR = selectedRight.dataset.id;
  if(idL === idR){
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
    if(score === total){
      messageEl.textContent = '¡Completaste el juego! 🎉';
    }
  } else {
    // incorrecto: señal breve y limpiar selección
    messageEl.textContent = 'Incorrecto — intenta de nuevo';
    selectedLeft.classList.add('wrong');
    selectedRight.classList.add('wrong');
    setTimeout(()=>{
      document.querySelectorAll('.wrong').forEach(el=>el.classList.remove('wrong'));
      selectedLeft = null;
      selectedRight = null;
      updateSelectionVisual();
      messageEl.textContent = '';
    }, 700);
  }
}

shuffleBtn.addEventListener('click', ()=>{
  selectedLeft = null; selectedRight = null;
  render();
});

resetBtn.addEventListener('click', ()=>{
  matched.clear(); score = 0; selectedLeft = null; selectedRight = null;
  render();
});

document.addEventListener('DOMContentLoaded', ()=>{
  totalEl.textContent = total;
  render();
});