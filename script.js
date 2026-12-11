// ==========================================
// CONFIGURACIÓN
// ==========================================
const URL_APPS_SCRIPT = "https://script.google.com/macros/s/AKfycbwxnY5WZQyGmZjCfmJStJ83nCZxSqiIfLUjMxL1MSNCOY4-BXWVFigE-_-Rpq1bbtwVdg/exec";
const ETAPA_ACTUAL = 4; // <-- ACTUALIZADO A 4 PARA LA GRAN FINAL

let datosCalendario = [];
let indiceOcc = 0;
let indiceOr = 0;

const equiposOccidentales = ["Pinar del Río", "Isla de la Juventud", "Mayabeque", "Artemisa", "Industriales", "Matanzas", "Cienfuegos", "Villa Clara"];
const equiposOrientales = ["Sancti Spíritus", "Ciego de Ávila", "Camagüey", "Las Tunas", "Holguín", "Granma", "Guantánamo", "Santiago de Cuba"];

const diccionarioLogos = {
    "Pinar del Río": "logopinardelrio.jpeg", "Isla de la Juventud": "logolaisladelajuventud.jpeg",
    "Mayabeque": "logomayabeque.jpeg", "Artemisa": "logoartemisa.jpeg",
    "Industriales": "logoindustriales.jpeg", "Matanzas": "logomatanzas.jpeg",
    "Cienfuegos": "logocienfuegos.jpeg", "Villa Clara": "logovillaclara.jpeg",
    "Sancti Spíritus": "logosanctispiritus.jpeg", "Ciego de Ávila": "logociegodeavila.jpeg",
    "Camagüey": "logocamaguey.jpeg", "Las Tunas": "logolastunas.jpeg",
    "Holguín": "logohuiglin.jpeg", "Granma": "logogranma.jpeg",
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
    
    cargarDatosDesdeCache();
    recuperarBorrador();
    renderizarZonas();
    gestionarEtapas();
    cargarDatosEnVivo();

    const btnGuardar = document.getElementById('btnGuardarPerfil');
    if (btnGuardar) btnGuardar.addEventListener('click', guardarPerfil);

    document.querySelectorAll('.victory-input').forEach(input => {
        input.addEventListener('input', guardarBorrador);
    });
};

function invitarAmigos() {
    const enlaceApp = "https://pedroalejandroexpositonapoles-sudo.github.io/pe-a-t2s1-web/"; 
    const mensaje = `¡Únete a la App oficial de la Peña T2S1! ⚾🔥 Haz tus pronósticos de los playoffs y compite por el primer lugar. Entra aquí: ${enlaceApp}`;
    
    window.open(`https://wa.me/?text=${encodeURIComponent(mensaje)}`, '_blank');
}

function compartirPosicion(nombre, puntos, posicion) {
    const mensaje = `¡Voy en la posición ${posicion} del Ranking de la Peña T2S1 con ${puntos} puntos! 🏆⚾ ¿Me puedes alcanzar?`;
    window.open(`https://wa.me/?text=${encodeURIComponent(mensaje)}`, '_blank');
}

function cargarDatosDesdeCache() {
    const cache = localStorage.getItem('cacheDatosPena');
    if (cache) {
        try {
            const data = JSON.parse(cache);
            procesarDatosEnPantalla(data);
        } catch(e) {
            console.log("No hay caché válida");
        }
    }
}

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
    if (URL_APPS_SCRIPT === "AQUI_PEGA_TU_URL_DE_GOOGLE_ACTUAL") { alert("⚠️ Falta configurar la URL."); return; }
    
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
        occ_repechaje_a: document.getElementById('occ_repechaje_a') ? document.getElementById('occ_repechaje_a').value : "-",
        occ_repechaje_b: document.getElementById('occ_repechaje_b') ? document.getElementById('occ_repechaje_b').value : "-",
        or_repechaje_a: document.getElementById('or_repechaje_a') ? document.getElementById('or_repechaje_a').value : "-",
        or_repechaje_b: document.getElementById('or_repechaje_b') ? document.getElementById('or_repechaje_b').value : "-",
        occ_final_a: document.getElementById('occ_final_a') ? document.getElementById('occ_final_a').value : "-",
        occ_final_b: document.getElementById('occ_final_b') ? document.getElementById('occ_final_b').value : "-",
        or_final_a: document.getElementById('or_final_a') ? document.getElementById('or_final_a').value : "-",
        or_final_b: document.getElementById('or_final_b') ? document.getElementById('or_final_b').value : "-",
        nacional_occ: document.getElementById('nacional_occ').value || "-",
        nacional_or: document.getElementById('nacional_or').value || "-",
        zona_occ: "-", zona_or: "-", campeon: "-", subcampeon: "-"
    };
    enviarAGoogle(datos);
}

function guardarZonas() {
    return alert("La votación de las zonas ha cerrado.");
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

function procesarDatosEnPantalla(data) {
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
        
        let celdaNombreHTML = user.Nombre;
        
        if (user.Nombre === nombreActual) {
            tr.style.backgroundColor = "#eef2f5";
            tr.style.fontWeight = "bold";
            
            celdaNombreHTML = `
                ${user.Nombre} (Tú)
                <button onclick="compartirPosicion('${user.Nombre}', ${user.Puntos || 0}, ${index + 1})" 
                    style="background: #25D366; color: white; border: none; border-radius: 4px; padding: 4px 8px; font-size: 0.7rem; margin-left: 5px; cursor: pointer; font-weight: normal;">
                    Compartir
                </button>
            `;
        }

        let medalla = (index + 1) + "°";
        if (index === 0) medalla = "🥇";
        if (index === 1) medalla = "🥈";
        if (index === 2) medalla = "🥉";

        tr.innerHTML = `
            <td style="font-size: 1.2rem; text-align: center;">${medalla}</td>
            <td>${celdaNombreHTML}</td>
            <td>${user.Equipo || '-'}</td>
            <td>${user.PJ || 0}</td>
            <td>${user.Ganadores || 0}</td>
            <td>${user.Exactos || 0}</td>
            <td style="color: var(--rojo-vibrante); font-weight: bold; font-size: 1.1rem;"><strong>${user.Puntos || 0}</strong></td>
        `;
        tbody.appendChild(tr);
    });
}

