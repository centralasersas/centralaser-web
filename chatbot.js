/**
 * ============================================
 * CHATBOT CON IA - CORTE LÁSER INDUSTRIAL
 * Asistente virtual inteligente para asesoría
 * ============================================
 */

// Configuración de la IA
const AI_CONFIG = {
    // ✏️ [CONFIGURACIÓN API] - Agregar tu API key de OpenAI aquí
    // Si no tienes API key, el chatbot usará respuestas inteligentes predefinidas
    OPENAI_API_KEY: '', // Ejemplo: 'sk-...'
    OPENAI_API_URL: 'https://api.openai.com/v1/chat/completions',
    MODEL: 'gpt-3.5-turbo',
    
    // Contexto del asistente (alineado a ficha técnica HSG-C3015B / documentación de equipo)
    SYSTEM_PROMPT: `Eres el asistente virtual de CENTRALASER (Colombia), servicio B2B: corte láser industrial en metales y procesos de taller complementarios.

TALLER (además del corte láser):
- Doblado de láminas metálicas.
- Soldadura MIG, TIG y soldadura de punto.
- Pintura electrostática para acabado y protección.
Los alcances y tolerancias de estos procesos se confirman en cotización con plano; no inventes marcas de plegadora, soldadora u horno.

EQUIPO (HSG-C3015B):
- Fuente láser: fibra Raycus 3 kW (3000 W).
- Lámina: área de mecanizado 3048 × 1524 mm; carga máx. mesa ~800 kg; carrera eje Z 300 mm.
- Tubo/perfiles (eje rotativo): tubo redondo Ø aprox. 20–240 mm; cuadrado aprox. 20×20 hasta 240×240 mm; rectangulares y perfiles tipo L y U según rangos de ficha; longitud de barra útil orientativa 1000–6500 mm; carga tubo ~300 kg.
- Precisión declarada por fabricante: posicionamiento X/Y ±0,03 mm/m; repetibilidad ±0,03 mm (la tolerancia en pieza final también depende de material y geometría).
- Cinemática: velocidad máx. interpolada hasta 100 m/min; aceleración máx. 1,5 G.
- Software: control AlphaA; nesting HSGNEST para lámina; HSG TUBENEST para tubo según configuración.
- Gases de corte: instalación preparada para nitrógeno y oxígeno con altos niveles de pureza según especificación de máquina.

MATERIALES (espesores máx. orientativos en chapa, según tabla comercial del sitio):
- Acero al carbono hasta 20 mm; inoxidable hasta 10 mm; aluminio hasta 8 mm; latón hasta 6 mm; cobre hasta 3 mm.

CLIENTES: contratistas de acabados, fabricantes OEM de la Sabana, talleres con overflow de corte, adecuaciones corporativas. No estructura pesada ni piezas sueltas de aviso.

CONTACTO: WhatsApp +57 301 431 9209 (seguimiento); email comercial@centralaser.com y cotizaciones@centralaser.com; Instagram @centralaser. Dirección: Cl. 77 #28a-45, Barrios Unidos, Bogotá D.C. Cotización formal en PDF, 24 h hábiles.

Responde en español, tono profesional y claro. Si preguntan algo que no está en esta ficha, indica que un asesor lo confirma en cotización. Sé conciso.`
};

