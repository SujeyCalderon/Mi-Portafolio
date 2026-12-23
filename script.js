const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

let xpTotal = 0;
let toastTimer = null;
const unlockedSections = new Set();
let spawnBurst = () => {};

function showToast(message) {
    const toast = document.getElementById('copyToast');
    const toastMessage = document.getElementById('toastMessage');
    if (!toast || !toastMessage) return;

    toastMessage.textContent = message;
    toast.classList.add('show');

    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

function addXP(amount, reason) {
    xpTotal += amount;
    const xpCounter = document.getElementById('xpCounter');
    const xpPill = document.getElementById('xpPill');

    if (xpCounter) {
        xpCounter.textContent = `${xpTotal} XP`;
    }
    if (xpPill) {
        xpPill.classList.remove('xp-bump');
        void xpPill.offsetWidth;
        xpPill.classList.add('xp-bump');
    }
    if (reason) {
        showToast(`${reason} +${amount} XP`);
    }
}

const CONTACT_EMAIL = 'calderonmartinezsujey@gmail.com';
// Pega tu URL de Formspree (ej. https://formspree.io/f/XXXX) o usa Web3Forms
// (https://api.web3forms.com/submit + WEB3FORMS_ACCESS_KEY) para recibir
// mensajes directo sin abrir Gmail.
const CONTACT_FORM_ENDPOINT = 'https://api.web3forms.com/submit';
const WEB3FORMS_ACCESS_KEY = '325a2677-0dc8-4171-9f9d-0c378a757e06';

function copyEmail() {
    const onSuccess = () => {
        addXP(25, 'Email copiado!');
        spawnBurst(window.innerWidth * 0.5, window.innerHeight * 0.42, 20);
    };

    if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(CONTACT_EMAIL).then(onSuccess).catch(() => {
            fallbackCopy(CONTACT_EMAIL, onSuccess);
        });
    } else {
        fallbackCopy(CONTACT_EMAIL, onSuccess);
    }
}

function fallbackCopy(text, callback) {
    const area = document.createElement('textarea');
    area.value = text;
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.focus();
    area.select();
    try {
        document.execCommand('copy');
        callback();
    } catch {
        showToast('calderonmartinezsujey@gmail.com');
    }
    document.body.removeChild(area);
}

function startTypingEffect(element, speed = 85) {
    if (!element) return;
    const text = element.getAttribute('data-type-text') || element.textContent;
    if (prefersReducedMotion) {
        element.textContent = text;
        return;
    }

    element.textContent = '';
    let i = 0;

    function type() {
        if (i < text.length) {
            element.textContent += text.charAt(i);
            i++;
            setTimeout(type, speed);
        }
    }
    type();
}

function initScrollReveal() {
    const revealItems = document.querySelectorAll('.reveal-item');

    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
        revealItems.forEach((el) => el.classList.add('is-visible'));
        const contactTyping = document.getElementById('contactTyping');
        if (contactTyping) {
            contactTyping.textContent = contactTyping.getAttribute('data-type-text') || '';
        }
        return;
    }

    const revealObserver = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('is-visible');
                    revealObserver.unobserve(entry.target);
                }
            });
        },
        { threshold: 0.1, rootMargin: '0px 0px -24px 0px' }
    );

    revealItems.forEach((el, index) => {
        if (el.matches('.project-card, .skill-card, .cert-item, .contact-card-v2')) {
            el.style.transitionDelay = `${(index % 3) * 65}ms`;
        }
        revealObserver.observe(el);
    });

    const contactTyping = document.getElementById('contactTyping');
    if (contactTyping) {
        const typingObserver = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting && !contactTyping.dataset.typed) {
                        contactTyping.dataset.typed = 'true';
                        startTypingEffect(contactTyping, 40);
                        typingObserver.unobserve(contactTyping);
                    }
                });
            },
            { threshold: 0.4 }
        );
        typingObserver.observe(contactTyping);
    }
}

