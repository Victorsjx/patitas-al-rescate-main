// =========================================================================
// 1. BASE DE DATOS LOCAL SIMULADA (MOCK DATA)
// =========================================================================
const reportesRealTime = [
    {
        id: 1,
        titulo: "Gatito atrapado en árbol",
        estado: "Urgente",
        comuna: "Providencia",
        descripcion: "Gato joven no puede bajar desde hace 24 horas. Condell con Marín.",
        coords: [-33.4442, -70.6285],
        fecha: "Hace 10 min"
    },
    {
        id: 2,
        titulo: "Quiltro comunitario herido",
        estado: "Atención",
        comuna: "Santiago Centro",
        descripcion: "Perrito cojea de pata delantera, los vecinos le dan comida pero requiere revisión médica.",
        coords: [-33.4510, -70.6550],
        fecha: "Hace 1 hora"
    },
    {
        id: 3,
        titulo: "Luna busca una familia",
        estado: "adopcion",
        comuna: "Ñuñoa",
        descripcion: "Perrita de 7 meses, esterilizada, muy dócil y juguetona. Ideal para departamento.",
        coords: [-33.4620, -70.6050],
        fecha: "Ayer"
    },
    {
        id: 4,
        titulo: "Perrita abandonada paradero",
        estado: "Urgente",
        comuna: "La Florida",
        descripcion: "Perrita recién abandonada con sus cachorros en caja de cartón cerca de estación Vicuña Mackenna.",
        coords: [-33.5190, -70.5980],
        fecha: "Hace 5 min"
    }
];

// Instancia global de almacenamiento de marcadores de Leaflet para poder filtrarlos
let marcadoresActuales = [];
let chatIniciado = false; // Control de carga única del saludo

console.log("[Patitas al Rescate] Ecosistema cognitivo e interactivo cargado.");

// =========================================================================
// 2. INICIALIZACIÓN Y RENDERIZACIÓN DEL MAPA
// =========================================================================
const mapa = L.map('mapa-interactivo').setView([-33.4560, -70.6300], 11.5);

L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '© OpenStreetMap contributors'
}).addTo(mapa);

// Genera pines personalizados basados en colores lógicos
function obtenerIconoPorEstado(estado) {
    let color = "#15803d"; // verde adopción por defecto
    if (estado === "Urgente") color = "#ef4444"; // rojo
    if (estado === "Atención") color = "#eab308"; // amarillo

    return L.divIcon({
        className: 'custom-pin',
        html: `<div style="background-color: ${color}; width: 14px; height: 14px; border-radius: 50%; border: 2px solid white; box-shadow: 0 0 8px rgba(0,0,0,0.4);"></div>`,
        iconSize: [14, 14],
        iconAnchor: [7, 7]
    });
}

// Renderizar marcadores y lista lateral
function renderizarPlataforma(filtro = "todos") {
    // 1. Limpiar marcadores viejos del mapa
    marcadoresActuales.forEach(m => mapa.removeLayer(m));
    marcadoresActuales = [];

    const contenedorFeed = document.getElementById("rescates-container");
    const contadorElemento = document.getElementById("contador-rescates");
    
    let htmlFeed = "";
    let contadorCasos = 0;

    // 2. Filtrar y procesar la información
    reportesRealTime.forEach(reporte => {
        if (filtro !== "todos" && reporte.estado !== filtro) return;

        contadorCasos++;

        // Añadir pin al mapa
        const marker = L.marker(reporte.coords, { icon: obtenerIconoPorEstado(reporte.estado) })
            .addTo(mapa)
            .bindPopup(`
                <b style="color:white; font-size:14px;">${reporte.titulo}</b><br>
                <span style="color:#a1a1aa; font-size:11px;">📍 Comuna: ${reporte.comuna}</span><br>
                <p style="margin-top:6px; font-size:12px; color:#cbd5e1;">${reporte.descripcion}</p>
            `);
        
        marcadoresActuales.push(marker);

        // Generar etiqueta CSS visual para el feed lateral
        let tagClass = "green-t";
        let textoEstado = "En Adopción";
        if (reporte.estado === "Urgente") { tagClass = "red-t"; textoEstado = "🔴 Urgente"; }
        if (reporte.estado === "Atención") { tagClass = "orange-t"; textoEstado = "🟡 Atención"; }

        // Construir elemento HTML para la barra lateral
        htmlFeed += `
            <div class="item-feed" onclick="enfocarMarcador(${reporte.coords[0]}, ${reporte.coords[1]})">
                <div class="item-feed-header">
                    <h4>${reporte.titulo}</h4>
                    <span class="tag-feat ${tagClass}">${textoEstado}</span>
                </div>
                <p>${reporte.descripcion}</p>
                <div class="item-feed-meta">
                    <span>📍 ${reporte.comuna}</span>
                    <span>${reporte.fecha}</span>
                </div>
            </div>
        `;
    });

    // 3. Modificar la interfaz
    if (contadorElemento) contadorElemento.innerText = contadorCasos;
    
    if (contenedorFeed) {
        if (contadorCasos === 0) {
            contenedorFeed.innerHTML = `
                <div class="feed-vacio">
                    <p>🛰️ Sin reportes para este filtro.</p>
                </div>`;
        } else {
            contenedorFeed.innerHTML = htmlFeed;
        }
    }
}

