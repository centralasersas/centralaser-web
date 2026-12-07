/**
 * ============================================
 * JAVASCRIPT - CORTE LÁSER INDUSTRIAL
 * Funcionalidades de interacción y UX
 * ============================================
 */

// Esperar a que el DOM esté completamente cargado
document.addEventListener('DOMContentLoaded', function() {

    document.querySelectorAll('img').forEach(function (img) {
        img.addEventListener('error', function () {
            img.style.display = 'none';
            const next = img.nextElementSibling;
            if (next && next.classList.contains('service-expand-media-fallback')) {
                next.hidden = false;
            }
        });
    });
    
    // ============================================
    // MANEJO DE IMÁGENES Y VIDEOS FALTANTES
    // ============================================
    // Verificar si las imágenes existen y mostrar logo grande si no hay imagen del hero
    const heroImage = document.querySelector('#hero-image-container img');
    const heroLogoLarge = document.getElementById('hero-logo-large');
    
    if (heroImage) {
        heroImage.addEventListener('error', function() {
            if (heroLogoLarge) {
                heroLogoLarge.style.display = 'flex';
            }
        });
        
        // Verificar si la imagen cargó correctamente
        if (!heroImage.complete || heroImage.naturalHeight === 0) {
            if (heroLogoLarge) {
                heroLogoLarge.style.display = 'flex';
            }
        }
    }
    
    // Manejo del video de la máquina
    const maquinaVideo = document.getElementById('maquina-video');
    const maquinaPlaceholder = document.getElementById('maquina-placeholder');
    
    if (maquinaVideo) {
        maquinaVideo.addEventListener('error', function() {
            // Si el video no carga, mostrar placeholder
            if (maquinaPlaceholder) {
                maquinaVideo.style.display = 'none';
                maquinaPlaceholder.style.display = 'flex';
            }
        });
        
        // Intentar reproducir el video
        maquinaVideo.addEventListener('loadeddata', function() {
            maquinaVideo.play().catch(function(error) {
                console.log('Auto-play bloqueado para video de máquina:', error);
            });
        });
        
        // Asegurar loop continuo
        maquinaVideo.addEventListener('ended', function() {
            maquinaVideo.currentTime = 0;
            maquinaVideo.play();
        });
    }
    
    // ============================================
    // MENÚ MÓVIL
    // ============================================
    const mobileMenuBtn = document.getElementById('mobile-menu-btn');
    const mobileMenu = document.getElementById('mobile-menu');
    
    if (mobileMenuBtn && mobileMenu) {
        mobileMenuBtn.addEventListener('click', function() {
            const isHidden = mobileMenu.classList.contains('hidden');
            mobileMenu.classList.toggle('hidden');
            
            // Actualizar aria-expanded
            mobileMenuBtn.setAttribute('aria-expanded', !isHidden);
            
            // Animación del icono del menú
            const icon = mobileMenuBtn.querySelector('svg');
            if (mobileMenu.classList.contains('hidden')) {
                icon.style.transform = 'rotate(0deg)';
            } else {
                icon.style.transform = 'rotate(90deg)';
            }
        });
        
        // Cerrar menú al hacer clic en un enlace
        const mobileLinks = mobileMenu.querySelectorAll('a');
        mobileLinks.forEach(link => {
            link.addEventListener('click', function() {
                mobileMenu.classList.add('hidden');
                mobileMenuBtn.setAttribute('aria-expanded', 'false');
                const icon = mobileMenuBtn.querySelector('svg');
                icon.style.transform = 'rotate(0deg)';
            });
        });
    }
    
    // ============================================
    // FAQ ACORDEÓN
    // ============================================
    const faqItems = document.querySelectorAll('.faq-item');
    
    faqItems.forEach(item => {
        const question = item.querySelector('.faq-question');
        
        if (question) {
            question.addEventListener('click', function() {
                // Cerrar otros items abiertos (opcional - descomentar si quieres solo uno abierto a la vez)
                // faqItems.forEach(otherItem => {
                //     if (otherItem !== item) {
                //         otherItem.classList.remove('active');
                //     }
                // });
                
                // Toggle del item actual
                item.classList.toggle('active');
            });
        }
    });
    
    // ============================================
    // SCROLL REVEAL (Animación al hacer scroll)
    // ============================================
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver(function(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('fade-in-up');
                observer.unobserve(entry.target); // Dejar de observar una vez animado
            }
        });
    }, observerOptions);
    
    // Observar secciones principales
    const sections = document.querySelectorAll('section');
    sections.forEach(section => {
        observer.observe(section);
    });
    
    // ============================================
    // NAVEGACIÓN SUAVE CON HIGHLIGHT
    // ============================================
    const navLinks = document.querySelectorAll('nav a[href^="#"]');
    const sectionsWithId = document.querySelectorAll('section[id]');
    
    // Función para actualizar el link activo
    function updateActiveNavLink() {
        let current = '';
        
        sectionsWithId.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.clientHeight;
            if (window.pageYOffset >= sectionTop - 200) {
                current = section.getAttribute('id');
            }
        });
        
        navLinks.forEach(link => {
            link.classList.remove('text-blue-400');
            link.classList.add('text-gray-300');
            if (link.getAttribute('href') === `#${current}`) {
                link.classList.remove('text-gray-300');
                link.classList.add('text-blue-400');
            }
        });
    }
    
    // Actualizar en scroll
    window.addEventListener('scroll', updateActiveNavLink);
    
    // Navegación suave para enlaces internos
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            const href = this.getAttribute('href');
            if (href.startsWith('#')) {
                e.preventDefault();
                const targetId = href.substring(1);
                const targetElement = document.getElementById(targetId);
                
                if (targetElement) {
                    const offsetTop = targetElement.offsetTop - 100; // Ajuste para navbar fijo (logo más alto)
                    window.scrollTo({
                        top: offsetTop,
                        behavior: 'smooth'
                    });
                }
            }
        });
    });
    
    // Cotización: form-handler.js (FormSubmit). Chat: chatbot.js. No interceptar esos formularios aquí.
    
    // ============================================
    // EFECTO DE PARALLAX SUTIL EN HERO
    // ============================================
    const hero = document.querySelector('section.relative.min-h-screen');
    
    if (hero) {
        window.addEventListener('scroll', function() {
            const scrolled = window.pageYOffset;
            const heroContent = hero.querySelector('.relative.z-10');
            
            if (heroContent && scrolled < window.innerHeight) {
                heroContent.style.transform = `translateY(${scrolled * 0.3}px)`;
                heroContent.style.opacity = 1 - (scrolled / window.innerHeight) * 0.5;
            }
        });
    }
    
    // ============================================
    // ANIMACIÓN DE CONTADORES (si se agregan)
    // ============================================
    function animateCounter(element, target, duration = 2000) {
        let start = 0;
        const increment = target / (duration / 16);
        
        const timer = setInterval(() => {
            start += increment;
            if (start >= target) {
                element.textContent = target;
                clearInterval(timer);
            } else {
                element.textContent = Math.floor(start);
            }
        }, 16);
    }
    
    // ============================================
    // CARRUSEL DE HERO (Imágenes y Videos)
    // ============================================
    const carouselContainer = document.getElementById('hero-carousel');
    const carouselPrev = document.getElementById('carousel-prev');
    const carouselNext = document.getElementById('carousel-next');
    const carouselIndicators = document.getElementById('carousel-indicators');
    let currentCarouselIndex = 0;
    let carouselItems = [];
    
    // Función para inicializar el carrusel con archivos
    function initCarousel(files) {
        if (!files || files.length === 0) {
            return; // Mantener el placeholder si no hay archivos
        }
        
        // Limpiar todo el contenido, incluyendo el placeholder
        carouselContainer.innerHTML = '';
        carouselIndicators.innerHTML = '';
        carouselItems = [];
        
        files.forEach((file, index) => {
            // Crear elemento del carrusel
            const item = document.createElement('div');
            item.className = `hero-carousel-item ${index === 0 ? 'active' : ''}`;
            
            // Determinar si es video o imagen
            const isVideo = file.type && (file.type.startsWith('video/') || (file.path && file.path.match(/\.(mp4|webm|ogg)$/i)));
            
            if (isVideo) {
                const video = document.createElement('video');
                video.src = file.path || file.url;
                video.className = 'w-full h-full object-cover';
                video.setAttribute('autoplay', '');
                video.setAttribute('muted', '');
                video.setAttribute('loop', '');
                video.setAttribute('playsinline', '');
                video.setAttribute('preload', 'auto');
                // Propiedades JavaScript también
                video.autoplay = true;
                video.muted = true;
                video.loop = true;
                video.playsInline = true;
                // Asegurar que el video se reproduzca en loop
                video.addEventListener('loadeddata', () => {
                    video.play().catch(e => {
                        // Si el autoplay falla, intentar de nuevo después de interacción del usuario
                        console.log('Auto-play bloqueado, esperando interacción del usuario');
                    });
                });
                // Asegurar loop continuo
                video.addEventListener('ended', () => {
                    video.currentTime = 0;
                    video.play();
                });
                item.appendChild(video);
            } else {
                const img = document.createElement('img');
                img.src = file.path || file.url;
                img.alt = file.alt || `Imagen ${index + 1} - CENTRALASER`;
                img.className = 'w-full h-full object-cover';
                item.appendChild(img);
            }
            
            carouselContainer.appendChild(item);
            carouselItems.push(item);
            
            // Indicadores removidos según solicitud del usuario
        });
        
        currentCarouselIndex = 0;
    }
    
    // Función para cambiar de slide
    function goToSlide(index) {
        if (carouselItems.length === 0) return;
        
        // Remover clase active del item actual
        carouselItems[currentCarouselIndex].classList.remove('active');
        
        // Pausar video si existe
        const currentVideo = carouselItems[currentCarouselIndex].querySelector('video');
        if (currentVideo) {
            currentVideo.pause();
        }
        
        // Actualizar índice
        currentCarouselIndex = index;
        if (currentCarouselIndex >= carouselItems.length) {
            currentCarouselIndex = 0;
        }
        if (currentCarouselIndex < 0) {
            currentCarouselIndex = carouselItems.length - 1;
        }
        
        // Agregar clase active al nuevo item
        carouselItems[currentCarouselIndex].classList.add('active');
        
        // Reproducir video si existe
        const newVideo = carouselItems[currentCarouselIndex].querySelector('video');
        if (newVideo) {
            newVideo.play();
        }
        
        // Actualizar indicadores
        const indicators = carouselIndicators.querySelectorAll('.carousel-indicator');
        indicators.forEach((ind, i) => {
            if (i === currentCarouselIndex) {
                ind.classList.add('active');
            } else {
                ind.classList.remove('active');
            }
        });
    }
    
    // Event listeners para las flechas (removidos según solicitud del usuario)
    // Las flechas ya no son necesarias si solo hay un video en loop
    
    // Auto-rotación opcional (cada 5 segundos)
    let carouselInterval = null;
    function startAutoRotate() {
        if (carouselItems.length > 1) {
            carouselInterval = setInterval(() => {
                goToSlide(currentCarouselIndex + 1);
            }, 5000);
        }
    }
    
    function stopAutoRotate() {
        if (carouselInterval) {
            clearInterval(carouselInterval);
            carouselInterval = null;
        }
    }
    
    // Pausar auto-rotación al hacer hover
    const carouselGroup = document.querySelector('.hero-carousel-container');
    if (carouselGroup) {
        carouselGroup.addEventListener('mouseenter', stopAutoRotate);
        carouselGroup.addEventListener('mouseleave', startAutoRotate);
    }
    
    // Iniciar auto-rotación después de 3 segundos
    setTimeout(() => {
        if (carouselItems.length > 1) {
            startAutoRotate();
        }
    }, 3000);
    
    // Función para detectar automáticamente archivos del carrusel
    function autoDetectCarouselFiles() {
        // Lista de nombres de archivos posibles para el carrusel (en orden de prioridad)
        const possibleFiles = [
            // Videos
            'hsg-video.mp4',
            'hero-video.mp4',
            'hero-video.webm',
            'video-hero.mp4',
            'carrusel-video.mp4',
            // Imágenes
            'hero-1.jpg',
            'hero-2.jpg',
            'hero-3.jpg',
            'hero-1.png',
            'hero-2.png',
            'hero-3.png',
            'carrusel-1.jpg',
            'carrusel-2.jpg',
            'carrusel-3.jpg',
            'maquina-laser.jpg',
            'maquina-laser-1.jpg',
            'maquina-laser-2.jpg'
        ];
        
        const foundFiles = [];
        let checkedCount = 0;
        
        // Función para verificar si un archivo existe
        function checkFile(filename) {
            return new Promise((resolve) => {
                const isVideo = filename.match(/\.(mp4|webm|ogg)$/i);
                
                if (isVideo) {
                    // Para videos
                    const video = document.createElement('video');
                    video.preload = 'metadata';
                    video.onloadedmetadata = () => {
                        resolve({ exists: true, filename, type: 'video' });
                    };
                    video.onerror = () => {
                        resolve({ exists: false });
                    };
                    video.src = filename;
                } else {
                    // Para imágenes
                    const img = new Image();
                    img.onload = () => {
                        resolve({ exists: true, filename, type: 'image' });
                    };
                    img.onerror = () => {
                        resolve({ exists: false });
                    };
                    img.src = filename;
                }
                
                // Timeout después de 2 segundos
                setTimeout(() => {
                    resolve({ exists: false });
                }, 2000);
            });
        }
        
        // Verificar todos los archivos
        async function checkAllFiles() {
            for (const filename of possibleFiles) {
                const result = await checkFile(filename);
                if (result.exists) {
                    foundFiles.push({
                        path: result.filename,
                        type: result.type === 'video' ? 'video' : 'image',
                        alt: result.type === 'video' 
                            ? `Video - CENTRALASER` 
                            : `Imagen ${foundFiles.length + 1} - CENTRALASER`
                    });
                }
            }
            
            // Inicializar carrusel con los archivos encontrados
            if (foundFiles.length > 0) {
                // Eliminar el placeholder antes de inicializar
                const placeholder = carouselContainer.querySelector('.hero-carousel-item.active');
                if (placeholder) {
                    placeholder.remove();
                }
                initCarousel(foundFiles);
                if (foundFiles.length > 1) {
                    startAutoRotate();
                }
            }
        }
        
        // Iniciar verificación inmediatamente
        checkAllFiles();
    }
    
    // Inicialización directa y simple del video
    function loadVideoDirectly() {
        const videoPath = 'hsg-video.mp4';
        
        // Eliminar placeholder inmediatamente
        const placeholder = carouselContainer.querySelector('.hero-carousel-item');
        if (placeholder) {
            placeholder.remove();
        }
        
        // Crear el video directamente
        const item = document.createElement('div');
        item.className = 'hero-carousel-item active';
        
        const video = document.createElement('video');
        video.src = videoPath;
        video.className = 'w-full h-full object-cover';
        video.autoplay = true;
        video.muted = true;
        video.loop = true;
        video.playsInline = true;
        video.setAttribute('autoplay', '');
        video.setAttribute('muted', '');
        video.setAttribute('loop', '');
        video.setAttribute('playsinline', '');
        video.setAttribute('preload', 'auto');
        
        // Intentar reproducir
        video.addEventListener('loadeddata', () => {
            video.play().catch(e => {
                console.log('Auto-play bloqueado, pero el video está cargado');
            });
        });
        
        // Asegurar loop
        video.addEventListener('ended', () => {
            video.currentTime = 0;
            video.play();
        });
        
        item.appendChild(video);
        carouselContainer.innerHTML = '';
        carouselContainer.appendChild(item);
        carouselItems = [item];
        
        console.log('✅ Video cargado directamente');
    }
    
    // Cargar video inmediatamente y también después de un breve delay
    if (carouselContainer) {
        loadVideoDirectly();
        // También intentar después de un breve delay por si acaso
        setTimeout(() => {
            if (carouselItems.length === 0) {
                loadVideoDirectly();
            }
        }, 500);
    } else {
        // Si el contenedor no existe aún, esperar un poco
        setTimeout(() => {
            const container = document.getElementById('hero-carousel');
            if (container) {
                carouselContainer = container;
                loadVideoDirectly();
            }
        }, 100);
    }
    
    // Función global para agregar archivos al carrusel (se llamará cuando el usuario suba archivos)
    window.addCarouselFiles = function(files) {
        const fileArray = Array.isArray(files) ? files : [files];
        const processedFiles = fileArray.map(file => {
            if (typeof file === 'string') {
                // Es una ruta de archivo
                return {
                    path: file,
                    type: file.match(/\.(mp4|webm|ogg)$/i) ? 'video' : 'image',
                    alt: `Media ${fileArray.indexOf(file) + 1}`
                };
            } else if (file instanceof File) {
                // Es un objeto File
                return {
                    path: URL.createObjectURL(file),
                    type: file.type,
                    alt: file.name
                };
            } else {
                // Es un objeto con propiedades
                return file;
            }
        });
        
        initCarousel(processedFiles);
        if (processedFiles.length > 1) {
            startAutoRotate();
        }
    };
    
    // ============================================
    // SERVICIOS EXPANDIBLES (hover con cierre retardado / tap en táctil)
    // ============================================
    const serviceExpandItems = document.querySelectorAll('.service-expand-item');
    if (serviceExpandItems.length) {
        const touchLike = window.matchMedia('(hover: none), (pointer: coarse)');
        const CLOSE_DELAY_MS = 2000;
        const closeTimers = new WeakMap();

        const clearCloseTimer = (item) => {
            const timer = closeTimers.get(item);
            if (timer) {
                clearTimeout(timer);
                closeTimers.delete(item);
            }
        };

        const openItem = (item) => {
            clearCloseTimer(item);
            item.classList.add('is-open');
        };

        const scheduleClose = (item) => {
            clearCloseTimer(item);
            const timer = setTimeout(() => {
                item.classList.remove('is-open');
                closeTimers.delete(item);
            }, CLOSE_DELAY_MS);
            closeTimers.set(item, timer);
        };

        serviceExpandItems.forEach((item) => {
            // Escritorio: abrir al entrar; cerrar 2 s después de salir
            // (evita que al bajar el mouse se recoja todo y salte a otro ítem)
            item.addEventListener('mouseenter', () => {
                if (touchLike.matches) return;
                openItem(item);
            });

            item.addEventListener('mouseleave', () => {
                if (touchLike.matches) return;
                scheduleClose(item);
            });

            item.addEventListener('click', (event) => {
                if (event.target.closest('a, button, video, .service-video-carousel')) return;
                if (!touchLike.matches) return;

                const alreadyOpen = item.classList.contains('is-open');
                serviceExpandItems.forEach((other) => {
                    clearCloseTimer(other);
                    other.classList.remove('is-open');
                });
                if (!alreadyOpen) openItem(item);
            });

            item.addEventListener('keydown', (event) => {
                if (event.key !== 'Enter' && event.key !== ' ') return;
                if (event.target.closest('button, a, video')) return;
                event.preventDefault();
                const alreadyOpen = item.classList.contains('is-open');
                serviceExpandItems.forEach((other) => {
                    clearCloseTimer(other);
                    other.classList.remove('is-open');
                });
                if (!alreadyOpen) openItem(item);
            });
        });
    }

    // ============================================
    // CARRUSEL DE VIDEOS (Corte Láser Metálico)
    // ============================================
    document.querySelectorAll('[data-service-carousel]').forEach((carousel) => {
        const slides = Array.from(carousel.querySelectorAll('.service-video-slide'));
        const dots = Array.from(carousel.querySelectorAll('.service-video-dots span'));
        const prevBtn = carousel.querySelector('[data-carousel-prev]');
        const nextBtn = carousel.querySelector('[data-carousel-next]');
        if (!slides.length) return;

        if (slides.length === 1) {
            carousel.classList.add('service-video-carousel--single');
        }

        let index = Math.max(0, slides.findIndex((slide) => slide.classList.contains('is-active')));

        const showSlide = (nextIndex) => {
            slides[index]?.querySelector('video')?.pause();
            index = (nextIndex + slides.length) % slides.length;

            slides.forEach((slide, i) => {
                slide.classList.toggle('is-active', i === index);
            });
            dots.forEach((dot, i) => {
                dot.classList.toggle('is-active', i === index);
            });
        };

        prevBtn?.addEventListener('click', (event) => {
            event.preventDefault();
            event.stopPropagation();
            showSlide(index - 1);
        });

        nextBtn?.addEventListener('click', (event) => {
            event.preventDefault();
            event.stopPropagation();
            showSlide(index + 1);
        });
    });

    // ============================================
    // CONSOLE LOG PARA DEBUG (remover en producción)
    // ============================================
    console.log('✅ Corte Láser Industrial - Sitio cargado correctamente');
    console.log('📝 Recuerda completar todos los placeholders marcados con ✏️');
    console.log('📸 Para agregar archivos al carrusel, usa: window.addCarouselFiles([{path: "ruta/archivo.jpg", type: "image"}])');
    
});