// Base de conocimiento para respuestas inteligentes (fallback) — datos alineados a ficha HSG-C3015B
const KNOWLEDGE_BASE = {
    keywords: {
        'tubo|tubos|perfil|perfiles|rotativo|barra|caño|canal|estructural': {
            response: `Sí: además de **lámina**, nuestra **Máquina láser** incluye **corte rotativo** para tubo y perfiles metálicos.

**Rangos orientativos (según ficha de equipo):**
• Tubo **redondo**: Ø aprox. **20–240 mm**
• Tubo **cuadrado**: aprox. **20×20 mm** hasta **240×240 mm**
• **Rectangulares** y perfiles tipo **L** y **U** dentro de los límites de la máquina
• **Longitud de barra** útil orientativa: aprox. **1000–6500 mm**
• **Carga** en tubo: alrededor de **300 kg**

El anidado y programación de tubo se apoyan en el ecosistema **HSG** (p. ej. **HSG TUBENEST** según configuración). Para tu geometría concreta, lo validamos en **cotización** con plano y material.`,
            followUp: '¿Puedes indicar forma del tubo (redondo/cuadrado), medidas y espesor?'
        },
        'doblado|plegado|plegar|soldadura|mig|tig|wig|punto|puntos|pintura electro|recubrimiento en polvo|pintura electrostática|polvo|acabado superficial': {
            response: `Además del **corte láser**, CENTRALASER ofrece en **taller**:

• **Doblado de láminas** — conformado de chapa según geometría del plano.
• **Soldadura MIG**, **TIG** y **soldadura de punto** — según tipo de junta y material.
• **Pintura electrostática** — capa uniforme curada en horno.

Todo se cotiza junto o por etapas; indique en el formulario el **alcance del proyecto** o detalle en **comentarios** (radios de doblado, norma de soldadura, color RAL, etc.).`,
            followUp: '¿Necesita paquete integral (corte + doblado + soldadura + pintura electrostática) o solo algunas etapas?'
        },
        'precio|coste|cotización|cuánto cuesta|presupuesto': {
            response: `Para una **cotización técnica** conviene tener:

• **Alcance**: solo corte, o también **doblado**, **soldadura** y/o **pintura electrostática**
• **Lámina o tubo** (perfil y dimensiones si aplica)
• **Material** y **espesor**
• **Cantidad** de piezas o metros lineales
• **Archivo** (DXF/DWG/PDF/AI) a escala **1:1** si aplica

En el formulario hay un campo **«Alcance del proyecto»**. El precio depende de procesos incluidos, material, espesor y volumen.`,
            followUp: '¿Ya tienes el DXF o un croquis con medidas?'
        },
        'material|materiales|qué materiales|inox|acero|aluminio': {
            response: `Trabajamos **solo metales**. Espesores **máximos orientativos en chapa** (según nuestra tabla de servicio):

🔹 **Acero al carbono**: hasta **20 mm**
🔹 **Acero inoxidable**: hasta **10 mm**
🔹 **Aluminio**: hasta **8 mm**
🔹 **Latón**: hasta **6 mm**
🔹 **Cobre**: hasta **3 mm**

El corte se hace con **fibra Raycus 3 kW** en plataforma **Máquina láser**. En **tubo**, el espesor y diámetro viables los confirma ingeniería según el perfil. ¿Qué material y formato necesitas?`,
            followUp: '¿Es pieza en lámina, tubo o ambos?'
        },
        'precisión|tolerancia|exactitud|repetibilidad': {
            response: `Según **especificaciones del fabricante** de nuestra máquina:

• **Precisión de posicionamiento** en X/Y: **±0,03 mm por metro**
• **Repetibilidad** en X/Y: **±0,03 mm**

La **tolerancia en pieza terminada** también depende del material, espesor, geometría y anclaje. Si tu dibujo exige márgenes concretos, indícalos en la cotización y los revisamos con producción.`,
            followUp: '¿Tienes tolerancias dimensionales en el plano?'
        },
        'tiempo|entrega|cuándo|plazo|urgente': {
            response: `El plazo depende de **complejidad**, **cantidad**, **material** y **carga de taller**.

**Referencia orientativa:**
• Proyectos simples: **2–3 días hábiles**
• Proyectos medianos: **5–7 días hábiles**
• Grandes series: según **volumen** (lo cotizamos con cronograma)

La primera respuesta con cotización la damos cuando el paquete de información está completo.`,
            followUp: '¿Tienes fecha límite de entrega?'
        },
        'archivo|formato|dxf|dwg|pdf|svg|ai': {
            response: `Aceptamos **DXF** (recomendado), **DWG**, **PDF**, **AI**, **SVG** y **EPS** según el formulario de la web.

**Buenas prácticas:**
• **Vectorial**, escala **1:1**
• Capas y contornos de corte claros
• Evitar solo imágenes raster si necesitas precisión

Para **tubo**, indica también sección, longitud y cantidad. Si el archivo no está listo, podemos orientarte qué datos mínimos enviar.`,
            followUp: '¿Tu archivo ya está en DXF o DWG?'
        },
        'máquina|equipo|tecnología|3000w|3000 w|raycus|hsg|c3015|fibra|nest|nesting|alpha': {
            response: `Operamos una **Máquina láser** (marca **HSG**), configuración profesional para **taller**:

⚡ **Fuente**: láser de fibra **Raycus 3 kW**
📐 **Mesa lámina**: **3048 × 1524 mm** · carga hasta **~800 kg** · **Z** = **300 mm**
🔄 **Tubo**: eje rotativo; rangos de Ø y longitud según ficha (consulta también la respuesta si escribes “tubo”)
📊 **Control**: software **AlphaA** · **HSGNEST** para optimizar **lámina** · **HSG TUBENEST** para **tubo** (según configuración)
🎯 **Precisión** declarada: **±0,03 mm/m** posicionamiento · **±0,03 mm** repetitiva
🚀 Hasta **100 m/min** interpolada · aceleración hasta **1,5 G**

Así combinamos **productividad**, **precisión** y **aprovechamiento de material**. El **taller** suma **doblado**, **soldadura MIG, TIG y soldadura de punto** y **pintura electrostática** bajo cotización.`,
            followUp: '¿Te interesa más lámina, tubo o servicios de taller?'
        },
        'mesa|área|tamaño|plancha|chapa|dimensiones máx': {
            response: `En **lámina plana**, el área de mecanizado útil de la **Máquina láser** es **3048 × 1524 mm** (aprox. 10 × 5 pies), con **carga máxima de mesa** alrededor de **800 kg**.

Si tu pieza o la chapa excede ese formato, podemos valorar **nested** en varias placas o **reorientar** cortes: lo vemos en cotización con tu DXF.`,
            followUp: '¿Cuánto mide tu chapa o pieza más grande?'
        },
        'proceso|paso a paso|cómo funciona|cómo pedir': {
            response: `Flujo estándar **CENTRALASER**:

**1.** Recibes/envías archivos y datos (material, espesor, cantidad, lámina o tubo).
**2.** Validación técnica y **cotización**.
**3.** **Corte láser** en **Máquina láser** y, si aplica, **doblado**, **soldadura** o **pintura electrostática**.
**4.** Control y **entrega** según alcance cotizado.

Atendemos **acabados de obra, series OEM y overflow industrial** en Bogotá y la Sabana. ¿En qué paso estás?`,
            followUp: '¿Ya tienes material definido y archivo?'
        },
        'hola|buenos días|buenas tardes|saludo|hey|buenas': {
            response: `Hola, soy el asistente de **CENTRALASER**. **Corte láser** con **Máquina láser** (fibra **3 kW**) en **lámina** y **tubo**, más **taller**: **doblado**, **soldadura MIG, TIG y soldadura de punto** y **pintura electrostática**.

Puedo orientarte en **equipo láser**, **procesos de taller**, **cotización conjunta** o **archivos y plazos**. ¿Qué necesitas?`,
            followUp: null
        },
        'contacto|teléfono|whatsapp|correo|email|instagram|redes|escribir': {
            response: `**Contacto CENTRALASER**

📞 **WhatsApp**: **+57 301 431 9209** (también desde el botón verde de la web)
📧 **Correo**: **comercial@centralaser.com** · **cotizaciones@centralaser.com**
📸 **Instagram**: **@centralaser** → https://www.instagram.com/centralaser/

También puedes usar el **formulario de cotización** en la página. **Ubicación**: **Cl. 77 #28a-45**, Barrios Unidos, **Bogotá D.C.** (mapa en la sección Contacto).`,
            followUp: '¿Prefieres el formulario (PDF en 24 h) o seguimiento por WhatsApp?'
        }
    },

    defaultResponses: [
        'CENTRALASER: **corte láser** (Máquina láser, fibra 3 kW) y **taller** — **doblado**, **soldadura MIG, TIG y soldadura de punto**, **pintura electrostática**. ¿Consulta por **láser**, **taller** o **cotización integral**?',
        'Indica si necesitas **solo corte** o también **doblado**, **soldadura** o **pintura electrostática**; con eso te digo qué datos enviar o uso del formulario (campo **Alcance del proyecto**).',
        'Si me dices **material**, **espesor** y **formato** (lámina/tubo), reviso encaje con el láser; para **soldadura o pintura electrostática**, un asesor afina en cotización con tu plano.',
        'Puedo resumir **Máquina láser**, **precisiones** de ficha, **servicios de taller** o **plazos**. ¿Qué tema prefieres?'
    ]
};

