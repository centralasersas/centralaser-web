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
                archivoInput.files = keepAllowedFiles(files);
                updateFileList();
            }
        });

        archivoInput.addEventListener('change', function() {
            archivoInput.files = keepAllowedFiles(archivoInput.files);
            updateFileList();
        });
    }

    const ALLOWED_EXT = { dxf: 1, dwg: 1, pdf: 1, ai: 1, svg: 1, eps: 1 };

    function extensionOf(name) {
        const clean = String(name || '').toLowerCase();
        const dot = clean.lastIndexOf('.');
        return dot > 0 ? clean.slice(dot + 1) : '';
    }

    function keepAllowedFiles(list) {
        const dt = new DataTransfer();
        let rejected = false;
        for (let i = 0; i < list.length; i++) {
            const file = list[i];
            if (!ALLOWED_EXT[extensionOf(file.name)] || file.size > 10 * 1024 * 1024) {
                rejected = true;
                continue;
            }
            dt.items.add(file);
        }
        if (rejected) {
            showMessage('Solo se aceptan DXF, DWG, PDF, AI, SVG o EPS, de hasta 10 MB.', 'error');
        }
        return dt.files;
    }

    function updateFileList() {
        if (!fileList) return;
        fileList.replaceChildren();
        const files = archivoInput.files;
        for (let i = 0; i < files.length; i++) {
            const file = files[i];
            const fileItem = document.createElement('div');
            fileItem.className = 'flex items-center justify-between bg-gray-700 rounded-lg p-3 mb-2';
            const name = document.createElement('p');
            name.className = 'text-sm text-white truncate';
            name.textContent = file.name;
            const size = document.createElement('p');
            size.className = 'text-xs text-gray-400';
            size.textContent = (file.size / (1024 * 1024)).toFixed(2) + ' MB';
            const text = document.createElement('div');
            text.className = 'flex-1 min-w-0';
            text.append(name, size);
            const remove = document.createElement('button');
            remove.type = 'button';
            remove.className = 'ml-2 text-red-400 hover:text-red-300 text-sm';
            remove.setAttribute('aria-label', 'Quitar archivo');
            remove.textContent = 'Quitar';
            remove.addEventListener('click', function () { removeFile(i); });
            fileItem.append(text, remove);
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

    const QUOTE_EMAIL = 'cotizaciones@centralaser.com';
    const ALCANCE_LABELS = {
        'torre-lista': 'Torre lista (barandas, lockers, buzones, mueble de zonas comunes)',
        'serie-oem': 'Serie OEM / contrato marco mensual',
        'overflow': 'Overflow 48–72 h (corte lámina y tubo)',
        'adecuacion': 'Adecuación corporativa / fit-out',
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

    function buildQuoteMessage(formData, archivos) {
        let message = 'Solicitud de cotización formal CENTRALASER\n\n';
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

        const autorizo = document.getElementById('autorizo');
        if (!autorizo || !autorizo.checked) {
            showMessage('Para cotizar necesitamos su autorización de tratamiento de datos.', 'error');
            return;
        }

        if (archivoInput && archivoInput.files.length) {
            const checked = keepAllowedFiles(archivoInput.files);
            if (checked.length !== archivoInput.files.length) {
                archivoInput.files = checked;
                updateFileList();
                return;
            }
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
            const message = buildQuoteMessage(formData, archivos);
            const subject = encodeURIComponent(`RFQ CENTRALASER — ${formData.empresa}`);
            const body = encodeURIComponent(message);
            const mailto = `mailto:${QUOTE_EMAIL}?subject=${subject}&body=${body}`;

            window.location.href = mailto;

            const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
            window.open(whatsappUrl, '_blank', 'noopener,noreferrer');

            showMessage('Se abrió su correo hacia cotizaciones@centralaser.com. Adjunte el DXF en ese mensaje. Recibirá PDF formal en 24 horas hábiles. WhatsApp queda como copia de seguimiento.', 'success');
            form.reset();
            updateFileList();
        } catch (error) {
            console.error('Error al abrir la cotización:', error);
            showMessage('No se pudo abrir el correo. Escriba a cotizaciones@centralaser.com o al 301 431 9209.', 'error');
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
