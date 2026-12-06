// ==========================================
// CONFIGURACIÓN
// ==========================================
const URL_APPS_SCRIPT = "https://script.google.com/macros/s/AKfycbxaUD8-rTKLcFWmWL6SqkmiEx8ucKAjMXTMnRfuvwez-9Yr7fVDk-JIkw0DJPmt-rnZfQ/exec"; 
const ETAPA_ACTUAL = 2; 

// Variables globales para el calendario
let datosCalendario = [];
let indiceOcc = 0;
let indiceOr = 0;

const equiposOccidentales = ["Pinar del Río", "Isla de la Juventud", "Mayabeque", "Artemisa", "Industriales", "Matanzas", "Cienfuegos", "Villa Clara"];
const equiposOrientales = ["Sancti Spíritus", "Ciego de Ávila", "Camagüey", "Las Tunas", "Holguín", "Granma", "Guantánamo", "Santiago de Cuba"];

// Diccionario de logos para el marcador en vivo
const diccionarioLogos = {
    "Pinar del Río": "logopinardelrio.jpeg", "Isla de la Juventud": "logolaisladelajuventud.jpeg",
    "Mayabeque": "logomayabeque.jpeg", "Artemisa": "logoartemisa.jpeg",
    "Industriales": "logoindustriales.jpeg", "Matanzas": "logomatanzas.jpeg",
    "Cienfuegos": "logocienfuegos.jpeg", "Villa Clara": "logovillaclara.jpeg",
    "Sancti Spíritus": "logosanctispiritus.jpeg", "Ciego de Ávila": "logociegodeavila.jpeg",
    "Camagüey": "logocamaguey.jpeg", "Las Tunas": "logolastunas.jpeg",
    "Holguín": "logoholguin.jpeg", "Granma": "logogranma.jpeg",
    "Guantánamo": "logoguantanamo.jpeg", "Santiago de Cuba": "logosantiagodecuba.jpeg"
};

function cambiarPestana(idPestana, boton) {
    const pestanas = document.querySelectorAll('.tab-content');
    pestanas.forEach(p => p.classList.remove('active'));
    const botones = document.querySelectorAll('.nav-btn');
    botones.forEach(b => b.classList.remove('active'));
    document.getElementById(idPestana).classList.add('active');
    boton.classList.add('active');
}

window.onload = function() {
    const nombreGuardado = localStorage.getItem('nombrePenaT2S1');
    const equipoGuardado = localStorage.getItem('equipoPenaT2S1');
    
    if (nombreGuardado) {
        document.getElementById('userName').value = nombreGuardado;
        document.getElementById('saludo').textContent = `Hola, ${nombreGuardado}!`;
        if (equipoGuardado) document.getElementById('equipoFavorito').value = equipoGuardado;
    }
    
    recuperarBorrador();
    renderizarZonas();
    cargarDatosEnVivo();
    gestionarEtapas();

    const btnGuardar = document.getElementById('btnGuardarPerfil');
    if (btnGuardar) btnGuardar.addEventListener('click', guardarPerfil);

    document.querySelectorAll('.victory-input').forEach(input => {
        input.addEventListener('input', guardarBorrador);
    });
};

// --- LÓGICA DEL CALENDARIO ---
function cambiarDia(direccion, zona) {
    const partidosZona = datosCalendario.filter(p => p.Zona === zona);
    if (partidosZona.length === 0) return;

    if (zona === 'Occidente') {
        indiceOcc += direccion;
        if (indiceOcc < 0) indiceOcc = 0;
        if (indiceOcc >= partidosZona.length) indiceOcc = partidosZona.length - 1;
        dibujarMarcador(partidosZona[indiceOcc], 'Occidente');
    } else {
        indiceOr += direccion;
        if (indiceOr < 0) indiceOr = 0;
        if (indiceOr >= partidosZona.length) indiceOr = partidosZona.length - 1;
        dibujarMarcador(partidosZona[indiceOr], 'Oriente');
    }
}