// Historial de conversación
let conversationHistory = [];

/**
 * Inicializar el chatbot
 */
function initChatbot() {
    const toggleBtn = document.getElementById('chatbot-toggle');
    const chatWindow = document.getElementById('chatbot-window');
    const chatForm = document.getElementById('chat-form');
    const chatInput = document.getElementById('chat-input');
    
    // Toggle del chat
    if (toggleBtn) {
        toggleBtn.addEventListener('click', () => {
            const isHidden = chatWindow.classList.contains('hidden');
            chatWindow.classList.toggle('hidden');
            
            // Actualizar aria-expanded
            toggleBtn.setAttribute('aria-expanded', !isHidden);
            
            const chatIcon = document.getElementById('chat-icon');
            const closeIcon = document.getElementById('close-icon');
            
            if (chatWindow.classList.contains('hidden')) {
                chatIcon.classList.remove('hidden');
                closeIcon.classList.add('hidden');
            } else {
                chatIcon.classList.add('hidden');
                closeIcon.classList.remove('hidden');
                chatInput.focus();
            }
        });
    }
    
    // Envío de mensajes
    if (chatForm) {
        chatForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const message = chatInput.value.trim();
            
            if (!message) return;
            
            // Agregar mensaje del usuario
            addMessage(message, 'user');
            chatInput.value = '';
            
            // Mostrar indicador de escritura
            showTypingIndicator();
            
            // Obtener respuesta de la IA
            const response = await getAIResponse(message);
            
            // Ocultar indicador y mostrar respuesta
            hideTypingIndicator();
            addMessage(response, 'bot');
        });
    }
    
    // Auto-scroll al final
    const messagesContainer = document.getElementById('chat-messages');
    if (messagesContainer) {
        const observer = new MutationObserver(() => {
            messagesContainer.scrollTop = messagesContainer.scrollHeight;
        });
        observer.observe(messagesContainer, { childList: true });
    }
}