// Mover el mapa al hacer clic en el feed lateral
function enfocarMarcador(lat, lng) {
    mapa.setView([lat, lng], 14, { animate: true, duration: 1 });
}

// Gestión visual de los botones de filtro sobre el mapa
function filtrarMapa(tipo) {
    document.querySelectorAll('.btn-filtro').forEach(b => b.classList.remove('active'));
    
    if(tipo === 'todos') document.getElementById('btn-filtro-todos').classList.add('active');
    if(tipo === 'Urgente') document.getElementById('btn-filtro-urgente').classList.add('active');
    if(tipo === 'Atención') document.getElementById('btn-filtro-atencion').classList.add('active');
    if(tipo === 'adopcion') document.getElementById('btn-filtro-adopcion').classList.add('active');

    renderizarPlataforma(tipo);
    window.location.hash = "mapa-seccion";
}

function mostrarTodosLosReportes() {
    filtrarMapa('todos');
}

// Carga inicial del mapa con los datos preestablecidos
renderizarPlataforma();

// =========================================================================
// 3. INTERACTIVIDAD DE VENTANAS MODALES (LOGIN / REGISTRO / FORMULARIOS)
// =========================================================================
function abrirModalLogin() {
    document.getElementById("modal-login").classList.add("open");
    cambiarVistaModal('login');
}

function abrirModalReporte() {
    document.getElementById("modal-reporte").classList.add("open");
}

function cerrarModales() {
    document.querySelectorAll(".modal-overlay").forEach(m => m.classList.remove("open"));
}

function cambiarVistaModal(seccion) {
    if (seccion === 'login') {
        document.getElementById("login-section").style.display = "block";
        document.getElementById("registro-section").style.display = "none";
    } else {
        document.getElementById("login-section").style.display = "none";
        document.getElementById("registro-section").style.display = "block";
    }
}

// Intercepción de Formularios (Simulación Funcional)
function manejarLogin(event) {
    event.preventDefault();
    alert("🔐 ¡Sesión iniciada correctamente en entorno de pruebas local!");
    cerrarModales();
    document.querySelector(".btn-login").innerText = "👋 Mi Perfil";
}

function manejarRegistro(event) {
    event.preventDefault();
    alert("🎉 ¡Registro completado! Bienvenido a la comunidad de Patitas al Rescate.");
    cerrarModales();
}