function cargarDatosEnVivo() {
    if (URL_APPS_SCRIPT === "AQUI_PEGA_TU_URL_DE_GOOGLE_ACTUAL") return;

    fetch(URL_APPS_SCRIPT)
    .then(response => response.json())
    .then(data => {
        localStorage.setItem('cacheDatosPena', JSON.stringify(data));
        procesarDatosEnPantalla(data);
    })
    .catch(error => {
        console.error("Error al cargar datos:", error);
    });
}

function cargarMisPredicciones() {
    const nombreActual = localStorage.getItem('nombrePenaT2S1');
    const contenedor = document.getElementById('contenedorMisPredicciones');

    if (!nombreActual) {
        contenedor.innerHTML = '<p style="text-align: center; color: red;">Debes guardar tu nombre en la pestaña de Inicio para ver tu historial.</p>';
        return;
    }

    contenedor.innerHTML = '<p style="text-align: center; color: #666;">Buscando tus predicciones...</p>';

    const cache = localStorage.getItem('cacheDatosPena');
    let data = null;

    if (cache) {
        try { data = JSON.parse(cache); } catch(e) {}
    }

    if (data && data.tabla) {
        mostrarHistorial(data.tabla, nombreActual, contenedor);
    } else {
        fetch(URL_APPS_SCRIPT)
        .then(response => response.json())
        .then(nuevosDatos => {
            localStorage.setItem('cacheDatosPena', JSON.stringify(nuevosDatos));
            mostrarHistorial(nuevosDatos.tabla, nombreActual, contenedor);
        })
        .catch(error => {
            contenedor.innerHTML = '<p style="text-align: center; color: red;">Error de conexión al cargar el historial.</p>';
        });
    }
}

function mostrarHistorial(tabla, nombreUsuario, contenedor) {
    const misFilas = tabla.filter(fila => fila.Nombre === nombreUsuario);

    if (misFilas.length === 0) {
        contenedor.innerHTML = '<p style="text-align: center; color: #666;">Aún no has enviado ninguna predicción.</p>';
        return;
    }

    let html = '<div style="display: flex; flex-direction: column; gap: 10px;">';
    
    misFilas.reverse().forEach(fila => {
        html += `
            <div style="background: #f9f9f9; border-left: 4px solid var(--azul-oscuro); padding: 15px; border-radius: 8px; border: 1px solid var(--borde);">
                <h4 style="color: var(--azul-oscuro); margin-top: 0; margin-bottom: 10px; border-bottom: 1px solid #ddd; padding-bottom: 5px;">
                    ${fila.Tipo || 'Predicción'}
                </h4>
                <p style="margin: 5px 0; font-size: 0.9rem;"><strong>Fecha:</strong> ${fila.Fecha || 'Sin fecha'}</p>
        `;

        if (fila.Tipo === 'Playoffs') {
            html += `
                <p style="margin: 5px 0; font-size: 0.9rem;"><strong>CF Occ:</strong> ${fila.Occ_1_2 || '-'} | <strong>CF Or:</strong> ${fila.Or_1_2 || '-'}</p>
                <p style="margin: 5px 0; font-size: 0.9rem;"><strong>Repe Occ:</strong> ${fila.Occ_Repechaje_A || '-'} | <strong>Repe Or:</strong> ${fila.Or_Repechaje_A || '-'}</p>
                <p style="margin: 5px 0; font-size: 0.9rem;"><strong>Final Occ:</strong> ${fila.Occ_Final_A || '-'} - ${fila.Occ_Final_B || '-'}</p>
                <p style="margin: 5px 0; font-size: 0.9rem;"><strong>Final Or:</strong> ${fila.Or_Final_A || '-'} - ${fila.Or_Final_B || '-'}</p>
                <p style="margin: 5px 0; font-size: 0.9rem;"><strong>Gran Final:</strong> ${fila.Nacional_Occ || '-'} - ${fila.Nacional_Or || '-'}</p>
            `;
        } else if (fila.Tipo === 'Zonas') {
            html += `
                <p style="margin: 5px 0; font-size: 0.9rem;"><strong>Occidente:</strong> ${fila.Zona_Occ || '-'}</p>
                <p style="margin: 5px 0; font-size: 0.9rem;"><strong>Oriente:</strong> ${fila.Zona_Or || '-'}</p>
            `;
        } else if (fila.Tipo === 'Bonus') {
            html += `
                <p style="margin: 5px 0; font-size: 0.9rem;"><strong>Campeón:</strong> ${fila.Campeon || '-'}</p>
                <p style="margin: 5px 0; font-size: 0.9rem;"><strong>Subcampeón:</strong> ${fila.Subcampeon || '-'}</p>
            `;
        }

        html += `</div>`;
    });

    html += '</div>';
    contenedor.innerHTML = html;
}
