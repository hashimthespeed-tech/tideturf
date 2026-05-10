
// --- Initialize Feather Icons ---
feather.replace();

// --- Lenis Smooth Scroll ---
const lenis = new Lenis({
    duration: 1.2,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    direction: 'vertical',
    gestureDirection: 'vertical',
    smooth: true,
    mouseMultiplier: 1,
    smoothTouch: false,
    touchMultiplier: 2,
    infinite: false,
});

function raf(time) {
    lenis.raf(time);
    requestAnimationFrame(raf);
}

requestAnimationFrame(raf);

// --- GSAP Animations ---
gsap.registerPlugin(ScrollTrigger);

// Connect GSAP to Lenis
lenis.on('scroll', ScrollTrigger.update);

gsap.ticker.add((time) => {
    lenis.raf(time * 1000);
});

gsap.ticker.lagSmoothing(0);

// --- Interactive Spotlight Logic (Scratch-off) ---
const interactiveHero = document.querySelector('.interactive-hero');
const canvas = document.getElementById('scratch-canvas');

if (interactiveHero && canvas) {
    const ctx = canvas.getContext('2d');

    // Grid to track revealed percentage
    const grid = new Set();
    const gridSize = 80; // pixels per grid cell
    let totalCells = 0;
    let revealedCells = 0;
    let isFullyRevealed = false;

    let lastX = null;
    let lastY = null;

    function initCanvas() {
        if (isFullyRevealed) return;

        const rect = interactiveHero.getBoundingClientRect();
        canvas.width = rect.width;
        canvas.height = rect.height;

        // Fill canvas with Dark BG
        ctx.globalCompositeOperation = 'source-over';
        ctx.fillStyle = '#05141D';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Set up "eraser" brush
        ctx.globalCompositeOperation = 'destination-out';
        ctx.lineWidth = 250;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        grid.clear();
        revealedCells = 0;
        const cols = Math.ceil(rect.width / gridSize);
        const rows = Math.ceil(rect.height / gridSize);
        totalCells = cols * rows;
        lastX = null;
        lastY = null;
    }

    initCanvas();
    window.addEventListener('resize', initCanvas);

    interactiveHero.addEventListener('mousemove', (e) => {
        if (isFullyRevealed) return;

        const rect = interactiveHero.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        if (lastX === null) {
            lastX = x;
            lastY = y;
            return;
        }

        ctx.beginPath();
        ctx.moveTo(lastX, lastY);
        ctx.lineTo(x, y);
        ctx.stroke();

        lastX = x;
        lastY = y;

        // Track revealed percentage
        const col = Math.floor(x / gridSize);
        const row = Math.floor(y / gridSize);

        for (let i = -1; i <= 1; i++) {
            for (let j = -1; j <= 1; j++) {
                const checkCellId = `${col + i},${row + j}`;
                if (col + i >= 0 && row + j >= 0 && !grid.has(checkCellId)) {
                    grid.add(checkCellId);
                    revealedCells++;
                }
            }
        }

        // If roughly 50% of the grid is touched, reveal the rest
        if (revealedCells / totalCells > 0.5) {
            isFullyRevealed = true;
            interactiveHero.classList.add('fully-revealed');

            canvas.style.transition = 'opacity 1s ease-out';
            canvas.style.opacity = '0';

            setTimeout(() => {
                canvas.style.display = 'none';
            }, 1000);
        }
    });

    // Mobile: instant reveal on first touch
    const isMobile = () => window.matchMedia('(max-width: 768px)').matches || ('ontouchstart' in window && window.innerWidth <= 768);

    interactiveHero.addEventListener('touchstart', (e) => {
        if (isFullyRevealed) return;

        if (isMobile()) {
            // Instantly reveal on mobile
            isFullyRevealed = true;
            interactiveHero.classList.add('fully-revealed');
            canvas.style.transition = 'opacity 0.8s ease-out';
            canvas.style.opacity = '0';
            setTimeout(() => { canvas.style.display = 'none'; }, 800);
            return;
        }

        const rect = interactiveHero.getBoundingClientRect();
        const touch = e.touches[0];
        lastX = touch.clientX - rect.left;
        lastY = touch.clientY - rect.top;
    }, { passive: true });

    interactiveHero.addEventListener('touchmove', (e) => {
        if (isFullyRevealed) return;
        const rect = interactiveHero.getBoundingClientRect();
        const touch = e.touches[0];
        const x = touch.clientX - rect.left;
        const y = touch.clientY - rect.top;

        if (lastX !== null) {
            ctx.beginPath();
            ctx.moveTo(lastX, lastY);
            ctx.lineTo(x, y);
            ctx.stroke();
        }

        lastX = x;
        lastY = y;
    }, { passive: true });
}