function initSectionXPAndNav() {
    const navbar = document.getElementById('navbar');
    const xpBarFill = document.getElementById('xpBarFill');
    const sections = document.querySelectorAll('main section[id]');
    const navLinks = document.querySelectorAll('.nav-links a');

    function updateScrollUI() {
        const scrollTop = window.scrollY;
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const progress = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;

        if (xpBarFill) xpBarFill.style.width = `${progress}%`;
        if (navbar) navbar.classList.toggle('scrolled', scrollTop > 20);

        let currentId = 'hero';
        sections.forEach((sec) => {
            if (scrollTop >= sec.offsetTop - 160) {
                currentId = sec.id;
            }
        });

        navLinks.forEach((link) => {
            link.classList.toggle('active', link.getAttribute('href') === `#${currentId}`);
        });
    }

    window.addEventListener('scroll', updateScrollUI, { passive: true });
    updateScrollUI();

    if ('IntersectionObserver' in window) {
        const sectionObserver = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    const id = entry.target.id;
                    if (entry.isIntersecting && id !== 'hero' && !unlockedSections.has(id)) {
                        unlockedSections.add(id);
                        addXP(15);
                    }
                });
            },
            { threshold: 0.25 }
        );
        sections.forEach((sec) => sectionObserver.observe(sec));
    }
}

function initMobileMenu() {
    const menuToggle = document.getElementById('menuToggle');
    const navLinks = document.getElementById('navLinks');
    const navBackdrop = document.getElementById('navBackdrop');
    if (!menuToggle || !navLinks) return;

    const menuIcon = menuToggle.querySelector('i');

    function closeMenu() {
        navLinks.classList.remove('active');
        if (navBackdrop) navBackdrop.classList.remove('active');
        menuToggle.setAttribute('aria-expanded', 'false');
        if (menuIcon) {
            menuIcon.classList.add('fa-bars');
            menuIcon.classList.remove('fa-times');
        }
        document.body.style.overflow = '';
    }

    menuToggle.addEventListener('click', () => {
        const isOpen = navLinks.classList.toggle('active');
        if (navBackdrop) navBackdrop.classList.toggle('active', isOpen);
        menuToggle.setAttribute('aria-expanded', String(isOpen));
        if (menuIcon) {
            menuIcon.classList.toggle('fa-bars', !isOpen);
            menuIcon.classList.toggle('fa-times', isOpen);
        }
        document.body.style.overflow = isOpen ? 'hidden' : '';
    });

    if (navBackdrop) {
        navBackdrop.addEventListener('click', closeMenu);
    }

    window.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && navLinks.classList.contains('active')) {
            closeMenu();
        }
    });

    navLinks.querySelectorAll('a').forEach((link) => {
        link.addEventListener('click', closeMenu);
    });
}

function initProjectFilters(onFilterChange) {
    const filterButtons = document.querySelectorAll('.filter-btn');
    const projectCards = document.querySelectorAll('#projectsGrid .project-card');
    if (!filterButtons.length || !projectCards.length) return;

    filterButtons.forEach((btn) => {
        btn.addEventListener('click', () => {
            const filter = btn.dataset.filter || 'all';
            filterButtons.forEach((b) => b.classList.remove('active'));
            btn.classList.add('active');

            projectCards.forEach((card) => {
                const categories = (card.dataset.category || '').split(' ');
                const shouldShow = filter === 'all' || categories.includes(filter);

                card.classList.remove('filter-enter');
                if (shouldShow) {
                    card.classList.remove('is-hidden');
                    card.classList.add('is-visible');
                    void card.offsetWidth;
                    card.classList.add('filter-enter');
                } else {
                    card.classList.add('is-hidden');
                }
            });

            if (window.matchMedia('(max-width: 640px)').matches && typeof btn.scrollIntoView === 'function') {
                btn.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', inline: 'center', block: 'nearest' });
            }

            if (typeof onFilterChange === 'function') {
                onFilterChange();
            }

            const rect = btn.getBoundingClientRect();
            spawnBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, 12);
            addXP(5);
        });
    });
}

