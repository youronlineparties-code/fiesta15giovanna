import { initializeApp } from "https://www.gstatic.com/firebasejs/9.22.1/firebase-app.js";
import { getFirestore, collection, addDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/9.22.1/firebase-firestore.js";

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

// Configuración Cloudinary
const cloudName = 'dj8xnta1m';
const unsignedUploadPreset = 'preset_publico';

const form = document.getElementById('photoForm');
const mensaje = document.getElementById('mensaje');
const boton = form.querySelector('button'); // botón de enviar

form.addEventListener('submit', async (e) => {
  e.preventDefault();

  const nombre = document.getElementById('nombre').value.trim();
  const apellido = document.getElementById('apellido').value.trim();
  const microtexto = document.getElementById('microtexto').value.trim();
  const archivo = document.getElementById('foto').files[0];
  const eventoId = "evento-15";

  if (!archivo) {
    mensaje.textContent = "Por favor selecciona una foto o video.";
    return;
  }

  try {
    // Cambiar estado inicial y forzar renderizado antes de subir
    boton.textContent = "Subiendo… no cierres la página";
    boton.disabled = true;
    mensaje.textContent = "";
    await new Promise(resolve => setTimeout(resolve, 50)); // fuerza que el navegador pinte el cambio

    const extension = archivo.name.split('.').pop().toLowerCase();
    const tipo = archivo.type.startsWith('video') ? 'video' : 'imagen';

    const formData = new FormData();
    formData.append('file', archivo);
    formData.append('upload_preset', unsignedUploadPreset);

    const endpoint = `https://api.cloudinary.com/v1_1/${cloudName}/auto/upload`;
    const res = await fetch(endpoint, { method:'POST', body: formData });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error?.message || "Error al subir archivo");

    // Guardar en Firebase
    await addDoc(collection(db, "fotos"), {
      nombre,
      apellido,
      microtexto,
      urlFoto: data.secure_url,
      estado: "pendiente",
      eventoId,
      tipo,
      extension,
      fechaSubida: serverTimestamp()
    });

    // Subida completada
    mensaje.textContent = "Archivo enviado para aprobación. ¡Gracias!";
    form.reset();
    boton.disabled = false;
    boton.textContent = "Enviar";          // vuelve a "Enviar"
    boton.classList.remove("enviado");     // quita clase 'enviado'

  } catch (error) {
    mensaje.textContent = "Error al subir el archivo: " + error.message;
    console.error(error);
    boton.disabled = false;
    boton.textContent = "Enviar";
  }
});