/**
 * Obtener respuesta de la IA
 */
async function getAIResponse(userMessage) {
    // Agregar al historial
    conversationHistory.push({ role: 'user', content: userMessage });
    
    // Intentar usar OpenAI si está configurado
    if (AI_CONFIG.OPENAI_API_KEY) {
        try {
            return await getOpenAIResponse(userMessage);
        } catch (error) {
            console.error('Error con OpenAI:', error);
            // Fallback a respuestas inteligentes
        }
    }
    
    // Usar sistema de respuestas inteligentes
    return getIntelligentResponse(userMessage);
}

/**
 * Respuesta con OpenAI API
 */
async function getOpenAIResponse(userMessage) {
    const response = await fetch(AI_CONFIG.OPENAI_API_URL, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${AI_CONFIG.OPENAI_API_KEY}`
        },
        body: JSON.stringify({
            model: AI_CONFIG.MODEL,
            messages: [
                { role: 'system', content: AI_CONFIG.SYSTEM_PROMPT },
                ...conversationHistory.slice(-10) // Últimos 10 mensajes para contexto
            ],
            temperature: 0.7,
            max_tokens: 300
        })
    });
    
    if (!response.ok) {
        throw new Error('Error en la API');
    }
    
    const data = await response.json();
    const aiMessage = data.choices[0].message.content;
    
    // Agregar al historial
    conversationHistory.push({ role: 'assistant', content: aiMessage });
    
    return aiMessage;
}

/**
 * Respuesta inteligente basada en palabras clave
 */
function getIntelligentResponse(userMessage) {
    const message = userMessage.toLowerCase();
    
    // Buscar coincidencias en la base de conocimiento
    for (const [pattern, data] of Object.entries(KNOWLEDGE_BASE.keywords)) {
        const regex = new RegExp(pattern, 'i');
        if (regex.test(message)) {
            let response = data.response;
            
            // Agregar follow-up si existe
            if (data.followUp) {
                response += `\n\n${data.followUp}`;
            }
            
            conversationHistory.push({ role: 'assistant', content: response });
            return response;
        }
    }
    
    // Respuesta por defecto aleatoria
    const defaultResponse = KNOWLEDGE_BASE.defaultResponses[
        Math.floor(Math.random() * KNOWLEDGE_BASE.defaultResponses.length)
    ];
    
    conversationHistory.push({ role: 'assistant', content: defaultResponse });
    return defaultResponse;
}

/**
 * Agregar mensaje al chat
 */
function addMessage(message, sender) {
    const messagesContainer = document.getElementById('chat-messages');
    if (!messagesContainer) return;
    
    const messageDiv = document.createElement('div');
    messageDiv.className = `flex items-start space-x-2 ${sender === 'user' ? 'flex-row-reverse space-x-reverse' : ''}`;
    
    const avatar = sender === 'user' 
        ? `<div class="w-8 h-8 bg-gray-700 rounded-full flex items-center justify-center flex-shrink-0">
             <svg class="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
               <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
             </svg>
           </div>`
        : `<div class="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center flex-shrink-0">
             <svg class="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
               <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
             </svg>
           </div>`;
    
    const bgColor = sender === 'user' ? 'bg-blue-600' : 'bg-gray-800';
    const textAlign = sender === 'user' ? 'text-right' : 'text-left';
    
    // Formatear mensaje (soporte para markdown básico)
    const formattedMessage = formatMessage(message);
    
    messageDiv.innerHTML = `
        ${avatar}
        <div class="flex-1 ${textAlign}">
            <div class="${bgColor} rounded-lg p-3 text-sm inline-block max-w-[80%] ${sender === 'user' ? 'ml-auto' : ''}">
                ${formattedMessage}
            </div>
            <span class="text-xs text-gray-500 mt-1 block">${getCurrentTime()}</span>
        </div>
    `;
    
    messagesContainer.appendChild(messageDiv);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
}

/**
 * Formatear mensaje (markdown básico)
 */
function escapeHtml(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (char) {
        return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char];
    });
}

function formatMessage(message) {
    return escapeHtml(message)
        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
        .replace(/\*(.*?)\*/g, '<em>$1</em>')
        .replace(/\n/g, '<br>')
        .replace(/✅/g, '✅')
        .replace(/🔹/g, '🔹')
        .replace(/📋/g, '📋')
        .replace(/📊/g, '📊')
        .replace(/📦/g, '📦')
        .replace(/📅/g, '📅')
        .replace(/📞/g, '📞')
        .replace(/📧/g, '📧')
        .replace(/📍/g, '📍')
        .replace(/👋/g, '👋')
        .replace(/⚡/g, '⚡')
        .replace(/📐/g, '📐')
        .replace(/🎯/g, '🎯')
        .replace(/🚀/g, '🚀')
        .replace(/⚙️/g, '⚙️')
        .replace(/1️⃣/g, '1️⃣')
        .replace(/2️⃣/g, '2️⃣')
        .replace(/3️⃣/g, '3️⃣')
        .replace(/4️⃣/g, '4️⃣');
}

/**
 * Mostrar indicador de escritura
 */
function showTypingIndicator() {
    const indicator = document.getElementById('typing-indicator');
    if (indicator) {
        indicator.classList.remove('hidden');
    }
}

/**
 * Ocultar indicador de escritura
 */
function hideTypingIndicator() {
    const indicator = document.getElementById('typing-indicator');
    if (indicator) {
        indicator.classList.add('hidden');
    }
}

/**
 * Obtener hora actual formateada
 */
function getCurrentTime() {
    const now = new Date();
    return now.toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' });
}

// Inicializar cuando el DOM esté listo
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initChatbot);
} else {
    initChatbot();
}