function initSparklesAndKonami() {
    const sparkleBtn = document.getElementById('sparkleBtn');
    const xpPill = document.getElementById('xpPill');

    if (sparkleBtn) {
        sparkleBtn.addEventListener('click', (e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            spawnBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, 22);
            addXP(10, 'Chispas lanzadas!');
        });
    }

    if (xpPill) {
        xpPill.addEventListener('click', (e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            spawnBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, 22);
            addXP(10, 'Bonus XP!');
        });
    }

    const konami = [
        'ArrowUp', 'ArrowUp',
        'ArrowDown', 'ArrowDown',
        'ArrowLeft', 'ArrowRight',
        'ArrowLeft', 'ArrowRight',
        'b', 'a'
    ];
    let progress = 0;

    window.addEventListener('keydown', (e) => {
        const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
        if (key === konami[progress]) {
            progress++;
            if (progress === konami.length) {
                progress = 0;
                addXP(100, 'Modo secreto desbloqueado!');
                for (let i = 0; i < 4; i++) {
                    setTimeout(() => {
                        spawnBurst(
                            window.innerWidth * (0.2 + Math.random() * 0.6),
                            window.innerHeight * (0.2 + Math.random() * 0.45),
                            24
                        );
                    }, i * 160);
                }
            }
        } else {
            progress = 0;
        }
    });
}

function initRetroCanvas() {
    const canvas = document.getElementById('bgCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    const colors = ['#ff4f8b', '#ff8fb8', '#6436e8', '#a084f5', '#ffd94a', '#fff5df'];
    const floaters = [];
    const bursts = [];

    function resize() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }

    resize();
    window.addEventListener('resize', resize);

    // Corazón estilo pixel-art
    function drawPixelHeart(x, y, size, color, alpha) {
        const grid = [
            '01010',
            '11111',
            '11111',
            '01110',
            '00100'
        ];
        const cell = size / 5;
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = color;
        ctx.translate(x - size / 2, y - size / 2);
        for (let r = 0; r < grid.length; r++) {
            for (let c = 0; c < grid[r].length; c++) {
                if (grid[r][c] === '1') {
                    ctx.fillRect(c * cell, r * cell, cell + 0.3, cell + 0.3);
                }
            }
        }
        ctx.restore();
    }

    // Estrella / crucecita pixel
    function drawPixelSpark(x, y, size, color, alpha, rotation = 0) {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(rotation);
        ctx.globalAlpha = alpha;
        ctx.fillStyle = color;
        const arm = size * 0.32;
        ctx.fillRect(-size / 2, -arm / 2, size, arm);
        ctx.fillRect(-arm / 2, -size / 2, arm, size);
        ctx.restore();
    }

    // Sticker flotante en el papel cuadriculado lavanda
    const floaterCount = Math.min(24, Math.max(12, Math.floor((window.innerWidth * window.innerHeight) / 48000)));
    for (let i = 0; i < floaterCount; i++) {
        floaters.push({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height,
            vy: -(Math.random() * 0.32 + 0.14),
            vx: (Math.random() - 0.5) * 0.18,
            size: Math.random() * 10 + 10,
            kind: Math.random() > 0.52 ? 'heart' : 'spark',
            color: colors[Math.floor(Math.random() * 5)],
            phase: Math.random() * Math.PI * 2
        });
    }

    spawnBurst = (x, y, count = 16) => {
        if (prefersReducedMotion) return;
        for (let i = 0; i < count; i++) {
            const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.45;
            const speed = Math.random() * 4.2 + 1.5;
            bursts.push({
                x,
                y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed - 1.2,
                size: Math.random() * 7 + 7,
                kind: Math.random() > 0.45 ? 'spark' : 'heart',
                color: colors[Math.floor(Math.random() * colors.length)],
                life: 1,
                decay: Math.random() * 0.02 + 0.018,
                rotation: Math.random() * Math.PI
            });
        }
    };

    window.addEventListener('click', (e) => {
        if (e.target.closest('button, a')) return;
        spawnBurst(e.clientX, e.clientY, 10);
    });

    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        for (let i = 0; i < floaters.length; i++) {
            const f = floaters[i];
            if (!prefersReducedMotion) {
                f.x += f.vx;
                f.y += f.vy;
                f.phase += 0.025;
                if (f.y < -30) {
                    f.y = canvas.height + 24;
                    f.x = Math.random() * canvas.width;
                }
                if (f.x < -30) f.x = canvas.width + 20;
                if (f.x > canvas.width + 30) f.x = -20;
            }

            const alpha = 0.28 + 0.2 * ((Math.sin(f.phase) + 1) / 2);
            if (f.kind === 'heart') {
                drawPixelHeart(f.x, f.y, f.size, f.color, alpha);
            } else {
                drawPixelSpark(f.x, f.y, f.size, f.color, alpha, f.phase * 0.25);
            }
        }

        for (let i = bursts.length - 1; i >= 0; i--) {
            const b = bursts[i];
            b.x += b.vx;
            b.y += b.vy;
            b.vy += 0.09;
            b.rotation += 0.07;
            b.life -= b.decay;

            if (b.life <= 0) {
                bursts.splice(i, 1);
                continue;
            }

            if (b.kind === 'heart') {
                drawPixelHeart(b.x, b.y, b.size * (0.5 + b.life * 0.7), b.color, b.life);
            } else {
                drawPixelSpark(b.x, b.y, b.size * (0.5 + b.life * 0.7), b.color, b.life, b.rotation);
            }
        }

        requestAnimationFrame(animate);
    }

    animate();
}

