/* ============================================
   Scroll-Driven Frame Animation + Reveal
   ============================================ */

(function () {
    "use strict";

    const FRAME_COUNT = 240;
    const FRAME_DIR = "ezgif-5681e017b6b5fe14-jpg";
    const canvas = document.getElementById("animation-canvas");
    const ctx = canvas.getContext("2d");

    /* ---------- Frame paths ---------- */
    const framePaths = [];
    for (let i = 1; i <= FRAME_COUNT; i++) {
        const num = String(i).padStart(3, "0");
        framePaths.push(`${FRAME_DIR}/ezgif-frame-${num}.jpg`);
    }

    /* ---------- State ---------- */
    const images = new Array(FRAME_COUNT);
    let loadedCount = 0;
    let currentFrame = 0;
    let targetFrame = 0;
    let isReady = false;
    let lastDrawnIndex = -1;

    /* ---------- Preload ---------- */
    function preloadImages() {
        framePaths.forEach((src, index) => {
            const img = new Image();
            img.src = src;
            img.onload = () => {
                images[index] = img;
                loadedCount++;
                if (index === 0) {
                    fitCanvas(img);
                    drawFrame(0);
                }
                if (loadedCount === FRAME_COUNT) isReady = true;
            };
            img.onerror = () => {
                console.warn(`Failed to load frame: ${src}`);
                loadedCount++;
                if (loadedCount === FRAME_COUNT) isReady = true;
            };
        });
    }

    /* ---------- Canvas sizing ---------- */
    function fitCanvas(img) {
        canvas.width = img.naturalWidth;
        canvas.height = img.naturalHeight;
    }

    /* ---------- Draw a frame ---------- */
    function drawFrame(index) {
        const img = images[index];
        if (!img) return;
        if (canvas.width !== img.naturalWidth || canvas.height !== img.naturalHeight) {
            fitCanvas(img);
        }
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    }

    /* ---------- Scroll → frame index ---------- */
    function getTargetFrame() {
        const scrollTop = window.scrollY || document.documentElement.scrollTop;
        const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
        if (maxScroll <= 0) return 0;
        const fraction = Math.min(Math.max(scrollTop / maxScroll, 0), 1);
        return Math.round(fraction * (FRAME_COUNT - 1));
    }

    /* ---------- Smooth animation loop ---------- */
    function animate() {
        if (isReady) {
            targetFrame = getTargetFrame();
            // Lerp for butter-smooth interpolation
            currentFrame += (targetFrame - currentFrame) * 0.12;
            const frameIndex = Math.round(currentFrame);
            // Only redraw when frame changes
            if (frameIndex !== lastDrawnIndex) {
                drawFrame(frameIndex);
                lastDrawnIndex = frameIndex;
            }
        }
        requestAnimationFrame(animate);
    }

    /* ---------- Start ---------- */
    preloadImages();
    requestAnimationFrame(animate);


    /* ==============================================
       Scroll-Reveal for content sections
       ============================================== */
    function initReveal() {
        const targets = document.querySelectorAll(
            '.hero-left, .hero-right, .hero-portfolio-text, .hero-socials,' +
            '.project-card, .project-numbers, .project-extra-card,' +
            '.education-col, .process-col, .quote-col,' +
            '.contact-left, .contact-right'
        );

        targets.forEach(el => el.classList.add('reveal'));

        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('visible');
                    }
                });
            },
            { threshold: 0.15, rootMargin: '0px 0px -40px 0px' }
        );

        targets.forEach(el => observer.observe(el));
    }

    // Run after DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initReveal);
    } else {
        initReveal();
    }

})();
