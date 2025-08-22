import { initializeApp } from "https://www.gstatic.com/firebasejs/9.22.1/firebase-app.js";
import { getFirestore, collection, query, where, onSnapshot, updateDoc, deleteDoc, doc } from "https://www.gstatic.com/firebasejs/9.22.1/firebase-firestore.js";

// Configuración Firebase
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
const eventoId = "evento-15";

// Contenedores
const contenedorPendientes = document.getElementById('fotosPendientes');
const contenedorAprobadas = document.getElementById('fotosAprobadas');

// Consultas
const qPendientes = query(
  collection(db, "fotos"),
  where("estado", "==", "pendiente"),
  where("eventoId", "==", eventoId)
);
const qAprobadas = query(
  collection(db, "fotos"),
  where("estado", "==", "aprobado"),
  where("eventoId", "==", eventoId)
);

// Crear elemento multimedia (video o imagen)
function crearElementoMedia(data) {
  if (data.tipo === "video") {
    const video = document.createElement("video");
    video.width = 150;
    video.controls = true;
    video.autoplay = false;
    video.playsInline = true;
    video.style.background = "#000";

    const source = document.createElement("source");
    source.src = data.urlFoto;
    source.type = `video/${data.extension || 'mp4'}`;
    video.appendChild(source);

    video.load();
    video.muted = false;
    video.addEventListener('click', () => video.play().catch(err => console.warn("Error video:", err)));

    return video;
  } else {
    const img = document.createElement("img");
    img.src = data.urlFoto.split('?')[0];
    img.width = 150;
    img.alt = `${data.nombre} ${data.apellido}`;
    return img;
  }
}

// Render pendientes
onSnapshot(qPendientes, snapshot => {
  contenedorPendientes.innerHTML = "";
  if (snapshot.empty) {
    contenedorPendientes.textContent = "No hay archivos pendientes.";
    return;
  }

  snapshot.forEach(docSnap => {
    const data = docSnap.data();
    const div = document.createElement("div");
    div.className = "foto-item";

    div.appendChild(crearElementoMedia(data));

    // Nombre y apellido
    const pNombre = document.createElement("p");
    pNombre.textContent = `${data.nombre} ${data.apellido}`;
    div.appendChild(pNombre);

    // Microtexto
    const pMicrotexto = document.createElement("p");
    pMicrotexto.textContent = data.microtexto || ""; // muestra el mensaje del usuario
    div.appendChild(pMicrotexto);

    const btnAprobar = document.createElement("button");
    btnAprobar.textContent = "Aprobar";
    btnAprobar.dataset.id = docSnap.id;
    btnAprobar.className = "aprobar";

    const btnRechazar = document.createElement("button");
    btnRechazar.textContent = "Rechazar";
    btnRechazar.dataset.id = docSnap.id;
    btnRechazar.className = "rechazar";

    div.appendChild(btnAprobar);
    div.appendChild(btnRechazar);

    contenedorPendientes.appendChild(div);
  });
});

// Render aprobadas
onSnapshot(qAprobadas, snapshot => {
  contenedorAprobadas.innerHTML = "";
  if (snapshot.empty) {
    contenedorAprobadas.textContent = "No hay fotos aprobadas.";
    return;
  }

  snapshot.forEach(docSnap => {
    const data = docSnap.data();
    const div = document.createElement("div");
    div.className = "foto-item";

    div.appendChild(crearElementoMedia(data));

    const pNombre = document.createElement("p");
    pNombre.textContent = `${data.nombre} ${data.apellido}`;
    div.appendChild(pNombre);

    const pMicrotexto = document.createElement("p");
    pMicrotexto.textContent = data.microtexto || "";
    div.appendChild(pMicrotexto);

    const btnEliminar = document.createElement("button");
    btnEliminar.textContent = "Eliminar";
    btnEliminar.dataset.id = docSnap.id;
    btnEliminar.className = "eliminar";

    div.appendChild(btnEliminar);
    contenedorAprobadas.appendChild(div);
  });
});

// Manejo de botones
document.body.addEventListener('click', async e => {
  if (e.target.tagName === 'BUTTON') {
    const id = e.target.dataset.id;
    try {
      if (e.target.classList.contains('aprobar')) {
        await updateDoc(doc(db, "fotos", id), { estado: "aprobado" });
      } else if (e.target.classList.contains('rechazar') || e.target.classList.contains('eliminar')) {
        await deleteDoc(doc(db, "fotos", id));
      }
    } catch (error) {
      console.error("Error al actualizar/eliminar:", error);
    }
  }
});