function crearNuevoReporte(event) {
    event.preventDefault();
    
    const titulo = document.getElementById("rep-titulo").value;
    const estado = document.getElementById("rep-estado").value;
    const comuna = document.getElementById("rep-comuna").value;
    const desc = document.getElementById("rep-desc").value;

    // Coordenadas base de Santiago descentralizadas aleatoriamente de forma sutil para simular geolocalización real
    const latBase = -33.4560 + (Math.random() - 0.5) * 0.1;
    const lngBase = -70.6300 + (Math.random() - 0.5) * 0.1;

    const nuevoReporte = {
        id: reportesRealTime.length + 1,
        titulo: titulo,
        estado: estado,
        comuna: comuna,
        descripcion: desc,
        coords: [latBase, lngBase],
        fecha: "Ahora mismo"
    };

    // Añadir el objeto al inicio de nuestro arreglo
    reportesRealTime.unshift(nuevoReporte);
    
    // Forzar redibujado de la plataforma completa
    renderizarPlataforma();
    cerrarModales();

    // Scroll automático e ir directo al mapa para ver el pin nuevo insertado
    window.location.hash = "mapa-seccion";
    enfocarMarcador(latBase, lngBase);
}

function irAInicio() {
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function abrirGuiaTenencia() {
    toggleChat();
    const inputChat = document.getElementById("chatbot-input");
    if(inputChat) {
        inputChat.value = "Háblame de la ley cholito";
        enviarMensajeUsuario();
    }
}

// =========================================================================
// 4. LÓGICA COGNITIVA DEL ASISTENTE IA PATITAS (CHATBOT)
// =========================================================================

// Evento para asegurar que las opciones carguen automáticamente al abrir la página web
document.addEventListener("DOMContentLoaded", () => {
    const contenedorMessages = document.getElementById("chatbot-messages");
    if (contenedorMessages) {
        mostrarSaludoConBotones();
        chatIniciado = true;
    }
});

function toggleChat() {
    const widget = document.getElementById("chatbot-widget");
    widget.classList.toggle("open");
    
    if (widget.classList.contains("open") && !chatIniciado) {
        mostrarSaludoConBotones();
        chatIniciado = true;
    }
}

// Inyectar el menú guiado por botones desde el segundo cero
function mostrarSaludoConBotones() {
    const contenedor = document.getElementById("chatbot-messages");
    if (!contenedor) return;

    contenedor.innerHTML = ""; 

    const saludo = document.createElement("div");
    saludo.className = "msg-bot";
    saludo.innerHTML = "¡Hola! 🐾 Soy tu <strong>Asistente Patitas 24/7</strong>.<br><br>Selecciona una de mis opciones guiadas o escribe tu consulta directamente abajo:";
    contenedor.appendChild(saludo);

    const menuBotones = document.createElement("div");
    menuBotones.style = "display: flex; flex-direction: column; gap: 6px; margin-top: 8px; width: 100%; max-width: 250px;";

    const opciones = [
        { texto: "🍖 Guía de Alimentación", clave: "alimentacion" },
        { texto: "🩺 Cuidados y Vacunas", clave: "vacunas" },
        { texto: "📜 Ley Cholito (Chile)", clave: "ley" }
    ];

    opciones.forEach(opc => {
        const btn = document.createElement("button");
        btn.innerText = opc.texto;
        btn.style = "background: #ffffff; border: 1px solid #15803d; color: #15803d; padding: 8px 12px; border-radius: 15px; text-align: left; font-size: 12px; cursor: pointer; font-weight: 500; transition: all 0.2s;";
        
        btn.onmouseenter = () => { btn.style.background = "#15803d"; btn.style.color = "#ffffff"; };
        btn.onmouseleave = () => { btn.style.background = "#ffffff"; btn.style.color = "#15803d"; };
        
        btn.onclick = () => seleccionarOpcionGuiada(opc.clave);
        menuBotones.appendChild(btn);
    });

    contenedor.appendChild(menuBotones);
    contenedor.scrollTop = contenedor.scrollHeight;
}

function seleccionarOpcionGuiada(clave) {
    let equivalenciaTexto = "";
    if (clave === 'alimentacion') equivalenciaTexto = "alimentacion";
    if (clave === 'vacunas') equivalenciaTexto = "vacunas";
    if (clave === 'ley') equivalenciaTexto = "ley cholito";

    renderizarMensaje("Consultando sobre: " + clave.toUpperCase(), 'user');

    setTimeout(() => {
        const respuestaIA = analizarMensaje(equivalenciaTexto);
        renderizarMensaje(respuestaIA, 'bot');
        
        const contenedor = document.getElementById("chatbot-messages");
        const linkVolver = document.createElement("div");
        linkVolver.innerHTML = `<span style="color: #15803d; font-size: 11px; cursor: pointer; text-decoration: underline; display: block; margin-top: 5px;">← Ver otras opciones</span>`;
        linkVolver.onclick = () => mostrarSaludoConBotones();
        contenedor.appendChild(linkVolver);
        contenedor.scrollTop = contenedor.scrollHeight;
    }, 400);
}

function evaluarEnter(event) {
    if (event.key === "Enter") enviarMensajeUsuario();
}

function enviarMensajeUsuario() {
    const input = document.getElementById("chatbot-input");
    const texto = input.value.trim();
    
    if (texto === "") return;

    renderizarMensaje(texto, 'user');
    input.value = "";

    setTimeout(() => {
        const respuestaIA = analizarMensaje(texto);
        renderizarMensaje(respuestaIA, 'bot');
    }, 550);
}

function renderizarMensaje(texto, remitente) {
    const contenedor = document.getElementById("chatbot-messages");
    if (!contenedor) return;
    
    const globo = document.createElement("div");
    globo.className = remitente === 'user' ? 'msg-user' : 'msg-bot';
    globo.innerHTML = texto;
    
    contenedor.appendChild(globo);
    contenedor.scrollTop = contenedor.scrollHeight;
}

function analizarMensaje(mensaje) {
    const msg = mensaje.toLowerCase();

    if (msg.includes("hola") || msg.includes("buenos") || msg.includes("buenas")) {
        return "¡Hola! 🐾 ¿Cómo te puedo asistir hoy? Pregúntame sobre alimentación, cuidados médicos o detalles de la Ley Cholito.";
    }
    if (msg.includes("alimentacion") || msg.includes("comida") || msg.includes("comer") || msg.includes("alimento")) {
        return "🍖 <strong>Guía de Alimentación Responsable:</strong><br><br>" +
               "• <strong>Cachorros:</strong> Pellet de crecimiento alto en proteínas, de 3 a 4 veces al día.<br>" +
               "• <strong>Adultos:</strong> Dos porciones reguladas en base a su peso corporal diario.<br>" +
               "• <strong>Tóxicos letales:</strong> Prohibido chocolate, uvas, cebolla, ajo y huesos cocidos.";
    }
    if (msg.includes("cuidado") || msg.includes("salud") || msg.includes("vacuna") || msg.includes("veterinario")) {
        return "🩺 <strong>Cuidados y Salud Preventiva:</strong><br><br>" +
               "• <strong>Perros:</strong> Vacuna Óctuple/Séxtuple y Antirrábica de forma anual.<br>" +
               "• <strong>Gatos:</strong> Vacuna Triple Felina y Antirrábica.<br>" +
               "• <strong>Parásitos:</strong> Control de pulgas de forma mensual y desparasitación interna cada 3 meses.";
    }
    if (msg.includes("tenencia") || msg.includes("ley") || msg.includes("cholito") || msg.includes("legal")) {
        return "📜 <strong>Ley de Tenencia Responsable (Ley Cholito en Chile):</strong><br><br>" +
               "• <strong>Identificación:</strong> Obligatorio implantar microchip e inscribirlo en el Registro Nacional antes de los 6 meses.<br>" +
               "• <strong>Obligaciones:</strong> Proveer alimento, albergue y buen trato. El dueño responde por daños civiles.<br>" +
               "• <strong>Delito:</strong> El abandono y el maltrato físico se castigan con multas severas y cárcel.";
    }
    if (msg.includes("gracias") || msg.includes("adios") || msg.includes("chao") || msg.includes("excelente")) {
        return "¡Un placer ayudarte! Proteger a quienes no tienen voz es tarea de todos. ¡Hasta luego! 🐾❤️";
    }

    return "🤖 No logré comprender del todo tu consulta. Intenta con palabras clave específicas como: <strong>'alimentación'</strong>, <strong>'vacunas'</strong> o <strong>'ley cholito'</strong>.";
}
