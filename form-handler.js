/**
 * ============================================
 * MANEJO DE FORMULARIO DE COTIZACIÓN
 * Envío por WhatsApp con datos del formulario
 * ============================================
 */

document.addEventListener('DOMContentLoaded', function() {
    const WHATSAPP_NUMBER = '573014319209';
    const form = document.getElementById('cotizacion-form');
    const formMessage = document.getElementById('form-message');
    const submitBtn = document.getElementById('submit-btn');
    const submitText = document.getElementById('submit-text');
    const submitLoading = document.getElementById('submit-loading');

    if (!form) return;

    const fileUploadArea = document.getElementById('file-upload-area');
    const archivoInput = document.getElementById('archivo');
    const fileList = document.getElementById('file-list');

    if (fileUploadArea && archivoInput) {
        fileUploadArea.addEventListener('click', function(e) {
            if (e.target !== archivoInput && e.target.tagName !== 'BUTTON') {
                archivoInput.click();
            }
        });

        fileUploadArea.addEventListener('dragover', function(e) {
            e.preventDefault();
            fileUploadArea.classList.add('border-blue-500', 'bg-blue-900/20');
        });

        fileUploadArea.addEventListener('dragleave', function(e) {
            e.preventDefault();
            fileUploadArea.classList.remove('border-blue-500', 'bg-blue-900/20');
        });

        fileUploadArea.addEventListener('drop', function(e) {
            e.preventDefault();
            fileUploadArea.classList.remove('border-blue-500', 'bg-blue-900/20');

            const files = e.dataTransfer.files;
            if (files.length > 0) {
                archivoInput.files = files;
                updateFileList();
            }
        });

        archivoInput.addEventListener('change', function() {
            updateFileList();
        });
    }

    function updateFileList() {
        if (!fileList) return;

        const files = archivoInput.files;
        fileList.innerHTML = '';

        if (files.length === 0) return;

        for (let i = 0; i < files.length; i++) {
            const file = files[i];
            const fileSizeMB = (file.size / (1024 * 1024)).toFixed(2);

            if (file.size > 10 * 1024 * 1024) {
                showMessage(`El archivo "${file.name}" excede el tamaño máximo de 10 MB.`, 'error');
                continue;
            }

            const fileItem = document.createElement('div');
            fileItem.className = 'flex items-center justify-between bg-gray-700 rounded-lg p-3 mb-2';
            fileItem.innerHTML = `
                <div class="flex items-center space-x-3 flex-1">
                    <svg class="w-5 h-5 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    <div class="flex-1 min-w-0">
                        <p class="text-sm text-white truncate">${file.name}</p>
                        <p class="text-xs text-gray-400">${fileSizeMB} MB</p>
                    </div>
                </div>
                <button type="button" class="ml-2 text-red-400 hover:text-red-300" onclick="removeFile(${i})">
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                </button>
            `;
            fileList.appendChild(fileItem);
        }
    }

    window.removeFile = function(index) {
        const dt = new DataTransfer();
        const files = archivoInput.files;

        for (let i = 0; i < files.length; i++) {
            if (i !== index) {
                dt.items.add(files[i]);
            }
        }

        archivoInput.files = dt.files;
        updateFileList();
    };

    const ALCANCE_LABELS = {
        'solo-corte': 'Solo corte láser',
        'corte-doblado': 'Corte + doblado de láminas',
        'corte-soldadura': 'Corte + soldadura (MIG / TIG / soldadura de punto)',
        'corte-pintura': 'Corte + pintura electrostática',
        'integral': 'Paquete integral (corte + doblado + soldadura + pintura electrostática)',
        'otro': 'Otro (detalle en comentarios)'
    };

    const MATERIAL_LABELS = {
        'acero-suave': 'Acero al carbono (hasta 20mm)',
        'acero-inoxidable': 'Acero inoxidable (hasta 10mm)',
        'aluminio': 'Aluminio (hasta 8mm)',
        'laton': 'Latón (hasta 6mm)',
        'cobre': 'Cobre (hasta 3mm)'
    };

    function buildWhatsAppMessage(formData, archivos) {
        let message = 'Hola CENTRALASER, quiero solicitar una cotización:\n\n';
        message += '*INFORMACIÓN DEL CLIENTE*\n';
        message += `• Nombre: ${formData.nombre}\n`;
        message += `• Empresa: ${formData.empresa}\n`;
        message += `• Email: ${formData.email}\n`;
        message += `• Teléfono: ${formData.telefono}\n\n`;
        message += '*DETALLES DEL PROYECTO*\n';
        message += `• Alcance: ${formData.alcanceTexto || 'No especificado'}\n`;
        message += `• Material: ${formData.materialTexto || 'No especificado'}\n`;
        message += `• Espesor: ${formData.espesor ? formData.espesor + ' mm' : 'No especificado'}\n`;
        message += `• Cantidad: ${formData.cantidad ? formData.cantidad + ' piezas' : 'No especificado'}\n\n`;
        message += '*Comentarios técnicos:*\n';
        message += `${formData.comentarios || 'Sin comentarios adicionales'}\n`;

        if (archivos.length > 0) {
            message += '\n*Archivos de diseño mencionados:*\n';
            for (let i = 0; i < archivos.length; i++) {
                const file = archivos[i];
                const fileSizeMB = (file.size / (1024 * 1024)).toFixed(2);
                message += `• ${file.name} (${fileSizeMB} MB)\n`;
            }
            message += '\n_Nota: WhatsApp no adjunta estos archivos automáticamente; los envío a continuación o por este chat._\n';
        }

        message += `\nFecha: ${formData.fecha}`;
        return message;
    }

    form.addEventListener('submit', function(e) {
        e.preventDefault();

        formMessage.classList.add('hidden');

        const nombre = document.getElementById('nombre').value.trim();
        const empresa = document.getElementById('empresa').value.trim();
        const email = document.getElementById('email').value.trim();
        const telefono = document.getElementById('telefono').value.trim();

        if (!nombre || !empresa || !email || !telefono) {
            showMessage('Por favor, complete todos los campos requeridos.', 'error');
            return;
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            showMessage('Por favor, ingrese un email válido.', 'error');
            return;
        }

        submitBtn.disabled = true;
        submitText.classList.add('hidden');
        submitLoading.classList.remove('hidden');

        const alcanceValor = document.getElementById('alcance')?.value || '';
        const materialValor = document.getElementById('material')?.value || '';
        const archivos = archivoInput ? archivoInput.files : [];

        const formData = {
            nombre,
            empresa,
            email,
            telefono,
            alcanceTexto: ALCANCE_LABELS[alcanceValor] || '',
            materialTexto: MATERIAL_LABELS[materialValor] || '',
            espesor: document.getElementById('espesor').value.trim(),
            cantidad: document.getElementById('cantidad').value.trim(),
            comentarios: document.getElementById('comentarios').value.trim(),
            archivos: archivos.length,
            fecha: new Date().toLocaleString('es-CO')
        };

        try {
            const message = buildWhatsAppMessage(formData, archivos);
            const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;

            localStorage.setItem('ultima_cotizacion', JSON.stringify(formData));

            window.open(whatsappUrl, '_blank', 'noopener,noreferrer');

            showMessage('Se abrió WhatsApp con su solicitud. Envíe el mensaje para completar la cotización.', 'success');
            form.reset();
            updateFileList();
        } catch (error) {
            console.error('Error al abrir WhatsApp:', error);
            showMessage('No se pudo abrir WhatsApp. Intente de nuevo o escriba al 301 431 9209.', 'error');
        } finally {
            submitBtn.disabled = false;
            submitText.classList.remove('hidden');
            submitLoading.classList.add('hidden');
        }
    });

    function showMessage(message, type) {
        formMessage.textContent = message;
        formMessage.classList.remove('hidden');

        if (type === 'success') {
            formMessage.className = 'mb-6 p-4 rounded-lg bg-green-900/50 border border-green-500 text-green-300';
        } else {
            formMessage.className = 'mb-6 p-4 rounded-lg bg-red-900/50 border border-red-500 text-red-300';
        }

        formMessage.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
});