function dibujarMarcador(partido, zona) {
    const contenedor = document.getElementById(`match-${zona.toLowerCase()}`);
    if (!contenedor) return;

    const logoA = diccionarioLogos[partido.EquipoA] || 'logo.jpeg';
    const logoB = diccionarioLogos[partido.EquipoB] || 'logo.jpeg';

    const scoreA = parseInt(partido.ScoreA);
    const scoreB = parseInt(partido.ScoreB);
    const ganaA = scoreA > scoreB ? 'winner-highlight' : '';
    const ganaB = scoreB > scoreA ? 'winner-highlight' : '';

    contenedor.innerHTML = `
        <span class="match-fase">${partido.Fecha} - ${partido.Fase}</span>
        <div class="match-teams-live">
            <div class="team-live">
                <img src="${logoA}" alt="${partido.EquipoA}">
                <span>${partido.EquipoA.substring(0,3).toUpperCase()}</span>
            </div>
            <div class="score-live">
                <span class="${ganaA}">${scoreA}</span> - <span class="${ganaB}">${scoreB}</span>
            </div>
            <div class="team-live">
                <img src="${logoB}" alt="${partido.EquipoB}">
                <span>${partido.EquipoB.substring(0,3).toUpperCase()}</span>
            </div>
        </div>
    `;
}

// --- RESTO DE FUNCIONES (Borrador, Perfil, Guardar, etc.) ---
function guardarBorrador() {
    const borrador = {};
    document.querySelectorAll('.victory-input').forEach(input => {
        if (input.value) borrador[input.id] = input.value;
    });
    localStorage.setItem('borradorPenaT2S1', JSON.stringify(borrador));
}

function recuperarBorrador() {
    const borradorGuardado = localStorage.getItem('borradorPenaT2S1');
    if (borradorGuardado) {
        const borrador = JSON.parse(borradorGuardado);
        for (const [id, valor] of Object.entries(borrador)) {
            const input = document.getElementById(id);
            if (input) input.value = valor;
        }
    }
}

function gestionarEtapas() {
    for (let i = 1; i <= 4; i++) {
        const etapaDiv = document.getElementById(`etapa-${i}`);
        if (!etapaDiv) continue;
        const btnEtapa = etapaDiv.querySelector('.btn-etapa');
        if (i <= ETAPA_ACTUAL) {
            etapaDiv.classList.remove('locked-stage');
            const lockMsg = etapaDiv.querySelector('.lock-message');
            if(lockMsg) lockMsg.style.display = 'none';
            etapaDiv.querySelectorAll('input').forEach(inp => inp.disabled = false);
            if(btnEtapa) btnEtapa.disabled = false;
            const roundBlock = etapaDiv.querySelector('.round-block');
            if(roundBlock) roundBlock.style.opacity = '1';
        } else {
            etapaDiv.classList.add('locked-stage');
            const lockMsg = etapaDiv.querySelector('.lock-message');
            if(lockMsg) lockMsg.style.display = 'block';
            etapaDiv.querySelectorAll('input').forEach(inp => inp.disabled = true);
            if(btnEtapa) btnEtapa.disabled = true;
            const roundBlock = etapaDiv.querySelector('.round-block');
            if(roundBlock) roundBlock.style.opacity = '0.5';
        }
    }
}

function guardarPerfil() {
    const nombre = document.getElementById('userName').value.trim();
    const equipo = document.getElementById('equipoFavorito').value;
    if (nombre === "") { alert("Por favor, ingresa tu nombre."); return; }
    if (equipo === "") { alert("Por favor, selecciona tu equipo favorito."); return; }
    localStorage.setItem('nombrePenaT2S1', nombre);
    localStorage.setItem('equipoPenaT2S1', equipo);
    document.getElementById('saludo').textContent = `Hola, ${nombre}! Tu equipo es ${equipo}.`;
    alert(`¡Perfil guardado! Bienvenido, ${nombre} (Fan de ${equipo}).`);
    cargarDatosEnVivo();
}