let lastModalTrigger = null;

function setContactStatus(message, type = 'info') {
    const status = document.getElementById('contactFormStatus');
    if (!status) return;
    status.textContent = message;
    status.className = 'form-status mono';
    if (type === 'success') status.classList.add('is-success');
    if (type === 'error') status.classList.add('is-error');
    status.hidden = !message;
}

function openContactModal() {
    const modal = document.getElementById('contactModal');
    if (!modal) return;

    const navLinks = document.getElementById('navLinks');
    if (navLinks && navLinks.classList.contains('active')) {
        const menuToggle = document.getElementById('menuToggle');
        if (menuToggle) menuToggle.click();
    }

    lastModalTrigger = document.activeElement;
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
    setContactStatus('');

    const nameInput = document.getElementById('senderName');
    if (nameInput) {
        setTimeout(() => nameInput.focus(), 40);
    }
}

function closeContactModal() {
    const modal = document.getElementById('contactModal');
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    document.body.style.overflow = '';
    if (lastModalTrigger && typeof lastModalTrigger.focus === 'function') {
        lastModalTrigger.focus();
    }
}

function initContactModal() {
    const modal = document.getElementById('contactModal');
    const closeBtn = document.getElementById('closeContactModal');
    const form = document.getElementById('contactForm');
    const submitBtn = document.getElementById('contactSubmitBtn');
    if (!modal || !form) return;

    if (closeBtn) {
        closeBtn.addEventListener('click', closeContactModal);
    }

    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            closeContactModal();
        }
    });

    window.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !modal.hidden) {
            closeContactModal();
        }
    });

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const name = (document.getElementById('senderName')?.value || '').trim();
        const email = (document.getElementById('senderEmail')?.value || '').trim();
        const subjectInput = (document.getElementById('senderSubject')?.value || '').trim();
        const message = (document.getElementById('senderMessage')?.value || '').trim();
        const subject = subjectInput || `Contacto desde portafolio — ${name}`;

        if (!name || !email || !message) {
            setContactStatus('Por favor completa nombre, correo y mensaje.', 'error');
            return;
        }

        // Si ya configuraste Formspree o Web3Forms, envía directo sin salir de la página
        if (CONTACT_FORM_ENDPOINT) {
            const payload = { name, email, subject, message };
            if (WEB3FORMS_ACCESS_KEY) {
                payload.access_key = WEB3FORMS_ACCESS_KEY;
                payload.from_name = 'Portafolio SUJEY.EXE';
            }

            if (submitBtn) {
                submitBtn.disabled = true;
                submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> ENVIANDO...';
            }
            setContactStatus('Enviando tu mensaje...');

            try {
                const res = await fetch(CONTACT_FORM_ENDPOINT, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        Accept: 'application/json'
                    },
                    body: JSON.stringify(payload)
                });
                const data = await res.json().catch(() => ({}));
                if (!res.ok || data.success === false) {
                    throw new Error('send_failed');
                }
                form.reset();
                setContactStatus('¡Mensaje enviado! Gracias por escribirme, te respondo pronto ♥', 'success');
                addXP(30, 'Mensaje enviado!');
                spawnBurst(window.innerWidth * 0.5, window.innerHeight * 0.42, 24);
            } catch {
                setContactStatus('No se pudo enviar directo. Intenta nuevamente en unos momentos.', 'error');
            } finally {
                if (submitBtn) {
                    submitBtn.disabled = false;
                    submitBtn.innerHTML = '<i class="fas fa-paper-plane"></i> ENVIAR MENSAJE';
                }
            }
            return;
        }

        // Respaldo inmediato sin backend ni avisos mailto: abre Gmail Web con el mensaje listo
        const fullBody = `${message}\n\n—\n${name}\n${email}`;
        const gmailUrl =
            `https://mail.google.com/mail/?view=cm&fs=1` +
            `&to=${encodeURIComponent(CONTACT_EMAIL)}` +
            `&su=${encodeURIComponent(subject)}` +
            `&body=${encodeURIComponent(fullBody)}`;

        const opened = window.open(gmailUrl, '_blank');
        if (opened) {
            opened.opener = null;
            setContactStatus('Listo: abrimos Gmail en otra pestaña con tu mensaje escrito. Solo dale a Enviar ♥', 'success');
            addXP(20, 'Mensaje listo en Gmail!');
            spawnBurst(window.innerWidth * 0.5, window.innerHeight * 0.42, 18);
        } else {
            setContactStatus('Tu navegador bloqueó la ventana de Gmail. Permite ventanas emergentes e intenta de nuevo.', 'error');
        }
    });
}

