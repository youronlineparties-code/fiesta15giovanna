import { initializeApp } from "https://www.gstatic.com/firebasejs/9.22.1/firebase-app.js";
import { getFirestore, collection, query, where, onSnapshot } from "https://www.gstatic.com/firebasejs/9.22.1/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyBw43Uz2Xnfojodux5ReXBZleGr9b0eOZk",
  authDomain: "cumple-15---giovanna.firebaseapp.com",
  projectId: "cumple-15---giovanna",
  storageBucket: "cumple-15---giovanna.firebasestorage.app",
  messagingSenderId: "920596558722",
  appId: "1:920596558722:web:34e248f646bfa50164159b",
  measurementId: "G-DLC3R5PWY2"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

const carousel = document.getElementById('carousel');
const nombreEl = document.getElementById('invitadoNombre');
const microEl = document.getElementById('microtextoInvitado');
const btn = document.getElementById('fullscreenBtn');
const eventoId = "evento-15";

let imagenes = [];
let indice = 0;
let timeoutId = null;

function ajustarContainer(elemento) {
  const container = document.querySelector('.carousel-container');
  let w, h;
  if (elemento.tagName === "IMG") { w=elemento.naturalWidth; h=elemento.naturalHeight; }
  else if (elemento.tagName === "VIDEO") { w=elemento.videoWidth; h=elemento.videoHeight; }
  if (!w||!h) return;

  const maxW = window.innerWidth*0.9;
  const maxH = window.innerHeight*0.9;
  const scale = Math.min(maxW/w,maxH/h);

  const newW = w*scale;
  const newH = h*scale;

  container.style.width = `${newW}px`;
  container.style.height = `${newH}px`;
  elemento.style.width = `${newW}px`;
  elemento.style.height = `${newH}px`;
  elemento.style.objectFit = "contain";
  elemento.style.borderRadius = "0";
}

function mostrarSiguienteImagen() {
  if (imagenes.length===0) {
    carousel.innerHTML='';
    nombreEl.textContent='';
    microEl.textContent='';
    return;
  }

  if (timeoutId) { clearTimeout(timeoutId); timeoutId=null; }

  const imagen = imagenes[indice];
  carousel.innerHTML='';

  if (imagen.tipo === "video") {
    const video = document.createElement("video");
    video.autoplay = true;
    video.muted = true;
    video.playsInline = true;
    video.controls = false;
    video.style.display = "block";

    const source = document.createElement("source");
    source.src = imagen.urlFoto; // usar URL directo
    source.type = `video/${imagen.extension || 'mp4'}`;
    video.appendChild(source);

    carousel.appendChild(video);
    video.addEventListener("loadedmetadata", () => ajustarContainer(video));

    timeoutId = setTimeout(() => {
      video.pause();
      indice = (indice+1)%imagenes.length;
      mostrarSiguienteImagen();
    },10000);

  } else {
    const img = document.createElement("img");
    img.src = imagen.urlFoto;
    carousel.appendChild(img);
    img.onload = () => ajustarContainer(img);

    timeoutId = setTimeout(() => {
      indice = (indice+1)%imagenes.length;
      mostrarSiguienteImagen();
    },10000);
  }

  nombreEl.textContent = `${imagen.nombre} ${imagen.apellido}`;
  microEl.textContent = imagen.microtexto || '';
}

function iniciarCarrusel() { mostrarSiguienteImagen(); }

const q = query(
  collection(db,"fotos"),
  where("estado","==","aprobado"),
  where("eventoId","==",eventoId)
);

onSnapshot(q, snapshot => {
  imagenes = snapshot.docs.map(doc => doc.data()); // <-- no tocar extensión de URL
  indice=0;
  mostrarSiguienteImagen();
});

iniciarCarrusel();

// Fullscreen
btn.addEventListener('click', () => {
  const container = document.querySelector('.carousel-container');
  if (!document.fullscreenElement) container.requestFullscreen().catch(err=>console.log(err));
  else document.exitFullscreen();
});

function reajustarActual() {
  const actual = carousel.querySelector("img, video");
  if (actual) ajustarContainer(actual);
}

document.addEventListener('fullscreenchange', () => {
  btn.style.display = document.fullscreenElement ? 'none':'block';
  reajustarActual();
});

window.addEventListener("resize", () => reajustarActual());