function enviarAGoogle(datos) {
    if (URL_APPS_SCRIPT === "URL_GOOGLE_AQUI") { alert("⚠️ Falta configurar la URL."); return; }
    
    fetch(URL_APPS_SCRIPT, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain' },
        body: JSON.stringify(datos)
    })
    .then(response => response.text())
    .then(text => {
        try {
            const res = JSON.parse(text);
            if (res.result === "success") {
                alert("¡Guardado exitosamente!");
                localStorage.removeItem('borradorPenaT2S1'); 
                cargarDatosEnVivo();
            } else {
                alert("Hubo un error al guardar.");
            }
        } catch(e) {
            alert("¡Guardado exitosamente!");
            localStorage.removeItem('borradorPenaT2S1');
            cargarDatosEnVivo();
        }
    })
    .catch(error => {
        console.error('Error:', error);
        alert("Error de conexión. Revisa tu internet.");
    });
}

function guardarPronosticosPlayoffs() {
    const nombre = localStorage.getItem('nombrePenaT2S1');
    const equipo = localStorage.getItem('equipoPenaT2S1');
    if (!nombre) { alert("Primero guarda tu nombre en la pestaña de Inicio."); return; }

    const datos = {
        nombre: nombre, equipo: equipo || "Sin equipo", tipo: "Playoffs",
        occ_1_2: document.getElementById('occ_1_vs_2') ? document.getElementById('occ_1_vs_2').value : "-",
        occ_2_vs_1: document.getElementById('occ_2_vs_1') ? document.getElementById('occ_2_vs_1').value : "-",
        occ_3_4: document.getElementById('occ_3_vs_4') ? document.getElementById('occ_3_vs_4').value : "-",
        occ_4_vs_3: document.getElementById('occ_4_vs_3') ? document.getElementById('occ_4_vs_3').value : "-",
        or_1_2: document.getElementById('or_1_vs_2') ? document.getElementById('or_1_vs_2').value : "-",
        or_2_vs_1: document.getElementById('or_2_vs_1') ? document.getElementById('or_2_vs_1').value : "-",
        or_3_4: document.getElementById('or_3_vs_4') ? document.getElementById('or_3_vs_4').value : "-",
        or_4_vs_3: document.getElementById('or_4_vs_3') ? document.getElementById('or_4_vs_3').value : "-",
        occ_repechaje_a: document.getElementById('occ_repechaje_a').value || "-",
        occ_repechaje_b: document.getElementById('occ_repechaje_b').value || "-",
        or_repechaje_a: document.getElementById('or_repechaje_a').value || "-",
        or_repechaje_b: document.getElementById('or_repechaje_b').value || "-",
        occ_final_a: document.getElementById('occ_final_a') ? document.getElementById('occ_final_a').value : "-",
        occ_final_b: document.getElementById('occ_final_b') ? document.getElementById('occ_final_b').value : "-",
        or_final_a: document.getElementById('or_final_a') ? document.getElementById('or_final_a').value : "-",
        or_final_b: document.getElementById('or_final_b') ? document.getElementById('or_final_b').value : "-",
        nacional_occ: document.getElementById('nacional_occ') ? document.getElementById('nacional_occ').value : "-",
        nacional_or: document.getElementById('nacional_or') ? document.getElementById('nacional_or').value : "-",
        zona_occ: "-", zona_or: "-", campeon: "-", subcampeon: "-"
    };
    enviarAGoogle(datos);
}