function initMobileCarousel({ gridId, itemSelector, controlsId, dotsId, prevId, nextId, counterId, xpReason }) {
    const grid = document.getElementById(gridId);
    const controls = controlsId ? document.getElementById(controlsId) : null;
    const dotsWrap = document.getElementById(dotsId);
    const prevBtn = document.getElementById(prevId);
    const nextBtn = document.getElementById(nextId);
    const counter = document.getElementById(counterId);
    if (!grid || !dotsWrap || !prevBtn || !nextBtn || !counter) return null;

    let cards = [];
    let dots = [];
    let activeIndex = 0;
    let xpAwarded = false;
    let rafId = null;

    function getVisibleCards() {
        return Array.from(grid.querySelectorAll(itemSelector)).filter(
            (card) => !card.classList.contains('is-hidden')
        );
    }

    function updateUI(index, allowXP = true) {
        if (!cards.length) return;
        activeIndex = Math.max(0, Math.min(cards.length - 1, index));
        dots.forEach((dot, i) => {
            const isActive = i === activeIndex;
            dot.classList.toggle('active', isActive);
            dot.setAttribute('aria-selected', String(isActive));
        });
        counter.textContent = `${activeIndex + 1} / ${cards.length}`;
        prevBtn.disabled = activeIndex === 0;
        nextBtn.disabled = activeIndex === cards.length - 1;

        if (allowXP && xpReason && !xpAwarded && activeIndex > 0) {
            xpAwarded = true;
            addXP(5, xpReason);
        }
    }

    function goToSlide(index) {
        if (!cards.length) return;
        const targetIndex = Math.max(0, Math.min(cards.length - 1, index));
        const target = cards[targetIndex];
        const padLeft = parseFloat(window.getComputedStyle(grid).paddingLeft) || 0;
        grid.scrollTo({
            left: Math.max(0, target.offsetLeft - padLeft),
            behavior: prefersReducedMotion ? 'auto' : 'smooth'
        });
        updateUI(targetIndex);
    }

    function syncFromScroll() {
        if (!cards.length) return;
        const padLeft = parseFloat(window.getComputedStyle(grid).paddingLeft) || 0;
        const viewLeft = grid.scrollLeft + padLeft;
        let closestIndex = 0;
        let minDistance = Infinity;

        cards.forEach((card, i) => {
            const dist = Math.abs(card.offsetLeft - viewLeft);
            if (dist < minDistance) {
                minDistance = dist;
                closestIndex = i;
            }
        });

        updateUI(closestIndex);
    }

    function refresh(resetScroll = false) {
        cards = getVisibleCards();
        if (controls) {
            controls.classList.toggle('is-single', cards.length <= 1);
        }

        dotsWrap.innerHTML = '';
        dots = cards.map((card, index) => {
            const title = card.querySelector('h3')?.textContent?.trim() || `Tarjeta ${index + 1}`;
            const dot = document.createElement('button');
            dot.type = 'button';
            dot.className = index === 0 ? 'carousel-dot active' : 'carousel-dot';
            dot.setAttribute('role', 'tab');
            dot.setAttribute('aria-label', `Ver ${title}`);
            dot.setAttribute('aria-selected', String(index === 0));
            dot.addEventListener('click', () => goToSlide(index));
            dotsWrap.appendChild(dot);
            return dot;
        });

        if (resetScroll) {
            grid.scrollTo({ left: 0, behavior: 'auto' });
            updateUI(0, false);
        } else {
            updateUI(Math.min(activeIndex, Math.max(0, cards.length - 1)), false);
        }
    }

    prevBtn.addEventListener('click', () => goToSlide(activeIndex - 1));
    nextBtn.addEventListener('click', () => goToSlide(activeIndex + 1));

    grid.addEventListener('scroll', () => {
        if (rafId !== null) return;
        rafId = window.requestAnimationFrame(() => {
            syncFromScroll();
            rafId = null;
        });
    }, { passive: true });

    refresh(false);
    return { refresh };
}

