/* ═══════════════════════════════════════════════════════════
   EduAI PREMIUM v20.0 — Interaction Engine
   3D Neural Orb · Particles · Magnetic UI · Tilt · Parallax
   ═══════════════════════════════════════════════════════════ */

(function () {
    'use strict';

    const isTouchDevice = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0);

    /* ─── 3D NEURAL ORB (Three.js) ─────────────────────────── */
    function initNeuralOrb() {
        const container = document.getElementById('threeOrb');
        if (!container || typeof THREE === 'undefined') return;

        const scene = new THREE.Scene();
        const w = container.clientWidth || 500;
        const h = container.clientHeight || 500;

        const camera = new THREE.PerspectiveCamera(55, w / h, 0.1, 1000);
        camera.position.z = 5;

        const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
        renderer.setSize(w, h);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        container.appendChild(renderer.domElement);

        // ── Core wireframe sphere ──
        const coreGeo = new THREE.IcosahedronGeometry(1.4, 2);
        const coreMat = new THREE.MeshBasicMaterial({
            color: 0xff3d00,
            wireframe: true,
            transparent: true,
            opacity: 0.55
        });
        const core = new THREE.Mesh(coreGeo, coreMat);
        scene.add(core);

        // ── Inner glow sphere ──
        const innerGeo = new THREE.SphereGeometry(0.95, 32, 32);
        const innerMat = new THREE.MeshBasicMaterial({
            color: 0xff3d00,
            transparent: true,
            opacity: 0.18
        });
        const inner = new THREE.Mesh(innerGeo, innerMat);
        scene.add(inner);

        // Deep core
        const deepCoreGeo = new THREE.SphereGeometry(0.55, 24, 24);
        const deepCoreMat = new THREE.MeshBasicMaterial({
            color: 0xff8a50,
            transparent: true,
            opacity: 0.45
        });
        const deepCore = new THREE.Mesh(deepCoreGeo, deepCoreMat);
        scene.add(deepCore);

        // ── Particles around orb ──
        const particleCount = 900;
        const positions = new Float32Array(particleCount * 3);
        const colors = new Float32Array(particleCount * 3);

        for (let i = 0; i < particleCount; i++) {
            const radius = 2 + Math.random() * 1.8;
            const theta = Math.random() * Math.PI * 2;
            const phi = Math.acos(2 * Math.random() - 1);

            positions[i*3]   = radius * Math.sin(phi) * Math.cos(theta);
            positions[i*3+1] = radius * Math.sin(phi) * Math.sin(theta);
            positions[i*3+2] = radius * Math.cos(phi);

            const tint = Math.random();
            colors[i*3]   = 1;
            colors[i*3+1] = 0.24 + tint * 0.5;
            colors[i*3+2] = tint * 0.4;
        }

        const particleGeo = new THREE.BufferGeometry();
        particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        particleGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

        const particleMat = new THREE.PointsMaterial({
            size: 0.045,
            transparent: true,
            opacity: 0.9,
            vertexColors: true,
            blending: THREE.AdditiveBlending,
            depthWrite: false
        });
        const particles = new THREE.Points(particleGeo, particleMat);
        scene.add(particles);

        // ── Orbiting rings ──
        const ring1 = new THREE.Mesh(
            new THREE.TorusGeometry(2.2, 0.006, 8, 100),
            new THREE.MeshBasicMaterial({ color: 0xff8a50, transparent: true, opacity: 0.4 })
        );
        scene.add(ring1);

        const ring2 = new THREE.Mesh(
            new THREE.TorusGeometry(2.6, 0.004, 8, 100),
            new THREE.MeshBasicMaterial({ color: 0xff3d00, transparent: true, opacity: 0.3 })
        );
        ring2.rotation.x = Math.PI / 3;
        scene.add(ring2);

        const ring3 = new THREE.Mesh(
            new THREE.TorusGeometry(3.0, 0.003, 8, 100),
            new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.18 })
        );
        ring3.rotation.x = Math.PI / 2;
        ring3.rotation.y = Math.PI / 4;
        scene.add(ring3);

        // ── Mouse parallax ──
        let mouseX = 0, mouseY = 0;
        let targetX = 0, targetY = 0;
        window.addEventListener('mousemove', (e) => {
            mouseX = (e.clientX / window.innerWidth - 0.5) * 0.6;
            mouseY = (e.clientY / window.innerHeight - 0.5) * 0.6;
        });

        const clock = new THREE.Clock();
        function animate() {
            requestAnimationFrame(animate);
            const t = clock.getElapsedTime();

            targetX += (mouseX - targetX) * 0.05;
            targetY += (mouseY - targetY) * 0.05;

            core.rotation.x = t * 0.15 + targetY;
            core.rotation.y = t * 0.2 + targetX;
            inner.rotation.x = -t * 0.1;
            inner.rotation.y = -t * 0.15;
            deepCore.rotation.x = t * 0.3;
            deepCore.rotation.y = -t * 0.25;

            const pulse = 1 + Math.sin(t * 1.5) * 0.06;
            core.scale.set(pulse, pulse, pulse);

            const pulse2 = 1 + Math.sin(t * 2) * 0.1;
            deepCore.scale.set(pulse2, pulse2, pulse2);

            particles.rotation.y = t * 0.08 + targetX * 0.5;
            particles.rotation.x = targetY * 0.3;

            ring1.rotation.z = t * 0.3;
            ring2.rotation.z = -t * 0.2;
            ring3.rotation.z = t * 0.15;

            renderer.render(scene, camera);
        }
        animate();

        function onResize() {
            const W = container.clientWidth;
            const H = container.clientHeight;
            if (W === 0 || H === 0) return;
            camera.aspect = W / H;
            camera.updateProjectionMatrix();
            renderer.setSize(W, H);
        }
        window.addEventListener('resize', onResize);
    }

    /* ─── 3D ROTATING CUBE (Three.js) ───────────────────────── */
    function initRotatingCube() {
        const container = document.getElementById('threeCube');
        if (!container || typeof THREE === 'undefined') return;

        const scene = new THREE.Scene();
        const w = container.clientWidth || 400;
        const h = container.clientHeight || 400;

        const camera = new THREE.PerspectiveCamera(55, w / h, 0.1, 100);
        camera.position.z = 5;

        const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
        renderer.setSize(w, h);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        container.appendChild(renderer.domElement);

        // Group to hold multiple shapes
        const group = new THREE.Group();
        scene.add(group);

        // Wireframe cube
        const cubeGeo = new THREE.BoxGeometry(1.6, 1.6, 1.6);
        const cubeEdges = new THREE.EdgesGeometry(cubeGeo);
        const cubeMat = new THREE.LineBasicMaterial({ color: 0xff3d00, transparent: true, opacity: 0.7 });
        const cube = new THREE.LineSegments(cubeEdges, cubeMat);
        group.add(cube);

        // Inner solid cube
        const innerCubeGeo = new THREE.BoxGeometry(0.8, 0.8, 0.8);
        const innerCubeMat = new THREE.MeshBasicMaterial({
            color: 0xff3d00,
            transparent: true,
            opacity: 0.15,
            wireframe: true
        });
        const innerCube = new THREE.Mesh(innerCubeGeo, innerCubeMat);
        group.add(innerCube);

        // Outer wireframe sphere
        const sphereGeo = new THREE.IcosahedronGeometry(2.4, 1);
        const sphereMat = new THREE.MeshBasicMaterial({
            color: 0xff8a50,
            wireframe: true,
            transparent: true,
            opacity: 0.25
        });
        const sphere = new THREE.Mesh(sphereGeo, sphereMat);
        group.add(sphere);

        // Orbiting dots
        const dotMat = new THREE.MeshBasicMaterial({ color: 0xff3d00, transparent: true, opacity: 0.9 });
        const dots = [];
        for (let i = 0; i < 6; i++) {
            const dot = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 12), dotMat);
            dots.push(dot);
            group.add(dot);
        }

        // Mouse parallax
        let mouseX = 0, mouseY = 0;
        let targetX = 0, targetY = 0;
        window.addEventListener('mousemove', (e) => {
            mouseX = (e.clientX / window.innerWidth - 0.5) * 0.8;
            mouseY = (e.clientY / window.innerHeight - 0.5) * 0.8;
        });

        const clock = new THREE.Clock();
        function animate() {
            requestAnimationFrame(animate);
            const t = clock.getElapsedTime();

            targetX += (mouseX - targetX) * 0.05;
            targetY += (mouseY - targetY) * 0.05;

            cube.rotation.x = t * 0.3 + targetY * 0.5;
            cube.rotation.y = t * 0.4 + targetX * 0.5;
            innerCube.rotation.x = -t * 0.5;
            innerCube.rotation.y = -t * 0.6;
            sphere.rotation.y = -t * 0.15;
            sphere.rotation.x = -t * 0.1;

            dots.forEach((d, i) => {
                const speed = 0.4 + i * 0.1;
                const radius = 2.4;
                const angle = t * speed + (i * Math.PI * 2 / dots.length);
                d.position.x = Math.cos(angle) * radius;
                d.position.y = Math.sin(angle) * radius * 0.7;
                d.position.z = Math.sin(angle) * radius * 0.5;
            });

            group.rotation.y = targetX * 0.3;
            group.rotation.x = targetY * 0.3;

            renderer.render(scene, camera);
        }
        animate();

        function onResize() {
            const W = container.clientWidth;
            const H = container.clientHeight;
            if (W === 0 || H === 0) return;
            camera.aspect = W / H;
            camera.updateProjectionMatrix();
            renderer.setSize(W, H);
        }
        window.addEventListener('resize', onResize);
    }

    /* ─── PARTICLE BACKGROUND CANVAS ─────────────────────────── */
    function initParticleBackground() {
        const canvas = document.getElementById('particleCanvas');
        if (!canvas) return;
        const ctx = canvas.getContext('2d');

        let particles = [];
        const PARTICLE_COUNT = window.innerWidth < 768 ? 30 : 60;
        let W = window.innerWidth;
        let H = window.innerHeight;
        canvas.width = W;
        canvas.height = H;

        class Particle {
            constructor() {
                this.x = Math.random() * W;
                this.y = Math.random() * H;
                this.vx = (Math.random() - 0.5) * 0.3;
                this.vy = (Math.random() - 0.5) * 0.3;
                this.size = Math.random() * 2 + 0.5;
                this.opacity = Math.random() * 0.4 + 0.1;
            }
            update() {
                this.x += this.vx;
                this.y += this.vy;
                if (this.x < 0 || this.x > W) this.vx *= -1;
                if (this.y < 0 || this.y > H) this.vy *= -1;
            }
            draw() {
                ctx.beginPath();
                ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(255, 138, 80, ${this.opacity})`;
                ctx.fill();
            }
        }

        for (let i = 0; i < PARTICLE_COUNT; i++) particles.push(new Particle());

        function drawConnections() {
            for (let i = 0; i < particles.length; i++) {
                for (let j = i + 1; j < particles.length; j++) {
                    const dx = particles[i].x - particles[j].x;
                    const dy = particles[i].y - particles[j].y;
                    const dist = Math.sqrt(dx*dx + dy*dy);
                    if (dist < 140) {
                        ctx.beginPath();
                        ctx.moveTo(particles[i].x, particles[i].y);
                        ctx.lineTo(particles[j].x, particles[j].y);
                        ctx.strokeStyle = `rgba(255, 61, 0, ${(1 - dist/140) * 0.12})`;
                        ctx.lineWidth = 0.5;
                        ctx.stroke();
                    }
                }
            }
        }

        function animate() {
            ctx.clearRect(0, 0, W, H);
            particles.forEach(p => { p.update(); p.draw(); });
            drawConnections();
            requestAnimationFrame(animate);
        }
        animate();

        window.addEventListener('resize', () => {
            W = window.innerWidth;
            H = window.innerHeight;
            canvas.width = W;
            canvas.height = H;
        });
    }

    /* ─── MAGNETIC BUTTONS ──────────────────────────────────── */
    function initMagneticButtons() {
        if (isTouchDevice) return;
        document.querySelectorAll('.btn-magnetic').forEach(btn => {
            btn.addEventListener('mousemove', (e) => {
                const rect = btn.getBoundingClientRect();
                const x = e.clientX - rect.left - rect.width / 2;
                const y = e.clientY - rect.top - rect.height / 2;
                btn.style.transform = `translate(${x * 0.2}px, ${y * 0.35}px)`;
            });
            btn.addEventListener('mouseleave', () => {
                btn.style.transform = 'translate(0, 0)';
            });
        });
    }

    /* ─── 3D TILT CARDS ─────────────────────────────────────── */
    function initTiltCards() {
        if (isTouchDevice) return;
        document.querySelectorAll('.tilt-3d').forEach(card => {
            card.addEventListener('mousemove', (e) => {
                const rect = card.getBoundingClientRect();
                const x = e.clientX - rect.left;
                const y = e.clientY - rect.top;
                const cx = rect.width / 2;
                const cy = rect.height / 2;
                const rotX = ((y - cy) / cy) * -6;
                const rotY = ((x - cx) / cx) * 6;
                card.style.transform = `perspective(1000px) rotateX(${rotX}deg) rotateY(${rotY}deg) scale(1.02)`;
            });
            card.addEventListener('mouseleave', () => {
                card.style.transform = 'perspective(1000px) rotateX(0) rotateY(0) scale(1)';
            });
        });
    }

    /* ─── REVEAL ON SCROLL ──────────────────────────────────── */
    function initRevealAnimation() {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const delay = parseInt(entry.target.dataset.revealDelay) || 0;
                    setTimeout(() => {
                        entry.target.classList.add('visible');
                        if (entry.target.querySelector('[data-counter]')) {
                            animateCounter(entry.target);
                        }
                    }, delay);
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });

        document.querySelectorAll('[data-reveal]').forEach(el => observer.observe(el));

        // Above-fold elements
        setTimeout(() => {
            document.querySelectorAll('.hero-premium [data-reveal]').forEach(el => {
                const delay = parseInt(el.dataset.revealDelay) || 0;
                setTimeout(() => {
                    el.classList.add('visible');
                    if (el.querySelector('[data-counter]')) {
                        animateCounter(el);
                    }
                }, delay);
            });
        }, 200);
    }

    /* ─── COUNTER ANIMATION ─────────────────────────────────── */
    function animateCounter(scope) {
        const valEls = scope.querySelectorAll('[data-counter]');
        valEls.forEach(el => {
            const target = parseFloat(el.dataset.counter);
            const prefix = el.dataset.prefix || '';
            const suffix = el.dataset.suffix || '';
            const duration = 2200;
            const start = performance.now();

            function update(now) {
                const elapsed = now - start;
                const progress = Math.min(elapsed / duration, 1);
                const eased = 1 - Math.pow(1 - progress, 3);
                let current = eased * target;

                let display;
                if (target >= 1000) {
                    display = prefix + Math.floor(current / 1000) + suffix;
                } else {
                    display = prefix + Math.floor(current) + suffix;
                }
                el.textContent = display;

                if (progress < 1) requestAnimationFrame(update);
            }
            requestAnimationFrame(update);
        });

        // Animate progress bars
        scope.querySelectorAll('.bar-fill').forEach(bar => {
            setTimeout(() => {
                bar.style.width = (bar.dataset.width || '80') + '%';
            }, 200);
        });
    }

    /* ─── CUSTOM CURSOR ─────────────────────────────────────── */
    function initCustomCursor() {
        if (isTouchDevice) return;
        const dot = document.getElementById('cursorDot');
        const ring = document.getElementById('cursorRing');
        if (!dot || !ring) return;

        let mx = 0, my = 0;
        let rx = 0, ry = 0;

        window.addEventListener('mousemove', (e) => {
            mx = e.clientX;
            my = e.clientY;
            dot.style.transform = `translate(${mx}px, ${my}px) translate(-50%, -50%)`;
        });

        function loop() {
            rx += (mx - rx) * 0.18;
            ry += (my - ry) * 0.18;
            ring.style.transform = `translate(${rx}px, ${ry}px) translate(-50%, -50%)`;
            requestAnimationFrame(loop);
        }
        loop();

        // Hover state
        document.querySelectorAll('a, button, .feature-card, .stat-glass, .nav-link, .bento-card, .partner-chip, .float-chip').forEach(el => {
            el.addEventListener('mouseenter', () => {
                dot.classList.add('hover');
                ring.classList.add('hover');
            });
            el.addEventListener('mouseleave', () => {
                dot.classList.remove('hover');
                ring.classList.remove('hover');
            });
        });
    }

    /* ─── SCROLL PROGRESS BAR ───────────────────────────────── */
    function initScrollProgress() {
        const bar = document.getElementById('scrollProgress');
        if (!bar) return;
        function update() {
            const scrolled = window.scrollY;
            const total = document.documentElement.scrollHeight - window.innerHeight;
            const pct = total > 0 ? (scrolled / total) * 100 : 0;
            bar.style.width = pct + '%';
        }
        window.addEventListener('scroll', update, { passive: true });
        update();
    }

    /* ─── NAV ACTIVE LINK ON SCROLL ─────────────────────────── */
    function initNavSpy() {
        const sections = document.querySelectorAll('section[id]');
        const links = document.querySelectorAll('.nav-link');
        if (!sections.length || !links.length) return;

        function update() {
            const scrollY = window.scrollY + 120;
            let current = 'home';
            sections.forEach(s => {
                if (s.offsetTop <= scrollY) current = s.id;
            });
            links.forEach(l => {
                l.classList.toggle('active', l.getAttribute('href') === '#' + current);
            });
        }
        window.addEventListener('scroll', update, { passive: true });
        update();
    }

    /* ─── SMOOTH SCROLL ─────────────────────────────────────── */
    function initSmoothScroll() {
        document.querySelectorAll('a[href^="#"]').forEach(a => {
            a.addEventListener('click', (e) => {
                const href = a.getAttribute('href');
                if (href === '#' || href.length < 2) return;
                const target = document.querySelector(href);
                if (target) {
                    e.preventDefault();
                    const top = target.getBoundingClientRect().top + window.scrollY - 90;
                    window.scrollTo({ top, behavior: 'smooth' });
                }
            });
        });
    }

    /* ─── HERO PARALLAX (mesh blobs) ────────────────────────── */
    function initMeshParallax() {
        if (isTouchDevice) return;
        const blobs = document.querySelectorAll('.mesh-blob');
        let mx = 0, my = 0;
        window.addEventListener('mousemove', (e) => {
            mx = (e.clientX / window.innerWidth - 0.5);
            my = (e.clientY / window.innerHeight - 0.5);
        });
        function loop() {
            blobs.forEach((b, i) => {
                const speed = (i + 1) * 12;
                b.style.translate = `${mx * speed}px ${my * speed}px`;
            });
            requestAnimationFrame(loop);
        }
        loop();
    }

    /* ─── INIT ALL ──────────────────────────────────────────── */
    function init() {
        initParticleBackground();
        initNeuralOrb();
        initRotatingCube();
        initMagneticButtons();
        initTiltCards();
        initRevealAnimation();
        initCustomCursor();
        initSmoothScroll();
        initScrollProgress();
        initNavSpy();
        initMeshParallax();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