function guardarZonas() {
    const nombre = localStorage.getItem('nombrePenaT2S1');
    const equipo = localStorage.getItem('equipoPenaT2S1');
    if (!nombre) { alert("Primero guarda tu nombre en la pestaña de Inicio."); return; }

    const ordenOcc = [...document.querySelectorAll('#zona-occidental li')].map(li => li.textContent).join(" > ");
    const ordenOr = [...document.querySelectorAll('#zona-oriental li')].map(li => li.textContent).join(" > ");

    const datos = {
        nombre: nombre, equipo: equipo || "Sin equipo", tipo: "Zonas",
        occ_1_2: "-", occ_2_vs_1: "-", occ_3_4: "-", occ_4_vs_3: "-",
        or_1_2: "-", or_2_vs_1: "-", or_3_4: "-", or_4_vs_3: "-",
        occ_repechaje_a: "-", occ_repechaje_b: "-", or_repechaje_a: "-", or_repechaje_b: "-",
        occ_final_a: "-", occ_final_b: "-", or_final_a: "-", or_final_b: "-",
        nacional_occ: "-", nacional_or: "-",
        zona_occ: ordenOcc, zona_or: ordenOr,
        campeon: "-", subcampeon: "-"
    };
    enviarAGoogle(datos);
}

function guardarBonus() {
    const nombre = localStorage.getItem('nombrePenaT2S1');
    const equipo = localStorage.getItem('equipoPenaT2S1');
    if (!nombre) { alert("Primero guarda tu nombre en la pestaña de Inicio."); return; }
    
    const campeon = document.getElementById('campeonSelect').value;
    const subcampeon = document.getElementById('subcampeonSelect').value;

    if (!campeon || !subcampeon) { alert("Debes seleccionar Campeón y Subcampeón."); return; }
    if (campeon === subcampeon) { alert("El Campeón y el Subcampeón no pueden ser el mismo equipo."); return; }

    const datos = {
        nombre: nombre, equipo: equipo || "Sin equipo", tipo: "Bonus",
        occ_1_2: "-", occ_2_vs_1: "-", occ_3_4: "-", occ_4_vs_3: "-",
        or_1_2: "-", or_2_vs_1: "-", or_3_4: "-", or_4_vs_3: "-",
        occ_repechaje_a: "-", occ_repechaje_b: "-", or_repechaje_a: "-", or_repechaje_b: "-",
        occ_final_a: "-", occ_final_b: "-", or_final_a: "-", or_final_b: "-",
        nacional_occ: "-", nacional_or: "-",
        zona_occ: "-", zona_or: "-",
        campeon: campeon, subcampeon: subcampeon
    };
    enviarAGoogle(datos);
}

function renderizarZonas() {
    const zonaOcc = document.getElementById('zona-occidental');
    const zonaOr = document.getElementById('zona-oriental');
    if(!zonaOcc || !zonaOr) return;
    zonaOcc.innerHTML = ''; zonaOr.innerHTML = '';

    equiposOccidentales.forEach(eq => {
        const li = document.createElement('li');
        li.draggable = true; li.textContent = eq;
        configurarDrag(li); zonaOcc.appendChild(li);
    });

    equiposOrientales.forEach(eq => {
        const li = document.createElement('li');
        li.draggable = true; li.textContent = eq;
        configurarDrag(li); zonaOr.appendChild(li);
    });
}

function configurarDrag(elemento) {
    elemento.addEventListener('dragstart', () => elemento.classList.add('dragging'));
    elemento.addEventListener('dragend', () => elemento.classList.remove('dragging'));
}

document.addEventListener('dragover', e => {
    e.preventDefault();
    const lista = e.target.closest('.drag-list');
    if (!lista) return;
    const dragging = document.querySelector('.dragging');
    if (!dragging) return;
    const afterElement = getDragAfterElement(lista, e.clientY);
    if (afterElement == null) { lista.appendChild(dragging); } 
    else { lista.insertBefore(dragging, afterElement); }
});