document.addEventListener('DOMContentLoaded', () => {
    const heroName = document.getElementById('heroName');
    if (heroName) {
        startTypingEffect(heroName, 95);
    }

    initRetroCanvas();
    initScrollReveal();
    initSectionXPAndNav();
    initMobileMenu();
    const projectsCarousel = initMobileCarousel({
        gridId: 'projectsGrid',
        itemSelector: '.project-card',
        controlsId: 'projectsCarouselControls',
        dotsId: 'projectsDots',
        prevId: 'projectsPrevBtn',
        nextId: 'projectsNextBtn',
        counterId: 'projectsCounter',
        xpReason: 'Proyectos explorados!'
    });
    initProjectFilters(() => {
        if (projectsCarousel) projectsCarousel.refresh(true);
    });
    initMobileCarousel({
        gridId: 'skillsGrid',
        itemSelector: '.skill-card',
        controlsId: 'skillsCarouselControls',
        dotsId: 'skillsDots',
        prevId: 'skillsPrevBtn',
        nextId: 'skillsNextBtn',
        counterId: 'skillsCounter',
        xpReason: 'Skills explorados!'
    });
    initMobileCarousel({
        gridId: 'contactGrid',
        itemSelector: '.contact-card-v2',
        controlsId: 'contactCarouselControls',
        dotsId: 'contactDots',
        prevId: 'contactPrevBtn',
        nextId: 'contactNextBtn',
        counterId: 'contactCounter',
        xpReason: 'Contactos explorados!'
    });
    initSparklesAndKonami();
    initContactModal();
});