// --- Page Load Animations ---
const tl = gsap.timeline({ delay: 0.2 });

const revealTitles = document.querySelectorAll('.hero-content-reveal .hero-title-main');
const baseTitles = document.querySelectorAll('.hero-content-base .hero-title-main');

revealTitles.forEach((el, index) => {
    tl.from([el, baseTitles[index]], {
        y: 100,
        opacity: 0,
        ease: 'power4.out',
        duration: 1.5
    }, index * 0.1);
});

tl.from('.hero-meta', {
    opacity: 0,
    y: 20,
    duration: 1,
    ease: 'power3.out'
}, "-=1");

// --- Scroll Animations ---

// Navbar Scrolled State
ScrollTrigger.create({
    trigger: '.interactive-hero',
    start: 'top top',
    end: 99999,
    onUpdate: (self) => {
        if (self.scroll() > 50) {
            document.querySelector('.navbar').classList.add('scrolled');
        } else {
            document.querySelector('.navbar').classList.remove('scrolled');
        }
    }
});

// Fade Up Elements
const fadeUpElements = document.querySelectorAll('.fade-up');

fadeUpElements.forEach(el => {
    gsap.from(el, {
        scrollTrigger: {
            trigger: el,
            start: 'top 85%',
        },
        y: 40,
        opacity: 0,
        duration: 1,
        ease: 'power3.out'
    });
});

// Bento Grid State Retention
const bentoItems = document.querySelectorAll('.bento-item');
bentoItems.forEach(item => {
    item.addEventListener('mouseenter', () => {
        item.classList.add('is-revealed');
    });
});

// --- Consultation Form Submission (Formspree) ---
const consultationForm = document.getElementById('consultation-form');
const formSuccess = document.getElementById('form-success');
const submitBtn = document.getElementById('submit-btn');
const btnLabel = document.getElementById('btn-label');
const btnIcon = document.getElementById('btn-icon');
const btnSpinner = document.getElementById('btn-spinner');

if (consultationForm) {
    consultationForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        // Show loading state
        submitBtn.disabled = true;
        btnLabel.textContent = 'Sending...';
        btnIcon.style.display = 'none';
        btnSpinner.style.display = 'inline';

        const data = new FormData(consultationForm);

        try {
            const response = await fetch('https://formspree.io/f/mojrpwkl', {
                method: 'POST',
                body: data,
                headers: { 'Accept': 'application/json' }
            });

            if (response.ok) {
                // Hide form, show success
                consultationForm.style.transition = 'opacity 0.4s ease';
                consultationForm.style.opacity = '0';
                setTimeout(() => {
                    consultationForm.style.display = 'none';
                    formSuccess.classList.add('visible');
                    feather.replace();
                }, 400);
            } else {
                throw new Error('Submission failed');
            }
        } catch (err) {
            // Reset button on error
            submitBtn.disabled = false;
            btnLabel.textContent = 'Request Consultation';
            btnIcon.style.display = 'inline';
            btnSpinner.style.display = 'none';
            alert('Something went wrong. Please email us directly at hashimthespeed@gmail.com');
        }
    });
}