function getDragAfterElement(container, y) {
    const draggableElements = [...container.querySelectorAll('li:not(.dragging)')];
    return draggableElements.reduce((closest, child) => {
        const box = child.getBoundingClientRect();
        const offset = y - box.top - box.height / 2;
        if (offset < 0 && offset > closest.offset) { return { offset: offset, element: child }; } 
        else { return closest; }
    }, { offset: Number.NEGATIVE_INFINITY }).element;
}

function cargarDatosEnVivo() {
    if (URL_APPS_SCRIPT === "URL_GOOGLE_AQUI") return;

    fetch(URL_APPS_SCRIPT)
    .then(response => response.json())
    .then(data => {
        // 1. Calendario
        datosCalendario = data.calendario || [];
        if (datosCalendario.length > 0) {
            const occ = datosCalendario.filter(p => p.Zona === 'Occidente');
            const or = datosCalendario.filter(p => p.Zona === 'Oriente');
            
            if (occ.length > 0) {
                indiceOcc = occ.length - 1;
                dibujarMarcador(occ[indiceOcc], 'Occidente');
            }
            if (or.length > 0) {
                indiceOr = or.length - 1;
                dibujarMarcador(or[indiceOr], 'Oriente');
            }
        }

        // 2. Noticias
        const contenedorNoticias = document.getElementById('contenedorNoticias');
        const listaNoticias = data.noticias || [];
        if (listaNoticias.length === 0) {
            contenedorNoticias.innerHTML = '<p style="color: #666; font-style: italic;">No hay noticias.</p>';
        } else {
            contenedorNoticias.innerHTML = '';
            listaNoticias.reverse().forEach(noticia => {
                contenedorNoticias.innerHTML += `
                    <div style="background: #f9f9f9; border-left: 4px solid var(--rojo-vibrante); padding: 10px; margin-bottom: 10px; border-radius: 4px;">
                        <small style="color: #888;">${noticia.Fecha || ''}</small>
                        <h4 style="color: var(--azul-oscuro); margin: 5px 0;">${noticia.Titulo || 'Sin título'}</h4>
                        <p style="margin: 0; font-size: 0.9rem;">${noticia.Mensaje || ''}</p>
                    </div>
                `;
            });
        }

        // 3. Tabla
        const tbody = document.getElementById('leaderboard-body');
        const usuariosReales = data.tabla.filter(user => user.Nombre && user.Nombre !== "");
        if (usuariosReales.length === 0) {
            tbody.innerHTML = '<tr><td colspan="7" style="text-align: center;">Sin puntuaciones.</td></tr>';
            return;
        }
        usuariosReales.sort((a, b) => (parseFloat(b.Puntos) || 0) - (parseFloat(a.Puntos) || 0));
        tbody.innerHTML = '';
        const nombreActual = localStorage.getItem('nombrePenaT2S1');
        usuariosReales.forEach((user, index) => {
            const tr = document.createElement('tr');
            if (user.Nombre === nombreActual) {
                tr.style.backgroundColor = "#eef2f5";
                tr.style.fontWeight = "bold";
            }
            let medalla = (index + 1) + "°";
            if (index === 0) medalla = "🥇";
            if (index === 1) medalla = "🥈";
            if (index === 2) medalla = "🥉";

            tr.innerHTML = `
                <td style="font-size: 1.2rem; text-align: center;">${medalla}</td>
                <td>${user.Nombre} ${user.Nombre === nombreActual ? '(Tú)' : ''}</td>
                <td>${user.Equipo || '-'}</td>
                <td>${user.PJ || 0}</td>
                <td>${user.Ganadores || 0}</td>
                <td>${user.Exactos || 0}</td>
                <td style="color: var(--rojo-vibrante); font-weight: bold; font-size: 1.1rem;"><strong>${user.Puntos || 0}</strong></td>
            `;
            tbody.appendChild(tr);
        });
    })
    .catch(error => {
        console.error("Error al cargar datos:", error);
        document.getElementById('contenedorNoticias').innerHTML = '<p style="color: red;">Error al cargar datos.</p>';
    });
}
