// منع رسائل التأكيد الافتراضية للمتصفح نهائياً في هذه الصفحة
window.confirm = function () { return false; };
// 1. نظام الإشعارات الاحترافي الأساسي
window.showToast = function (message, type = 'success') {
    let container = document.getElementById('toast-container');
    if (!container) {
        container = document.createElement('div');
        container.id = 'toast-container';
        document.body.appendChild(container);
    }

    // تحديد الأيقونة حسب نوع الإشعار
    let iconClass = 'fas fa-check-circle';
    if (type === 'error' || type === '✨') {
        iconClass = 'fas fa-exclamation-circle';
        type = 'error';
    } else if (type === 'info') {
        iconClass = 'fas fa-info-circle';
    } else if (type === 'warning') {
        iconClass = 'fas fa-exclamation-triangle';
    }

    // إنشاء الإشعار
    const toast = document.createElement('div');
    toast.className = `glass-toast toast-${type}`;

    // لو الرسالة فيها أيقونة أصلاً هنشيل الأيقونة الافتراضية
    let finalIcon = '';
    if (!message.match(/^\p{Emoji}/u)) {
        finalIcon = `<div class="toast-icon"><i class="${iconClass}"></i></div>`;
    }

    toast.innerHTML = `
        ${finalIcon}
        <div class="toast-message">${message}</div>
    `;

    // إضافته للشاشة وتكديسه
    container.appendChild(toast);

    // إخفاء الإشعار وإزالته من الـ DOM
    setTimeout(() => {
        toast.classList.add('hide');
        setTimeout(() => toast.remove(), 400);
    }, 3000);
};

// 2. السطر السحري: تحويل أي Alert في الموقع للـ Toast الجديد
window.alert = function (message) {
    showToast(message, 'error');
};
// ==========================================
//  1. Core Setup (Theme & Scroll) 
// ==========================================

if ('scrollRestoration' in history) { history.scrollRestoration = 'manual'; }
window.onbeforeunload = function () { window.scrollTo(0, 0); };

const initTheme = () => {
    let currentTheme = localStorage.getItem('theme');
    if (!currentTheme) {
        currentTheme = 'light';
        localStorage.setItem('theme', 'light');
    }
    document.documentElement.setAttribute('data-theme', currentTheme);
};
initTheme();

document.addEventListener('DOMContentLoaded', () => {
    window.scrollTo(0, 0);

    const themeToggles = document.querySelectorAll('#themeToggle, .theme-toggle-btn');
    themeToggles.forEach(btn => {
        btn.addEventListener('click', () => {
            let theme = document.documentElement.getAttribute('data-theme');
            let newTheme = theme === 'dark' ? 'light' : 'dark';
            document.documentElement.setAttribute('data-theme', newTheme);
            localStorage.setItem('theme', newTheme);
        });
    });

    // ==========================================
    //  2. UI & Navigation 
    // ==========================================

    const indicator = document.querySelector('.sliding-indicator');
    const items = document.querySelectorAll('.nav-item');

    function moveIndicator(item, animate = true) {
        if (!indicator || !item) return;
        indicator.style.transition = animate ? 'transform 0.4s cubic-bezier(0.25, 1, 0.5, 1), width 0.4s cubic-bezier(0.25, 1, 0.5, 1)' : 'none';
        indicator.style.width = `${item.offsetWidth}px`;
        indicator.style.transform = `translateX(${item.offsetLeft}px)`;
        items.forEach(nav => nav.classList.remove('active'));
        item.classList.add('active');
    }

    if (items.length > 0) {
        const activeItem = document.querySelector('.nav-item.active') || items[0];
        window.addEventListener('load', () => setTimeout(() => moveIndicator(activeItem, false), 100));
        window.addEventListener('resize', () => {
            const currentActive = document.querySelector('.nav-item.active');
            if (currentActive) moveIndicator(currentActive, false);
        });
        items.forEach(item => {
            item.addEventListener('click', function () { moveIndicator(this, true); });
        });
    }

    // Fix 5: Disable Lenis on touch/mobile devices to prevent scroll lag
    const isTouchDevice = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0);
    if (typeof Lenis !== 'undefined' && !isTouchDevice) {
        const lenis = new Lenis({ duration: 1.2, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), smooth: true });
        function raf(time) { lenis.raf(time); requestAnimationFrame(raf); }
        requestAnimationFrame(raf);
    }

    const blurObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                setTimeout(() => { entry.target.classList.add('active'); }, 100);
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1, rootMargin: "0px 0px -50px 0px" });

    document.querySelectorAll('.blur-reveal').forEach(el => blurObserver.observe(el));

    const getStartedBtn = document.getElementById('getStartedBtn');
    const roleModal = document.getElementById('roleModal');
    const closeRoleModalBtn = document.getElementById('closeRoleModal');
    if (getStartedBtn && roleModal) {
        getStartedBtn.addEventListener('click', () => roleModal.classList.add('active'));
        closeRoleModalBtn.addEventListener('click', () => roleModal.classList.remove('active'));
        window.addEventListener('click', (e) => { if (e.target === roleModal) roleModal.classList.remove('active'); });
    }

    const scrollTopBtn = document.getElementById('scrollTopBtn');
    if (scrollTopBtn) {
        window.addEventListener('scroll', () => {
            scrollTopBtn.classList.toggle('active', window.scrollY > 300);
        });
        scrollTopBtn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
    }
});

window.switchAuth = function (type) {
    const slider = document.getElementById('authSlider');
    if (slider) slider.style.transform = type === 'register' ? 'translateX(-50%)' : 'translateX(0)';
};

// ==========================================
//  3. Background WebGL (Dark Mode) 
// ==========================================
(function () {
    if (typeof THREE === 'undefined') return;
    if (window.innerWidth <= 768) return; // FIX 1: completely disable WebGL Background on Mobile to prevent severe lag

    const CONFIG = {
        mouseForce: 20, cursorSize: 100,
        isViscous: false, /*  قفلنا حسابات اللزوجة عشان بتسحب رامات  */
        viscous: 30,
        iterationsViscous: 1,
        iterationsPoisson: 8, /*  نزلنا العمليات الحسابية من 32 لـ 8  */
        dt: 0.016,
        BFECC: false, /*  قفلنا مصحح الجودة المعقد  */
        resolution: 0.25, /*  الريندر بقى بربع الجودة (هيفضل شكله حلو بس أسرع 4 مرات) */
        isBounce: false, colors: ['#2825d3', '#205596', '#084382'],
        autoDemo: true, autoSpeed: 0.5, autoIntensity: 2.2,
        takeoverDuration: 0.25, autoResumeDelay: 1000, autoRampDuration: 0.6,
    };
    function makePaletteTexture(stops) {
        let arr = (Array.isArray(stops) && stops.length > 0) ? (stops.length === 1 ? [stops[0], stops[0]] : stops) : ['#ffffff', '#ffffff'];
        const w = arr.length; const data = new Uint8Array(w * 4);
        for (let i = 0; i < w; i++) {
            const c = new THREE.Color(arr[i]);
            data[i * 4 + 0] = Math.round(c.r * 255); data[i * 4 + 1] = Math.round(c.g * 255);
            data[i * 4 + 2] = Math.round(c.b * 255); data[i * 4 + 3] = 255;
        }
        const tex = new THREE.DataTexture(data, w, 1, THREE.RGBAFormat);
        tex.magFilter = THREE.LinearFilter; tex.minFilter = THREE.LinearFilter;
        tex.wrapS = THREE.ClampToEdgeWrapping; tex.wrapT = THREE.ClampToEdgeWrapping;
        tex.generateMipmaps = false; tex.needsUpdate = true; return tex;
    }

    const paletteTex = makePaletteTexture(CONFIG.colors);
    const bgVec4 = new THREE.Vector4(0, 0, 0, 0);

    const Common = {
        width: 0, height: 0, aspect: 1, pixelRatio: 1, fboWidth: null, fboHeight: null,
        time: 0, delta: 0, container: null, renderer: null, clock: null,
        init(container) {
            this.container = container; this.pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
            this.resize(); this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
            this.renderer.autoClear = false; this.renderer.setClearColor(new THREE.Color(0x000000), 0);
            this.renderer.setPixelRatio(this.pixelRatio); this.renderer.setSize(this.width, this.height);
            this.renderer.domElement.style.width = '100vw'; this.renderer.domElement.style.height = '100vh';
            this.renderer.domElement.style.display = 'block'; this.clock = new THREE.Clock(); this.clock.start();
        },
        resize() {
            this.width = window.innerWidth; this.height = window.innerHeight;
            this.aspect = this.width / this.height;
            if (this.renderer) this.renderer.setSize(this.width, this.height, false);
        },
        update() { this.delta = this.clock.getDelta(); this.time += this.delta; }
    };

    const Mouse = {
        mouseMoved: false, coords: new THREE.Vector2(), coords_old: new THREE.Vector2(), diff: new THREE.Vector2(),
        timer: null, container: null, docTarget: null, listenerTarget: null,
        isHoverInside: false, hasUserControl: false, isAutoActive: false, autoIntensity: 2.0,
        takeoverActive: false, takeoverStartTime: 0, takeoverDuration: 0.25,
        takeoverFrom: new THREE.Vector2(), takeoverTo: new THREE.Vector2(), onInteract: null,
        init(container) {
            this.container = container; this.docTarget = container.ownerDocument || null;
            const win = (this.docTarget && this.docTarget.defaultView) || window; if (!win) return;
            this.listenerTarget = win;
            this._onMouseMove = this.onDocumentMouseMove.bind(this); this._onTouchStart = this.onDocumentTouchStart.bind(this);
            this._onTouchMove = this.onDocumentTouchMove.bind(this); this._onTouchEnd = this.onTouchEnd.bind(this);
            this._onDocLeave = this.onDocumentLeave.bind(this);
            win.addEventListener('mousemove', this._onMouseMove); win.addEventListener('touchstart', this._onTouchStart, { passive: true });
            win.addEventListener('touchmove', this._onTouchMove, { passive: true }); win.addEventListener('touchend', this._onTouchEnd);
            if (this.docTarget) this.docTarget.addEventListener('mouseleave', this._onDocLeave);
        },
        dispose() { },
        isPointInside(cx, cy) { return true; },
        updateHoverState(cx, cy) { this.isHoverInside = this.isPointInside(cx, cy); return this.isHoverInside; },
        setCoords(x, y) {
            const nx = x / window.innerWidth; const ny = y / window.innerHeight;
            this.coords.set(nx * 2 - 1, -(ny * 2 - 1)); this.mouseMoved = true;
            if (this.timer) clearTimeout(this.timer); this.timer = setTimeout(() => { this.mouseMoved = false; }, 100);
        },
        setNormalized(nx, ny) { this.coords.set(nx, ny); this.mouseMoved = true; },
        onDocumentMouseMove(e) {
            if (!this.updateHoverState(e.clientX, e.clientY)) return; if (this.onInteract) this.onInteract();
            if (this.isAutoActive && !this.hasUserControl && !this.takeoverActive) {
                const nx = e.clientX / window.innerWidth; const ny = e.clientY / window.innerHeight;
                this.takeoverFrom.copy(this.coords); this.takeoverTo.set(nx * 2 - 1, -(ny * 2 - 1));
                this.takeoverStartTime = performance.now(); this.takeoverActive = true;
                this.hasUserControl = true; this.isAutoActive = false; return;
            }
            this.setCoords(e.clientX, e.clientY); this.hasUserControl = true;
        },
        onDocumentTouchStart(e) { if (e.touches.length !== 1) return; const t = e.touches[0]; if (this.onInteract) this.onInteract(); this.setCoords(t.clientX, t.clientY); this.hasUserControl = true; },
        onDocumentTouchMove(e) { if (e.touches.length !== 1) return; const t = e.touches[0]; if (this.onInteract) this.onInteract(); this.setCoords(t.clientX, t.clientY); },
        onTouchEnd() { this.isHoverInside = false; }, onDocumentLeave() { this.isHoverInside = false; },
        update() {
            if (this.takeoverActive) {
                const t = (performance.now() - this.takeoverStartTime) / (this.takeoverDuration * 1000);
                if (t >= 1) { this.takeoverActive = false; this.coords.copy(this.takeoverTo); this.coords_old.copy(this.coords); this.diff.set(0, 0); }
                else { const k = t * t * (3 - 2 * t); this.coords.copy(this.takeoverFrom).lerp(this.takeoverTo, k); }
            }
            this.diff.subVectors(this.coords, this.coords_old); this.coords_old.copy(this.coords);
            if (this.coords_old.x === 0 && this.coords_old.y === 0) this.diff.set(0, 0);
            if (this.isAutoActive && !this.takeoverActive) this.diff.multiplyScalar(this.autoIntensity);
        }
    };

    class AutoDriver {
        constructor(mouse, manager, opts) {
            this.mouse = mouse; this.manager = manager; this.enabled = opts.enabled; this.speed = opts.speed;
            this.resumeDelay = opts.resumeDelay || 3000; this.rampDurationMs = (opts.rampDuration || 0) * 1000;
            this.active = false; this.current = new THREE.Vector2(0, 0); this.target = new THREE.Vector2();
            this.lastTime = performance.now(); this.activationTime = 0; this.margin = 0.2; this._tmpDir = new THREE.Vector2();
            this.pickNewTarget();
        }
        pickNewTarget() { const r = Math.random; this.target.set((r() * 2 - 1) * (1 - this.margin), (r() * 2 - 1) * (1 - this.margin)); }
        forceStop() { this.active = false; this.mouse.isAutoActive = false; }
        update() {
            if (!this.enabled) return; const now = performance.now(); const idle = now - this.manager.lastUserInteraction;
            if (idle < this.resumeDelay) { if (this.active) this.forceStop(); return; }
            if (this.mouse.isHoverInside) { if (this.active) this.forceStop(); return; }
            if (!this.active) { this.active = true; this.current.copy(this.mouse.coords); this.lastTime = now; this.activationTime = now; }
            this.mouse.isAutoActive = true; let dtSec = (now - this.lastTime) / 1000; this.lastTime = now;
            if (dtSec > 0.2) dtSec = 0.016; const dir = this._tmpDir.subVectors(this.target, this.current); const dist = dir.length();
            if (dist < 0.01) { this.pickNewTarget(); return; } dir.normalize(); let ramp = 1;
            if (this.rampDurationMs > 0) { const t = Math.min(1, (now - this.activationTime) / this.rampDurationMs); ramp = t * t * (3 - 2 * t); }
            const step = this.speed * dtSec * ramp; const move = Math.min(step, dist);
            this.current.addScaledVector(dir, move); this.mouse.setNormalized(this.current.x, this.current.y);
        }
    }

    const face_vert = `attribute vec3 position; uniform vec2 px; uniform vec2 boundarySpace; varying vec2 uv; precision highp float; void main(){ vec3 pos = position; vec2 scale = 1.0 - boundarySpace * 2.0; pos.xy = pos.xy * scale; uv = vec2(0.5)+(pos.xy)*0.5; gl_Position = vec4(pos, 1.0); }`;
    const line_vert = `attribute vec3 position; uniform vec2 px; precision highp float; varying vec2 uv; void main(){ vec3 pos = position; uv = 0.5 + pos.xy * 0.5; vec2 n = sign(pos.xy); pos.xy = abs(pos.xy) - px * 1.0; pos.xy *= n; gl_Position = vec4(pos, 1.0); }`;
    const mouse_vert = `precision highp float; attribute vec3 position; attribute vec2 uv; uniform vec2 center; uniform vec2 scale; uniform vec2 px; varying vec2 vUv; void main(){ vec2 pos = position.xy * scale * 2.0 * px + center; vUv = uv; gl_Position = vec4(pos, 0.0, 1.0); }`;
    const advection_frag = `precision highp float; uniform sampler2D velocity; uniform float dt; uniform bool isBFECC; uniform vec2 fboSize; uniform vec2 px; varying vec2 uv; void main(){ vec2 ratio = max(fboSize.x, fboSize.y) / fboSize; if(isBFECC == false){ vec2 vel = texture2D(velocity, uv).xy; vec2 uv2 = uv - vel * dt * ratio; vec2 newVel = texture2D(velocity, uv2).xy; gl_FragColor = vec4(newVel, 0.0, 0.0); } else { vec2 spot_new = uv; vec2 vel_old = texture2D(velocity, uv).xy; vec2 spot_old = spot_new - vel_old * dt * ratio; vec2 vel_new1 = texture2D(velocity, spot_old).xy; vec2 spot_new2 = spot_old + vel_new1 * dt * ratio; vec2 error = spot_new2 - spot_new; vec2 spot_new3 = spot_new - error / 2.0; vec2 vel_2 = texture2D(velocity, spot_new3).xy; vec2 spot_old2 = spot_new3 - vel_2 * dt * ratio; vec2 newVel2 = texture2D(velocity, spot_old2).xy; gl_FragColor = vec4(newVel2, 0.0, 0.0); } }`;
    const color_frag = `precision highp float; uniform sampler2D velocity; uniform sampler2D palette; uniform vec4 bgColor; varying vec2 uv; void main(){ vec2 vel = texture2D(velocity, uv).xy; float lenv = clamp(length(vel), 0.0, 1.0); vec3 c = texture2D(palette, vec2(lenv, 0.5)).rgb; vec3 outRGB = mix(bgColor.rgb, c, lenv); float outA = mix(bgColor.a, 1.0, lenv); gl_FragColor = vec4(outRGB, outA); }`;
    const divergence_frag = `precision highp float; uniform sampler2D velocity; uniform float dt; uniform vec2 px; varying vec2 uv; void main(){ float x0 = texture2D(velocity, uv-vec2(px.x, 0.0)).x; float x1 = texture2D(velocity, uv+vec2(px.x, 0.0)).x; float y0 = texture2D(velocity, uv-vec2(0.0, px.y)).y; float y1 = texture2D(velocity, uv+vec2(0.0, px.y)).y; float divergence = (x1 - x0 + y1 - y0) / 2.0; gl_FragColor = vec4(divergence / dt); }`;
    const externalForce_frag = `precision highp float; uniform vec2 force; uniform vec2 center; uniform vec2 scale; uniform vec2 px; varying vec2 vUv; void main(){ vec2 circle = (vUv - 0.5) * 2.0; float d = 1.0 - min(length(circle), 1.0); d *= d; gl_FragColor = vec4(force * d, 0.0, 1.0); }`;
    const poisson_frag = `precision highp float; uniform sampler2D pressure; uniform sampler2D divergence; uniform vec2 px; varying vec2 uv; void main(){ float p0 = texture2D(pressure, uv + vec2(px.x * 2.0, 0.0)).r; float p1 = texture2D(pressure, uv - vec2(px.x * 2.0, 0.0)).r; float p2 = texture2D(pressure, uv + vec2(0.0, px.y * 2.0)).r; float p3 = texture2D(pressure, uv - vec2(0.0, px.y * 2.0)).r; float div = texture2D(divergence, uv).r; float newP = (p0 + p1 + p2 + p3) / 4.0 - div; gl_FragColor = vec4(newP); }`;
    const pressure_frag = `precision highp float; uniform sampler2D pressure; uniform sampler2D velocity; uniform vec2 px; uniform float dt; varying vec2 uv; void main(){ float step = 1.0; float p0 = texture2D(pressure, uv + vec2(px.x * step, 0.0)).r; float p1 = texture2D(pressure, uv - vec2(px.x * step, 0.0)).r; float p2 = texture2D(pressure, uv + vec2(0.0, px.y * step)).r; float p3 = texture2D(pressure, uv - vec2(0.0, px.y * step)).r; vec2 v = texture2D(velocity, uv).xy; vec2 gradP = vec2(p0 - p1, p2 - p3) * 0.5; v = v - gradP * dt; gl_FragColor = vec4(v, 0.0, 1.0); }`;
    const viscous_frag = `precision highp float; uniform sampler2D velocity; uniform sampler2D velocity_new; uniform float v; uniform vec2 px; uniform float dt; varying vec2 uv; void main(){ vec2 old  = texture2D(velocity, uv).xy; vec2 new0 = texture2D(velocity_new, uv + vec2(px.x * 2.0, 0.0)).xy; vec2 new1 = texture2D(velocity_new, uv - vec2(px.x * 2.0, 0.0)).xy; vec2 new2 = texture2D(velocity_new, uv + vec2(0.0, px.y * 2.0)).xy; vec2 new3 = texture2D(velocity_new, uv - vec2(0.0, px.y * 2.0)).xy; vec2 newv = 4.0 * old + v * dt * (new0 + new1 + new2 + new3); newv /= 4.0 * (1.0 + v * dt); gl_FragColor = vec4(newv, 0.0, 0.0); }`;

    class ShaderPass {
        constructor(props) { this.props = props || {}; this.uniforms = this.props.material?.uniforms; this.scene = null; this.camera = null; this.material = null; this.geometry = null; this.plane = null; }
        init() { this.scene = new THREE.Scene(); this.camera = new THREE.Camera(); if (this.uniforms) { this.material = new THREE.RawShaderMaterial(this.props.material); this.geometry = new THREE.PlaneGeometry(2.0, 2.0); this.plane = new THREE.Mesh(this.geometry, this.material); this.scene.add(this.plane); } }
        update() { Common.renderer.setRenderTarget(this.props.output || null); Common.renderer.render(this.scene, this.camera); Common.renderer.setRenderTarget(null); }
    }

    class Advection extends ShaderPass {
        constructor(simProps) { super({ material: { vertexShader: face_vert, fragmentShader: advection_frag, uniforms: { boundarySpace: { value: simProps.cellScale }, px: { value: simProps.cellScale }, fboSize: { value: simProps.fboSize }, velocity: { value: simProps.src.texture }, dt: { value: simProps.dt }, isBFECC: { value: true } } }, output: simProps.dst }); this.uniforms = this.props.material.uniforms; this.init(); }
        init() { super.init(); const boundaryG = new THREE.BufferGeometry(); const verts = new Float32Array([-1, -1, 0, -1, 1, 0, -1, 1, 0, 1, 1, 0, 1, 1, 0, 1, -1, 0, 1, -1, 0, -1, -1, 0]); boundaryG.setAttribute('position', new THREE.BufferAttribute(verts, 3)); const boundaryM = new THREE.RawShaderMaterial({ vertexShader: line_vert, fragmentShader: advection_frag, uniforms: this.uniforms }); this.line = new THREE.LineSegments(boundaryG, boundaryM); this.scene.add(this.line); }
        update({ dt, isBounce, BFECC }) { this.uniforms.dt.value = dt; this.line.visible = isBounce; this.uniforms.isBFECC.value = BFECC; super.update(); }
    }

    class ExternalForce extends ShaderPass {
        constructor(simProps) { super({ output: simProps.dst }); this._init(simProps); }
        _init(simProps) { super.init(); const mouseG = new THREE.PlaneGeometry(1, 1); const mouseM = new THREE.RawShaderMaterial({ vertexShader: mouse_vert, fragmentShader: externalForce_frag, blending: THREE.AdditiveBlending, depthWrite: false, uniforms: { px: { value: simProps.cellScale }, force: { value: new THREE.Vector2(0, 0) }, center: { value: new THREE.Vector2(0, 0) }, scale: { value: new THREE.Vector2(simProps.cursor_size, simProps.cursor_size) } } }); this.mouse = new THREE.Mesh(mouseG, mouseM); this.scene.add(this.mouse); }
        update(props) { const forceX = (Mouse.diff.x / 2) * props.mouse_force; const forceY = (Mouse.diff.y / 2) * props.mouse_force; const csX = props.cursor_size * props.cellScale.x; const csY = props.cursor_size * props.cellScale.y; const cx = Math.min(Math.max(Mouse.coords.x, -1 + csX + props.cellScale.x * 2), 1 - csX - props.cellScale.x * 2); const cy = Math.min(Math.max(Mouse.coords.y, -1 + csY + props.cellScale.y * 2), 1 - csY - props.cellScale.y * 2); const u = this.mouse.material.uniforms; u.force.value.set(forceX, forceY); u.center.value.set(cx, cy); u.scale.value.set(props.cursor_size, props.cursor_size); super.update(); }
    }

    class Viscous extends ShaderPass {
        constructor(simProps) { super({ material: { vertexShader: face_vert, fragmentShader: viscous_frag, uniforms: { boundarySpace: { value: simProps.boundarySpace }, velocity: { value: simProps.src.texture }, velocity_new: { value: simProps.dst_.texture }, v: { value: simProps.viscous }, px: { value: simProps.cellScale }, dt: { value: simProps.dt } } }, output: simProps.dst, output0: simProps.dst_, output1: simProps.dst }); this.init(); }
        update({ viscous, iterations, dt }) { this.uniforms.v.value = viscous; let fbo_in, fbo_out; for (let i = 0; i < iterations; i++) { if (i % 2 === 0) { fbo_in = this.props.output0; fbo_out = this.props.output1; } else { fbo_in = this.props.output1; fbo_out = this.props.output0; } this.uniforms.velocity_new.value = fbo_in.texture; this.props.output = fbo_out; this.uniforms.dt.value = dt; super.update(); } return fbo_out; }
    }

    class Divergence extends ShaderPass {
        constructor(simProps) { super({ material: { vertexShader: face_vert, fragmentShader: divergence_frag, uniforms: { boundarySpace: { value: simProps.boundarySpace }, velocity: { value: simProps.src.texture }, px: { value: simProps.cellScale }, dt: { value: simProps.dt } } }, output: simProps.dst }); this.init(); }
        update({ vel }) { this.uniforms.velocity.value = vel.texture; super.update(); }
    }

    class Poisson extends ShaderPass {
        constructor(simProps) { super({ material: { vertexShader: face_vert, fragmentShader: poisson_frag, uniforms: { boundarySpace: { value: simProps.boundarySpace }, pressure: { value: simProps.dst_.texture }, divergence: { value: simProps.src.texture }, px: { value: simProps.cellScale } } }, output: simProps.dst, output0: simProps.dst_, output1: simProps.dst }); this.init(); }
        update({ iterations }) { let p_in, p_out; for (let i = 0; i < iterations; i++) { if (i % 2 === 0) { p_in = this.props.output0; p_out = this.props.output1; } else { p_in = this.props.output1; p_out = this.props.output0; } this.uniforms.pressure.value = p_in.texture; this.props.output = p_out; super.update(); } return p_out; }
    }

    class Pressure extends ShaderPass {
        constructor(simProps) { super({ material: { vertexShader: face_vert, fragmentShader: pressure_frag, uniforms: { boundarySpace: { value: simProps.boundarySpace }, pressure: { value: simProps.src_p.texture }, velocity: { value: simProps.src_v.texture }, px: { value: simProps.cellScale }, dt: { value: simProps.dt } } }, output: simProps.dst }); this.init(); }
        update({ vel, pressure }) { this.uniforms.velocity.value = vel.texture; this.uniforms.pressure.value = pressure.texture; super.update(); }
    }

    class Simulation {
        constructor(options) {
            this.options = Object.assign({ iterations_poisson: 32, iterations_viscous: 32, mouse_force: 20, resolution: 0.5, cursor_size: 100, viscous: 30, isBounce: false, dt: 0.014, isViscous: false, BFECC: true }, options);
            this.fbos = { vel_0: null, vel_1: null, vel_viscous0: null, vel_viscous1: null, div: null, pressure_0: null, pressure_1: null };
            this.fboSize = new THREE.Vector2(); this.cellScale = new THREE.Vector2(); this.boundarySpace = new THREE.Vector2(); this.init();
        }
        init() { this.calcSize(); this.createAllFBO(); this.createShaderPass(); }
        getFloatType() { return /(iPad|iPhone|iPod)/i.test(navigator.userAgent) ? THREE.HalfFloatType : THREE.FloatType; }
        createAllFBO() { const type = this.getFloatType(); const opts = { type, depthBuffer: false, stencilBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, wrapS: THREE.ClampToEdgeWrapping, wrapT: THREE.ClampToEdgeWrapping }; for (let key in this.fbos) this.fbos[key] = new THREE.WebGLRenderTarget(this.fboSize.x, this.fboSize.y, opts); }
        createShaderPass() {
            this.advection = new Advection({ cellScale: this.cellScale, fboSize: this.fboSize, dt: this.options.dt, src: this.fbos.vel_0, dst: this.fbos.vel_1 });
            this.externalForce = new ExternalForce({ cellScale: this.cellScale, cursor_size: this.options.cursor_size, dst: this.fbos.vel_1 });
            this.viscous = new Viscous({ cellScale: this.cellScale, boundarySpace: this.boundarySpace, viscous: this.options.viscous, src: this.fbos.vel_1, dst: this.fbos.vel_viscous1, dst_: this.fbos.vel_viscous0, dt: this.options.dt });
            this.divergence = new Divergence({ cellScale: this.cellScale, boundarySpace: this.boundarySpace, src: this.fbos.vel_viscous0, dst: this.fbos.div, dt: this.options.dt });
            this.poisson = new Poisson({ cellScale: this.cellScale, boundarySpace: this.boundarySpace, src: this.fbos.div, dst: this.fbos.pressure_1, dst_: this.fbos.pressure_0 });
            this.pressure = new Pressure({ cellScale: this.cellScale, boundarySpace: this.boundarySpace, src_p: this.fbos.pressure_0, src_v: this.fbos.vel_viscous0, dst: this.fbos.vel_0, dt: this.options.dt });
        }
        calcSize() { const w = Math.max(1, Math.round(this.options.resolution * Common.width)); const h = Math.max(1, Math.round(this.options.resolution * Common.height)); this.cellScale.set(1.0 / w, 1.0 / h); this.fboSize.set(w, h); }
        resize() { this.calcSize(); for (let key in this.fbos) this.fbos[key].setSize(this.fboSize.x, this.fboSize.y); }
        update() {
            if (this.options.isBounce) this.boundarySpace.set(0, 0); else this.boundarySpace.copy(this.cellScale);
            this.advection.update({ dt: this.options.dt, isBounce: this.options.isBounce, BFECC: this.options.BFECC });
            this.externalForce.update({ cursor_size: this.options.cursor_size, mouse_force: this.options.mouse_force, cellScale: this.cellScale });
            let vel = this.fbos.vel_1; if (this.options.isViscous) vel = this.viscous.update({ viscous: this.options.viscous, iterations: this.options.iterations_viscous, dt: this.options.dt });
            this.divergence.update({ vel }); const pressure = this.poisson.update({ iterations: this.options.iterations_poisson }); this.pressure.update({ vel, pressure });
        }
    }

    class Output {
        constructor() { this.init(); }
        init() {
            this.simulation = new Simulation({ mouse_force: CONFIG.mouseForce, cursor_size: CONFIG.cursorSize, isViscous: CONFIG.isViscous, viscous: CONFIG.viscous, iterations_viscous: CONFIG.iterationsViscous, iterations_poisson: CONFIG.iterationsPoisson, dt: CONFIG.dt, BFECC: CONFIG.BFECC, resolution: CONFIG.resolution, isBounce: CONFIG.isBounce });
            this.scene = new THREE.Scene(); this.camera = new THREE.Camera();
            this.output = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.RawShaderMaterial({ vertexShader: face_vert, fragmentShader: color_frag, transparent: true, depthWrite: false, uniforms: { velocity: { value: this.simulation.fbos.vel_0.texture }, boundarySpace: { value: new THREE.Vector2() }, palette: { value: paletteTex }, bgColor: { value: bgVec4 } } }));
            this.scene.add(this.output);
        }
        resize() { this.simulation.resize(); }
        render() { Common.renderer.setRenderTarget(null); Common.renderer.render(this.scene, this.camera); }
        update() { this.simulation.update(); this.render(); }
    }

    class WebGLManager {
        constructor(props) {
            this.props = props; Common.init(props.$wrapper); Mouse.init(props.$wrapper);
            Mouse.autoIntensity = props.autoIntensity; Mouse.takeoverDuration = props.takeoverDuration; this.lastUserInteraction = performance.now();
            Mouse.onInteract = () => { this.lastUserInteraction = performance.now(); if (this.autoDriver) this.autoDriver.forceStop(); };
            this.autoDriver = new AutoDriver(Mouse, this, { enabled: props.autoDemo, speed: props.autoSpeed, resumeDelay: props.autoResumeDelay, rampDuration: props.autoRampDuration });
            this._init(); this._loop = this.loop.bind(this); this._resize = this.resize.bind(this); window.addEventListener('resize', this._resize);
            this.running = false; this._rafId = null;
        }
        _init() { this.props.$wrapper.prepend(Common.renderer.domElement); this.output = new Output(); }
        resize() { Common.resize(); this.output.resize(); }
        render() { if (this.autoDriver) this.autoDriver.update(); Mouse.update(); Common.update(); this.output.update(); }
        loop() {
            if (!this.running) return;
            if (document.documentElement.getAttribute('data-theme') === 'dark') {
                this.render();
            }
            this._rafId = requestAnimationFrame(this._loop);
        }
        start() { if (this.running) return; this.running = true; this._loop(); }
        pause() { this.running = false; if (this._rafId) { cancelAnimationFrame(this._rafId); this._rafId = null; } }
        dispose() { try { window.removeEventListener('resize', this._resize); Mouse.dispose(); if (Common.renderer) { const c = Common.renderer.domElement; if (c && c.parentNode) c.parentNode.removeChild(c); Common.renderer.dispose(); Common.renderer.forceContextLoss(); } } catch (e) { } }
    }

    const container = document.getElementById('liquid-ether-container');
    if (!container) return;

    const webgl = new WebGLManager({
        $wrapper: container,
        autoDemo: CONFIG.autoDemo, autoSpeed: CONFIG.autoSpeed, autoIntensity: CONFIG.autoIntensity,
        takeoverDuration: CONFIG.takeoverDuration, autoResumeDelay: CONFIG.autoResumeDelay, autoRampDuration: CONFIG.autoRampDuration
    });

    // مراقبة الثيم للتشغيل والإيقاف
    const themeObserver = new MutationObserver(() => {
        if (document.documentElement.getAttribute('data-theme') === 'dark') { webgl.start(); }
        else { webgl.pause(); }
    });
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

    if (document.documentElement.getAttribute('data-theme') === 'dark') { webgl.start(); }

})();


// ==========================================
//  4. Light Mode Particle Network 
// ==========================================
function initParticleNetwork() {
    const canvas = document.getElementById('particle-network-canvas');
    if (!canvas) {
        console.warn("Uniflow: 'particle-network-canvas' is missing from HTML.");
        return;
    }

    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    let particlesArray;
    let mouse = { x: null, y: null, radius: 150 }; // كبرنا مساحة تأثير الماوس شوية

    window.addEventListener('mousemove', function (event) { mouse.x = event.x; mouse.y = event.y; });
    window.addEventListener('mouseout', function () { mouse.x = undefined; mouse.y = undefined; });

    class Particle {
        constructor(x, y, directionX, directionY, size, color) {
            this.x = x; this.y = y; this.directionX = directionX; this.directionY = directionY; this.size = size; this.color = color;
        }
        draw() {
            ctx.beginPath(); ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2, false); ctx.fillStyle = this.color; ctx.fill();
        }
        update() {
            if (this.x > canvas.width || this.x < 0) this.directionX = -this.directionX;
            if (this.y > canvas.height || this.y < 0) this.directionY = -this.directionY;
            this.x += this.directionX;
            this.y += this.directionY;

            if (mouse.x != null && mouse.y != null) {
                let dx = mouse.x - this.x;
                let dy = mouse.y - this.y;
                let distance = Math.sqrt(dx * dx + dy * dy);

                if (distance < mouse.radius) {
                    const forceDirectionX = dx / distance;
                    const forceDirectionY = dy / distance;
                    const force = (mouse.radius - distance) / mouse.radius;
                    const repelStrength = 2; // حركة الماوس بقت أنعم
                    this.x -= forceDirectionX * force * repelStrength;
                    this.y -= forceDirectionY * force * repelStrength;
                }
            }
            this.draw();
        }
    }

    function init() {
        particlesArray = [];
        // تم إزالة سطر hardwareConcurrency عشان يشتغل على Brave وأي متصفح تاني!
        const isMobile = window.innerWidth < 768;
        const maxParticles = isMobile ? 30 : 80;
        let numberOfParticles = Math.min((canvas.height * canvas.width) / 9000, maxParticles);

        for (let i = 0; i < numberOfParticles; i++) {
            let size = Math.random() * 2.5 + 1;
            let x = Math.random() * (innerWidth - size * 2) + size * 2;
            let y = Math.random() * (innerHeight - size * 2) + size * 2;
            let directionX = (Math.random() * 0.8) - 0.4;
            let directionY = (Math.random() * 0.8) - 0.4;

            // اللون الجديد للشبكة: كحلي شيك متناسق مع البيبي بلو
            let color = 'rgba(100, 170, 220, 0.35)';
            particlesArray.push(new Particle(x, y, directionX, directionY, size, color));
        }
    }

    function connect() {
        let opacityValue = 1;
        for (let a = 0; a < particlesArray.length; a++) {
            for (let b = a; b < particlesArray.length; b++) {
                let distance = ((particlesArray[a].x - particlesArray[b].x) * (particlesArray[a].x - particlesArray[b].x)) + ((particlesArray[a].y - particlesArray[b].y) * (particlesArray[a].y - particlesArray[b].y));
                if (distance < (canvas.width / 7) * (canvas.height / 7)) {
                    let midX = (particlesArray[a].x + particlesArray[b].x) / 2;
                    let midY = (particlesArray[a].y + particlesArray[b].y) / 2;
                    let mouseDistToMid = Math.sqrt((mouse.x - midX) ** 2 + (mouse.y - midY) ** 2);
                    if (mouseDistToMid < mouse.radius - 30) continue;
                    opacityValue = 1 - (distance / 20000);

                    // لون الخطوط الواصلة كحلي متناسق
                    ctx.strokeStyle = `rgba(100, 170, 220, ${opacityValue * 0.5})`;
                    ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(particlesArray[a].x, particlesArray[a].y); ctx.lineTo(particlesArray[b].x, particlesArray[b].y); ctx.stroke();
                }
            }
        }
    }

    function animate() {
        requestAnimationFrame(animate);
        if (document.documentElement.getAttribute('data-theme') === 'dark') return;
        ctx.clearRect(0, 0, innerWidth, innerHeight);
        for (let i = 0; i < particlesArray.length; i++) { particlesArray[i].update(); }
        connect();
    }

    window.addEventListener('resize', function () { canvas.width = innerWidth; canvas.height = innerHeight; init(); });
    init(); animate();
}
document.addEventListener("DOMContentLoaded", initParticleNetwork);
// ==========================================
//  5. Auth & User Functions 
// ==========================================
window.handleLogin = function (event) {
    if (event) event.preventDefault();
    const emailEl = document.getElementById('loginEmail');
    if (!emailEl) return;
    const email = emailEl.value.trim();

    const params = new URLSearchParams(window.location.search);
    const roleParam = params.get('role');
    const ADMIN_PAGES = {
        student_affairs: 'student-affairs.html',
        vice_dean: 'vice-dean.html',
        dean: 'dean-portal.html'
    };

    if (roleParam && ADMIN_PAGES[roleParam]) {
        if (!email) {
            if (window.showToast) window.showToast('Please enter your admin email.', '⚠️');
            return;
        }
        localStorage.setItem('userRole', 'admin');
        localStorage.setItem('adminRole', roleParam);
        window.location.href = ADMIN_PAGES[roleParam];
        return;
    }

    const user = DB.loginUser(email);
    if (user) {
        window.location.href = user.role === 'doctor' ? 'doctor-dashboard.html' : 'student-dashboard.html';
    } else {
        const role = localStorage.getItem('userRole') || 'student';
        window.location.href = role === 'doctor' ? 'doctor-dashboard.html' : 'student-dashboard.html';
    }
};

window.handleRegister = function (event) {
    if (event) event.preventDefault();
    const nameEl = document.getElementById('registerName');
    const emailEl = document.getElementById('registerEmail');
    const subjEl = document.getElementById('registerSubject');
    const batchEl = document.getElementById('registerBatch');
    if (!nameEl || !emailEl) return;

    const role = localStorage.getItem('userRole') || 'student';
    const gender = (document.querySelector('input[name="gender"]:checked') || {}).value || 'male';

    DB.registerUser({
        name: nameEl.value.trim(),
        email: emailEl.value.trim(),
        gender: gender,
        role: role,
        subject: role === 'doctor' && subjEl ? (subjEl.value.trim() || 'General') : undefined,
        batch: role === 'student' && batchEl ? batchEl.value : undefined,
    });
    window.location.href = role === 'doctor' ? 'doctor-dashboard.html' : 'student-dashboard.html';
};

window.togglePasswordVisibility = function (inputId, btnElement) {
    const input = document.getElementById(inputId);
    const svg = btnElement.querySelector('svg');
    if (!input || !svg) return;
    if (input.type === 'password') {
        input.type = 'text';
        svg.innerHTML = `
            <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path>
            <line x1="1" y1="1" x2="23" y2="23"></line>
        `;
    } else {
        input.type = 'password';
        svg.innerHTML = `
            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
            <circle cx="12" cy="12" r="3"></circle>
        `;
    }
};

// ==========================================
//  6. Dashboard & Chat Data Functions 
// ==========================================

// ── Student Dashboard
window.startChat = function (doctorId, docName, docSubject, avatarSeed) {
    const user = DB.getCurrentUser();
    if (!user) { window.location.href = 'login.html'; return; }
    const avatar = `https://api.dicebear.com/7.x/avataaars/svg?seed=${avatarSeed}&backgroundColor=d1e8ff`;
    localStorage.setItem('targetDocName', docName);
    localStorage.setItem('targetDocSubject', docSubject);
    localStorage.setItem('targetDocImage', avatar);
    const chat = DB.createChat(user.id, doctorId);
    window.location.href = `chat.html?chatId=${chat.chatId}`;
};

window.viewDocProfile = function (docId, event) {
    if (event) event.stopPropagation();
    const doc = DB.getUserById(docId);
    if (!doc) return;
    localStorage.setItem('targetDocName', doc.name);
    localStorage.setItem('targetDocSubject', doc.subject);
    localStorage.setItem('targetDocImage', `https://api.dicebear.com/7.x/avataaars/svg?seed=${doc.avatarSeed}&backgroundColor=d1e8ff`);
    window.location.href = 'doctor-profile.html';
};

// ── Doctor Dashboard
let _newInquiries = [];
let _pendingConf = [];
let _currentTab = 'new';

window.buildInquiryCard = function (chat) {
    const student = DB.getUserById(chat.studentId) || {};
    const anonID = student.id || chat.studentId;
    const lastMsg = chat.messages[chat.messages.length - 1] || {};
    const preview = lastMsg.text || 'No messages yet.';
    const batch = lastMsg.batch || '';
    const subject = lastMsg.subject || student.subject || 'General';
    const timeStr = lastMsg.timestamp || chat.createdAt || '';
    const avatarSeed = student.avatarSeed || 'anonymous';
    const genericAvatar = `https://api.dicebear.com/7.x/avataaars/svg?seed=${avatarSeed}&backgroundColor=eeeeee`;

    return `
    <div class="inquiry-card blur-reveal" data-chat-id="${chat.chatId}">
        <div class="inquiry-avatar">
            <img src="${genericAvatar}" alt="Anonymous Student">
        </div>
        <div class="inquiry-body">
            <div class="inquiry-header">
                <span class="inquiry-student-id">${anonID}</span>
                ${subject ? `<span class="list-tag tag-subject">${subject}</span>` : ''}
                ${batch ? `<span class="list-tag" style="background:rgba(var(--primary-rgb),.12);color:var(--primary-color);border:1px solid rgba(var(--primary-rgb),.3);">${batch}</span>` : ''}
            </div>
            <p class="inquiry-preview">${preview}</p>
            <div class="inquiry-actions">
                <button class="btn-reply" onclick="replyToChat('${chat.chatId}', event)">
                    💬 ${_currentTab === 'new' ? 'Reply to Student' : 'View Thread'}
                </button>
            </div>
        </div>
        <span class="inquiry-time">${timeStr}</span>
    </div>`;
};

window.renderFeed = function (chats) {
    const feed = document.getElementById('inquiriesFeed');
    if (!feed) return;
    if (chats.length === 0) {
        feed.innerHTML = `
        <div class="feed-empty blur-reveal">
            No inquiries match this status at the moment.<br>
            Take a break or check back later. ☕
        </div>`;
    } else {
        feed.innerHTML = chats.map(c => window.buildInquiryCard(c)).join('');
    }
    if (window.blurObserver) {
        feed.querySelectorAll('.blur-reveal').forEach(el => window.blurObserver.observe(el));
    }
};

window.switchTab = function (tabName) {
    _currentTab = tabName;
    document.querySelectorAll('.feed-tab').forEach(t => t.classList.remove('active'));
    if (tabName === 'new') {
        const t1 = document.querySelector('.feed-tab:nth-child(1)');
        if (t1) t1.classList.add('active');
        window.renderFeed(_newInquiries);
    } else if (tabName === 'pending') {
        const t2 = document.querySelector('.feed-tab:nth-child(2)');
        if (t2) t2.classList.add('active');
        window.renderFeed(_pendingConf);
    } else if (tabName === 'history') {
        // Fix 6: History tab — show resolved chats for the current doctor
        const t3 = document.querySelector('.feed-tab:nth-child(3)');
        if (t3) t3.classList.add('active');
        const user = DB.getCurrentUser() || {};
        const resolvedChats = DB.getChatsForUser(user.id, 'resolved');
        resolvedChats.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        window.renderHistoryFeed(resolvedChats);
    }
};

// Fix 6: Render resolved chats as a history list
window.renderHistoryFeed = function (chats) {
    const feed = document.getElementById('inquiriesFeed');
    if (!feed) return;
    if (chats.length === 0) {
        feed.innerHTML = `
        <div class="feed-empty blur-reveal">
            No resolved discussions yet.<br>
            Resolved chats will appear here. 📁
        </div>`;
    } else {
        feed.innerHTML = chats.map(chat => {
            const student = DB.getUserById(chat.studentId) || {};
            const anonID = student.id || chat.studentId || 'Unknown';
            const lastMsg = chat.messages[chat.messages.length - 1] || {};
            const preview = lastMsg.text || 'No messages.';
            const subject = lastMsg.subject || student.subject || 'General';
            const timeStr = lastMsg.timestamp || chat.createdAt || '';
            const avatarSeed = student.avatarSeed || 'anonymous';
            const avatar = `https://api.dicebear.com/7.x/avataaars/svg?seed=${avatarSeed}&backgroundColor=eeeeee`;
            return `
            <div class="inquiry-card blur-reveal history-card" data-chat-id="${chat.chatId}">
                <div class="inquiry-avatar">
                    <img src="${avatar}" alt="Student">
                </div>
                <div class="inquiry-body">
                    <div class="inquiry-header">
                        <span class="inquiry-student-id">${anonID}</span>
                        ${subject ? `<span class="list-tag tag-subject">${subject}</span>` : ''}
                        <span class="list-tag" style="background:rgba(46,204,113,.12);color:#2ecc71;border:1px solid rgba(46,204,113,.3);">✓ Resolved</span>
                    </div>
                    <p class="inquiry-preview">${preview}</p>
                    <div class="inquiry-actions">
                        <button class="btn-reply" onclick="replyToChat('${chat.chatId}', event)" style="opacity:0.7;">
                            📋 View Thread
                        </button>
                    </div>
                </div>
                <span class="inquiry-time">${timeStr}</span>
            </div>`;
        }).join('');
    }
    if (window.blurObserver) {
        feed.querySelectorAll('.blur-reveal').forEach(el => window.blurObserver.observe(el));
    }
};

window.replyToChat = function (chatId, event) {
    if (event) event.stopPropagation();
    const chat = DB.getChatById(chatId);
    if (!chat) return;
    const student = DB.getUserById(chat.studentId);
    localStorage.setItem('targetDocName', student ? student.id : 'Student');
    localStorage.setItem('targetDocSubject', chat.subject || 'Student Inquiry');
    localStorage.setItem('targetDocImage', `https://api.dicebear.com/7.x/avataaars/svg?seed=${student ? student.avatarSeed : 'student'}&backgroundColor=eeeeee`);
    window.location.href = `chat.html?chatId=${chatId}`;
};

// ── Chat Page
let _chatId = null;
let _currentUser = null;
let _isAnonymous = true;
let _isDoctor = false;
let _reportedUserId = null; // Tracks the other party's ID for the current report session

window.appendMessage = function (msg, currentUserId) {
    const chatBox = document.getElementById('chatBox');
    if (!chatBox) return;
    const isMine = msg.senderId === currentUserId;
    const div = document.createElement('div');
    div.className = `message ${isMine ? 'my-message' : ''} animate-fade-in`;
    const bTag = msg.batch ? `<span class="meta-tag">${msg.batch}</span>` : '';
    const sTag = msg.subject ? `<span class="meta-tag subject">${msg.subject}</span>` : '';
    const meta = (bTag || sTag) ? `<div class="msg-meta">${bTag}${sTag}</div>` : '';

    /* Safe attr escaping for data-msg-text */
    function _escAttr(t) {
        const d = document.createElement('div');
        d.appendChild(document.createTextNode(String(t)));
        return d.innerHTML.replace(/"/g, '&quot;');
    }

    /* Optional quoted block when msg.replyTo = { sender, text } */
    const quotedHtml = (msg.replyTo && msg.replyTo.text)
        ? `<div class="chat-quoted-block">
               <div class="cqb-sender">${_escAttr(msg.replyTo.sender || 'Someone')}</div>
               <div class="cqb-text">${_escAttr(msg.replyTo.text.length > 70 ? msg.replyTo.text.slice(0, 70) + '\u2026' : msg.replyTo.text)}</div>
           </div>`
        : '';

    /* Hover-reveal curved-arrow reply button */
    const replyBtn = `<button class="chat-reply-btn"
        onclick="if(window.chatHandleReply)window.chatHandleReply(this)"
        title="Reply to this message">
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none"
             stroke="currentColor" stroke-width="2.5"
             stroke-linecap="round" stroke-linejoin="round">
            <polyline points="9 17 4 12 9 7"/>
            <path d="M20 18v-2a4 4 0 0 0-4-4H4"/>
        </svg>
    </button>`;

    /* Hover-reveal report button (only for the other party's messages) */
    const reportBtn = !isMine
        ? `<button class="chat-report-btn" onclick="window.openReportModal('${msg.id}')" title="Report this message">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/>
                <line x1="4" y1="22" x2="4" y2="15"/>
            </svg>
          </button>`
        : '';

    div.innerHTML = `${meta}
        <div class="msg-bubble-wrap" data-mid="${msg.id || ''}">
            ${replyBtn}
            <div class="msg-bubble" data-msg-text="${_escAttr(msg.text)}">
                ${quotedHtml}${msg.text}
            </div>
            ${reportBtn}
        </div>
        <span class="msg-time">${msg.timestamp || 'Just now'}</span>`;
    chatBox.appendChild(div);
    chatBox.scrollTop = chatBox.scrollHeight;
};

window.togglePrivacy = function () {
    _isAnonymous = !_isAnonymous;
    const btn = document.getElementById('privacyToggleBtn');
    const icon = document.getElementById('privacyIcon');
    const msg = document.getElementById('privacyStatusMsg');
    if (btn) {
        btn.classList.toggle('anonymous', _isAnonymous);
        btn.classList.toggle('revealed', !_isAnonymous);
    }
    if (icon) icon.textContent = _isAnonymous ? '🕵️' : '👤';
    if (msg) msg.textContent = _isAnonymous
        ? 'You are now communicating anonymously. Please be respectful and professional.'
        : 'Your identity is now visible to the doctor. Please maintain professionalism.';
};

window.sendMessage = function () {
    const batchSel = document.getElementById('batchSelect');
    const subjSel = document.getElementById('subjectSelect');
    const input = document.getElementById('messageInput');

    if (!input || !_chatId || !_currentUser) return false;

    const batch = batchSel ? batchSel.value : '';
    const subject = subjSel ? subjSel.value : '';
    const text = input.value.trim();
    if (!_isDoctor && (!batch || !subject)) {
        alert('⚠️ Please select your Batch and Subject before sending the message.');
        return false;
    }
    if (!text) return false;
    const msg = DB.sendMessage(_chatId, _currentUser.id, text, batch, subject, _isAnonymous);
    if (msg) window.appendMessage(msg, _currentUser.id);
    input.value = '';
    return true;
};
window.handleKeyPress = function (e) { if (e.key === 'Enter') window.sendMessage(); };

window.resolveChatDB = function () {
    if (!confirm('Are you sure you want to mark this discussion as resolved?')) return;
    DB.resolveChat(_chatId);
    window.location.href = 'history.html';
};

// ==========================================
//  Report Message — Chat Page
// ==========================================

let _reportedMsgId = null;

window.openReportModal = function (msgId) {
    if (!_chatId || !_currentUser) {
        if (window.showToast) window.showToast('Unable to identify the chat session.', 'error');
        return;
    }
    const chat = DB.getChatById(_chatId);
    if (!chat) {
        if (window.showToast) window.showToast('Chat session not found.', 'error');
        return;
    }

    // The reported party is always the OTHER person in the conversation
    _reportedUserId = _isDoctor ? chat.studentId : chat.doctorId;
    _reportedMsgId = msgId || null;

    // LAYER 1 — STRICT SELF-REPORT GUARD (UI gate)
    // reporter_id must NOT equal reported_id
    if (_currentUser.id === _reportedUserId) {
        if (window.showToast) window.showToast('You cannot report yourself.', 'error');
        _reportedUserId = null;
        return;
    }

    // Reset selection state before opening
    document.querySelectorAll('#reportUserReasons .dc-reason-item')
        .forEach(i => i.classList.remove('selected'));
    const errorMsg = document.getElementById('report-error-msg');
    const submitBtn = document.getElementById('report-submit-btn');
    if (errorMsg)  { errorMsg.style.display = 'none'; errorMsg.textContent = ''; }
    if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = 'Submit Report'; }

    document.getElementById('report-user-modal').classList.add('active');
};

window.closeReportModal = function () {
    const modal = document.getElementById('report-user-modal');
    if (modal) modal.classList.remove('active');
    _reportedUserId = null;
    _reportedMsgId = null;
};

window.submitReportModal = function () {
    const sel      = document.querySelector('#reportUserReasons .dc-reason-item.selected');
    const errorMsg = document.getElementById('report-error-msg');
    const submitBtn = document.getElementById('report-submit-btn');

    if (errorMsg) { errorMsg.style.display = 'none'; errorMsg.textContent = ''; }

    // Must select a reason
    if (!sel) {
        if (window.ufToast) window.ufToast('Please select a reason first.', 'error', 2000);
        if (errorMsg) {
            errorMsg.textContent = '⚠️ Please select a reason before submitting.';
            errorMsg.style.display = 'block';
        }
        return;
    }

    if (!_reportedUserId) {
        if (errorMsg) {
            errorMsg.textContent = '⚠️ Could not identify the reported user. Please close and try again.';
            errorMsg.style.display = 'block';
        }
        return;
    }

    // LAYER 2 — STRICT SELF-REPORT GUARD (JS submit gate)
    if (_currentUser && _currentUser.id === _reportedUserId) {
        if (errorMsg) {
            errorMsg.textContent = '⚠️ You cannot report yourself.';
            errorMsg.style.display = 'block';
        }
        return;
    }

    if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = 'Submitting…'; }

    // LAYER 3 — DB hard wall (DB.reportMessage enforces its own guard)
    const targetId = _reportedMsgId || _chatId;
    const studentAnonId = _isDoctor ? _reportedUserId : _currentUser.id;
    const result = DB.reportMessage(_currentUser.id, targetId, sel.dataset.val, 'Flagged from private chat', studentAnonId);

    if (result && result.status === 'pending') {
        
        // VISUAL FEEDBACK: Turn the bubble red and lock the flag
        if (_reportedMsgId) {
            const wrap = document.querySelector(`.msg-bubble-wrap[data-mid="${_reportedMsgId}"]`);
            if (wrap) {
                const bubble = wrap.querySelector('.msg-bubble');
                const btn = wrap.querySelector('.chat-report-btn');
                if (bubble) bubble.classList.add('chat-reported-bubble');
                if (btn) btn.classList.add('reported');
                
                // Add the stamp
                if (!wrap.querySelector('.chat-reported-stamp')) {
                    const stamp = document.createElement('span');
                    stamp.className = 'chat-reported-stamp';
                    stamp.textContent = '🚩 Reported to Student Affairs';
                    wrap.after(stamp);
                }
            }
        }

        window.closeReportModal();
        if (window.ufToast) window.ufToast('✅ Reported to Affairs — message flagged for review.', 'success', 4000);
        return;
    }

    // Structured error handling
    let errText = '⚠️ An unexpected error occurred. Please try again.';
    if (result) {
        if (result.error === 'self_report')          errText = '⚠️ You cannot report yourself.';
        else if (result.error === 'duplicate')       errText = '⚠️ You have already reported this user.';
        else if (result.error === 'user_not_found')  errText = '⚠️ User not found. Cannot submit report.';
        else if (result.error === 'not_authenticated') errText = '⚠️ You must be logged in to report.';
    }

    // Duplicate: close silently with a toast (non-blocking)
    if (result && result.error === 'duplicate') {
        window.closeReportModal();
        if (window.ufToast) window.ufToast('You have already reported this user.', 'info', 3000);
        return;
    }

    if (errorMsg) { errorMsg.textContent = errText; errorMsg.style.display = 'block'; }
    if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = 'Submit Report'; }
};

// ==========================================
//  7. Page Init (DOMContentLoaded handlers) 
// ==========================================
document.addEventListener('DOMContentLoaded', () => {

    // Notifications Dropdown globally
    const notiBtn = document.getElementById('notificationBtn') || document.querySelector('.notification-btn');
    const notiDropdown = document.getElementById('notiDropdown');
    const notiBadge = document.querySelector('.noti-badge') || document.querySelector('.notification-badge');

    if (notiBtn && notiDropdown) {
        notiBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            notiDropdown.classList.toggle('active');
        });
    }
    window.addEventListener('click', (e) => {
        if (notiDropdown && notiDropdown.classList.contains('active') && !notiDropdown.contains(e.target) && e.target !== notiBtn) {
            notiDropdown.classList.remove('active');
        }
    });
    window.markAllAsRead = function () {
        if (notiBadge) notiBadge.style.display = 'none';
        const notiList = document.getElementById('notiList');
        if (notiList) {
            notiList.innerHTML = `<div style="padding: 20px; text-align: center; color: var(--text-muted); font-size: 13px;">No new notifications</div>`;
        }
    };

    // ── Open Chat from Notification (Fix 1: remove notification item on click) ───
    window.openChatFromNotification = function (chatId, notificationEl) {
        // Remove the clicked notification item permanently
        if (notificationEl) {
            notificationEl.remove();
        } else {
            // Fallback: try to find and remove the element that contained this chatId
            const item = document.querySelector(`[onclick*="'${chatId}'"]`);
            if (item) item.remove();
        }
        // Update badge count
        const remaining = document.querySelectorAll('#notiList .noti-item');
        if (notiBadge) {
            if (remaining.length === 0) {
                notiBadge.style.display = 'none';
            } else {
                notiBadge.textContent = remaining.length;
            }
        }
        window.location.href = `chat.html?chatId=${chatId}`;
    };

    // ── Login Page Init
    if (document.getElementById('loginForm')) {
        const role = localStorage.getItem('userRole') || 'student';
        const subjectWrap = document.getElementById('subjectFieldWrap');
        const subject = document.getElementById('registerSubject');
        const batchWrap = document.getElementById('batchFieldWrap');
        const batch = document.getElementById('registerBatch');

        if (role === 'doctor') {
            if (subjectWrap) subjectWrap.style.display = 'block';
            if (subject) subject.required = true;
            if (batchWrap) batchWrap.style.display = 'none';
            if (batch) batch.required = false;

            const loginTitle = document.querySelector('.auth-form-box .modal-title');
            if (loginTitle) loginTitle.textContent = 'Doctor Login';
        } else {
            if (batchWrap) batchWrap.style.display = 'block';
            if (batch) batch.required = true;
        }
    }

    // ── Student Dashboard Init
    if (document.getElementById('doctorsGrid')) {
        const user = DB.getCurrentUser() || {};
        const firstName = (user.name || localStorage.getItem('userName') || 'Student').split(' ')[0];
        const displayEl = document.getElementById('userDisplayName');
        if (displayEl) displayEl.textContent = firstName;

        const pic = user.profilePic || localStorage.getItem('userProfilePic');
        const avatarImg = document.querySelector('.profile-avatar-btn img');
        if (pic && avatarImg) avatarImg.src = pic;

        const grid = document.getElementById('doctorsGrid');
        const doctors = DB.getDoctors();
        grid.innerHTML = doctors.map((doc, i) => {
            const avatar = `https://api.dicebear.com/7.x/avataaars/svg?seed=${doc.avatarSeed}&backgroundColor=d1e8ff`;
            const tags = (doc.tags || []).map(t => `<span class="subject-tag">${t}</span>`).join('');
            return `
            <div class="doctor-card blur-reveal" style="transition-delay:${i * 0.08}s"
                onclick="startChat('${doc.id}', '${doc.name}', '${doc.subject}', '${doc.avatarSeed}')">
                <div class="shine-effect"></div>
                <div class="doc-img-wrapper"
                    onclick="viewDocProfile('${doc.id}', event)"
                    title="View Profile">
                    <img src="${avatar}" alt="${doc.name}">
                </div>
                <div class="doc-info">
                    <h3>${doc.name}</h3>
                    <span class="doc-department">${doc.subject}</span>
                    <div class="doc-subjects">${tags}</div>
                </div>
            </div>`;
        }).join('');

        if (window.blurObserver) {
            grid.querySelectorAll('.blur-reveal').forEach(el => window.blurObserver.observe(el));
        } else {
            grid.querySelectorAll('.blur-reveal').forEach(el => el.classList.add('active'));
        }
    }

    // ── Doctor Dashboard Init
    if (document.getElementById('inquiriesFeed')) {
        const user = DB.getCurrentUser() || {};
        const docName = user.name || localStorage.getItem('userName') || 'Doctor';
        const docPic = user.profilePic || localStorage.getItem('userProfilePic');

        let splitName = docName.split(' ');
        let firstName = splitName[1] || splitName[0];
        firstName = firstName.replace(/^Dr\.?\s*/i, '');
        firstName = firstName.charAt(0).toUpperCase() + firstName.slice(1).toLowerCase();

        const displayEl = document.getElementById('docDisplayName');
        if (displayEl) displayEl.textContent = firstName;

        const avatarImg = document.getElementById('docHeaderAvatar');
        if (docPic && avatarImg) avatarImg.src = docPic;

        const allActive = DB.getChatsForUser(user.id, 'active');
        const countRes = DB.getChatsForUser(user.id, 'resolved').length;

        _newInquiries = [];
        _pendingConf = [];

        allActive.forEach(chat => {
            if (chat.messages.length === 0) {
                _newInquiries.push(chat);
            } else {
                const lastMsg = chat.messages[chat.messages.length - 1];
                if (lastMsg.senderId === user.id) {
                    _pendingConf.push(chat);
                } else {
                    _newInquiries.push(chat);
                }
            }
        });

        _newInquiries.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        _pendingConf.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

        const pendingEl = document.getElementById('statPending');
        const activeEl = document.getElementById('statActive');
        const resolvedEl = document.getElementById('statResolved');
        if (pendingEl) pendingEl.textContent = _newInquiries.length;
        if (activeEl) activeEl.textContent = _pendingConf.length;
        if (resolvedEl) resolvedEl.textContent = countRes;

        window.renderFeed(_newInquiries);
    }

    // ── Chat Page Init
    if (document.getElementById('chatBox')) {
        document.querySelectorAll('.custom-dropdown').forEach(dropdown => {
            const sel = dropdown.querySelector('.dropdown-selected');
            const opts = dropdown.querySelector('.dropdown-options');
            const input = dropdown.querySelector('input[type="hidden"]');
            if (!sel || !opts || !input) return;
            sel.addEventListener('click', e => {
                document.querySelectorAll('.custom-dropdown').forEach(d => { if (d !== dropdown) d.classList.remove('active'); });
                dropdown.classList.toggle('active');
                e.stopPropagation();
            });
            opts.querySelectorAll('li').forEach(opt => {
                opt.addEventListener('click', () => {
                    sel.innerHTML = opt.innerText + ' <span class="arrow">▼</span>';
                    sel.style.color = 'var(--primary-color)';
                    input.value = opt.getAttribute('data-value');
                    dropdown.classList.remove('active');
                });
            });
        });
        document.addEventListener('click', () => {
            document.querySelectorAll('.custom-dropdown').forEach(d => d.classList.remove('active'));
        });

        const params = new URLSearchParams(window.location.search);
        _chatId = params.get('chatId');
        _currentUser = DB.getCurrentUser();

        const resBtn = document.querySelector('.resolve-chat-btn');
        if (resBtn) resBtn.onclick = window.resolveChatDB;

        // Wire reason-item selection for the report modal (Drop Chat style)
        document.querySelectorAll('#reportUserReasons .dc-reason-item').forEach(item => {
            item.addEventListener('click', function () {
                document.querySelectorAll('#reportUserReasons .dc-reason-item')
                    .forEach(i => i.classList.remove('selected'));
                this.classList.add('selected');
            });
        });

        // Close report modal when clicking the backdrop
        const reportModal = document.getElementById('report-user-modal');
        if (reportModal) {
            reportModal.addEventListener('click', function (e) {
                if (e.target === reportModal) window.closeReportModal();
            });
        }

        if (!_chatId || !_currentUser) return;

        _isDoctor = _currentUser.role === 'doctor';

        const chat = DB.getChatById(_chatId);

        // ── Fix 2 & 3: Dynamic chat headers + Doctors cannot use incognito ──────
        if (_isDoctor) {
            // Doctor view: hide batch/subject selectors and privacy toggle
            const selectors = document.querySelector('.chat-meta-selectors');
            if (selectors) selectors.style.display = 'none';

            _isAnonymous = false;
            // Fix 3: Completely hide privacy toggle for doctors
            const privacyBtn = document.getElementById('privacyToggleBtn');
            if (privacyBtn) privacyBtn.style.display = 'none';

            if (resBtn) resBtn.style.display = '';

            // Fix 2 (Doctor view): Show student's real name or anonymous ID based on their privacy state
            if (chat) {
                const student = DB.getUserById(chat.studentId);
                // Check the last message's isAnonymous flag to determine student's current privacy state
                const lastMsg = chat.messages.length > 0 ? chat.messages[chat.messages.length - 1] : null;
                const studentIsAnonymous = lastMsg ? lastMsg.isAnonymous : true;

                if (student) {
                    const displayName = studentIsAnonymous ? (student.id || chat.studentId) : student.name;
                    const nameEl = document.getElementById('chatDocName');
                    const subjectEl = document.getElementById('chatDocSubject');
                    const imgEl = document.getElementById('chatDocImg');
                    if (nameEl) nameEl.innerText = displayName;
                    if (subjectEl) subjectEl.innerText = studentIsAnonymous ? 'Anonymous Student' : (student.email || 'Student');
                    const avatarSeed = student.avatarSeed || 'student';
                    if (imgEl) imgEl.src = `https://api.dicebear.com/7.x/avataaars/svg?seed=${avatarSeed}&backgroundColor=eeeeee`;
                } else {
                    // Fallback from localStorage (for doctor replying from dashboard)
                    const savedName = localStorage.getItem('targetDocName');
                    const savedSubject = localStorage.getItem('targetDocSubject');
                    const savedImage = localStorage.getItem('targetDocImage');
                    const nameEl = document.getElementById('chatDocName');
                    const subjectEl = document.getElementById('chatDocSubject');
                    const imgEl = document.getElementById('chatDocImg');
                    if (savedName && nameEl) nameEl.innerText = savedName;
                    if (savedSubject && subjectEl) subjectEl.innerText = savedSubject;
                    if (savedImage && imgEl) imgEl.src = savedImage;
                }
            }
        } else {
            // Fix 2 (Student view): Always show doctor's real name and avatar
            if (chat) {
                const doctor = DB.getUserById(chat.doctorId);
                if (doctor) {
                    const nameEl = document.getElementById('chatDocName');
                    const subjectEl = document.getElementById('chatDocSubject');
                    const imgEl = document.getElementById('chatDocImg');
                    if (nameEl) nameEl.innerText = doctor.name;
                    if (subjectEl) subjectEl.innerText = doctor.subject || 'Doctor';
                    const avatarUrl = `https://api.dicebear.com/7.x/avataaars/svg?seed=${doctor.avatarSeed || 'doctor'}&backgroundColor=d1e8ff`;
                    if (imgEl) imgEl.src = avatarUrl;
                } else {
                    // Fallback from localStorage
                    const savedName = localStorage.getItem('targetDocName');
                    const savedSubject = localStorage.getItem('targetDocSubject');
                    const savedImage = localStorage.getItem('targetDocImage');
                    const nameEl = document.getElementById('chatDocName');
                    const subjectEl = document.getElementById('chatDocSubject');
                    const imgEl = document.getElementById('chatDocImg');
                    if (savedName && nameEl) nameEl.innerText = savedName;
                    if (savedSubject && subjectEl) subjectEl.innerText = savedSubject;
                    if (savedImage && imgEl) imgEl.src = savedImage;
                }
            } else {
                // No chat found yet, use localStorage
                const savedName = localStorage.getItem('targetDocName');
                const savedSubject = localStorage.getItem('targetDocSubject');
                const savedImage = localStorage.getItem('targetDocImage');
                const nameEl = document.getElementById('chatDocName');
                const subjectEl = document.getElementById('chatDocSubject');
                const imgEl = document.getElementById('chatDocImg');
                if (savedName && nameEl) nameEl.innerText = savedName;
                if (savedSubject && subjectEl) subjectEl.innerText = savedSubject;
                if (savedImage && imgEl) imgEl.src = savedImage;
            }
        }

        if (chat && chat.messages.length > 0) {
            chat.messages.forEach(msg => window.appendMessage(msg, _currentUser.id));
        }
    }
});
// Optimized 3D Tilt Effect
function initTiltEffect() {
    // اتأكد إن الكلاس هنا هو نفس كلاس الكروت بتاعتك
    const cards = document.querySelectorAll('.doctor-card');
    cards.forEach(card => {
        card.addEventListener('mousemove', e => {
            window.requestAnimationFrame(() => {
                const rect = card.getBoundingClientRect();
                const x = e.clientX - rect.left;
                const y = e.clientY - rect.top;
                const centerX = rect.width / 2;
                const centerY = rect.height / 2;

                // خففنا الزاوية لـ 8 عشان الحركة تبقى أشيك وأسرع
                const rotateX = ((y - centerY) / centerY) * -8;
                const rotateY = ((x - centerX) / centerX) * 8;

                // السطر ده هو سر السرعة: بيلغي الترانزيشن وقت الحركة
                card.style.transition = 'none';
                card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-5px) scale(1.02)`;
            });
        });

        card.addEventListener('mouseleave', () => {
            window.requestAnimationFrame(() => {
                // بنرجع الترانزيشن عشان الكارت يرجع مكانه بنعومة
                card.style.transition = 'transform 0.5s ease';
                card.style.transform = `perspective(1000px) rotateX(0deg) rotateY(0deg) translateY(0px) scale(1)`;
            });
        });
    });
}

// document.addEventListener('DOMContentLoaded', initTiltEffect);

// function initSosHeaderIcon() {
//     const sosBtn = document.getElementById('sosHeaderBtn');
//     const sosBadge = document.getElementById('sosBadge');
//     if (!sosBtn) return;

//     let isSosActive = false;

//     sosBtn.addEventListener('click', () => {
//         if (!isSosActive) {
//             const confirmActivate = confirm("📢 متأكد إنك عاوز تفعل وضع الطوارئ؟\nالرسالة الجاية هتظهر كعاجلة جداً للدكتور.");

//             if (confirmActivate) {
//                 isSosActive = true;
//                 sosBtn.classList.add('active'); // بيشغل التأثير الأحمر
//                 if (sosBadge) sosBadge.style.display = 'none'; // بيخفي العداد

//                 showToast(`🚨 تم تفعيل الطوارئ! سؤالك القادم مميز بـ "URGENT".`);
//             }
//         } else {
//             // لو داس عليه تاني وهو شغال
//             showToast(`⚠️ وضع الطوارئ مفعل بالفعل!`);
//         }
//     });
// }

// document.addEventListener('DOMContentLoaded', initSosHeaderIcon);
// // تشغيل زراير غرف النقاش (نسخة ضد الأخطاء)
// document.addEventListener('DOMContentLoaded', () => {

//     // 1. زرار الانضمام للغرفة اللايف
//     const joinBtn = document.getElementById('joinCsRoom');
//     if(joinBtn) {
//         joinBtn.addEventListener('click', (e) => {
//             e.preventDefault(); // عشان نمنع أي سلوك افتراضي للزرار

//             // بنجرب نشغل الإشعار بتاعك، لو مش موجود بنطلع رسالة عادية
//             try {
//                 if (typeof showToast === "function") {
//                     showToast('🚀 Connecting to CS Midterm Revision...');
//                 } else {
//                     alert('🚀 Connecting to CS Midterm Revision...');
//                 }
//             } catch (err) {
//                 console.log("Toast error, falling back to redirect.");
//             }

//             // النقل للصفحة بعد ثانية
//             // النقل للصفحة بعد ثانية
//             setTimeout(() => {
//                 // غيرنا المسار لصفحة الغرفة المخصصة
//                 window.location.href = 'group-room.html'; 
//             }, 1000);
//         });
//     } else {
//         console.warn("Uniflow: زرار 'joinCsRoom' مش موجود في الـ HTML");
//     }

//     // 2. زرار طلب فتح الغرفة الأوفلاين
//     const reqBtn = document.getElementById('reqDesignRoom');
//     if(reqBtn) {
//         reqBtn.addEventListener('click', (e) => {
//             e.preventDefault();

//             try {
//                 if (typeof showToast === "function") {
//                     showToast('✅ Room request sent to Dr. Sara Kamal.');
//                 } else {
//                     alert('✅ Room request sent to Dr. Sara Kamal.');
//                 }
//             } catch (err) {}

//             // تغيير شكل الزرار
//             reqBtn.innerText = 'Requested';
//             reqBtn.style.opacity = '0.5';
//             reqBtn.style.cursor = 'not-allowed';
//             reqBtn.disabled = true;
//         });
//     }
// });

// // 1. دالة نافذة التأكيد الاحترافية (Custom Confirm)
// window.showConfirm = function(message, onConfirm) {
//     const overlay = document.createElement('div');
//     overlay.className = 'custom-modal-overlay';
//     overlay.innerHTML = `
//         <div class="custom-modal-box">
//             <div style="font-size: 45px; margin-bottom: 15px; animation: sosPulse 1.5s infinite;">🚨</div>
//             <div class="custom-modal-title">${message.replace('\n', '<br>')}</div>
//             <div class="custom-modal-actions">
//                 <button class="custom-modal-btn btn-cancel" id="cancelBtn">إلغاء</button>
//                 <button class="custom-modal-btn btn-confirm" id="confirmBtn">تأكيد الطوارئ</button>
//             </div>
//         </div>
//     `;
//     document.body.appendChild(overlay);

//     // أنيميشن الظهور
//     setTimeout(() => overlay.classList.add('show'), 10);

//     // برمجة زراير النافذة
//     const close = () => {
//         overlay.classList.remove('show');
//         setTimeout(() => overlay.remove(), 300);
//     };

//     document.getElementById('cancelBtn').onclick = close;
//     document.getElementById('confirmBtn').onclick = () => {
//         close();
//         onConfirm(); // لو داس تأكيد، نفذ الأكشن
//     };
// };

// // 2. تحديث كود زرار الطوارئ (S.O.S) عشان يستخدم النافذة الجديدة
// function initSosHeaderIcon() {
//     const sosBtn = document.getElementById('sosHeaderBtn');
//     const sosBadge = document.getElementById('sosBadge');
//     if (!sosBtn) return;

//     let isSosActive = false;

//     sosBtn.addEventListener('click', () => {
//         if (!isSosActive) {
//             // استخدمنا showConfirm بدل confirm القديمة
//             showConfirm("متأكد إنك عاوز تفعل وضع الطوارئ؟\nالرسالة الجاية هتظهر كعاجلة جداً للدكتور.", () => {
//                 // الكود ده هيتنفذ بس لو اليوزر داس "تأكيد"
//                 isSosActive = true;
//                 sosBtn.classList.add('active'); 
//                 if (sosBadge) sosBadge.style.display = 'none'; 

//                 showToast(`تم تفعيل الطوارئ! سؤالك القادم مميز بـ "URGENT".`, '🚨');
//             });
//         } else {
//             showToast(`⚠️ وضع الطوارئ مفعل بالفعل!`);
//         }
//     });
// }
// لو دالة initSosHeaderIcon موجودة عندك قبل كده، استبدلها بالنسخة دي.

document.addEventListener('DOMContentLoaded', function () {

    // ==========================================
    // 1. تشغيل محرك البحث (Live Search)
    // ==========================================
    const searchInput = document.querySelector('.search-bar input');
    const faqs = document.querySelectorAll('.accordion-item');

    searchInput.addEventListener('input', function () {
        const searchTerm = this.value.toLowerCase();

        faqs.forEach(faq => {
            // بيدور في عنوان السؤال وإجابته
            const text = faq.textContent.toLowerCase();
            if (text.includes(searchTerm)) {
                faq.style.display = 'block'; // يظهر السؤال لو الكلمة موجودة
            } else {
                faq.style.display = 'none'; // يخفيه لو مش موجودة
            }
        });
    });

    // ==========================================
    // 2. حركة الأسئلة الشائعة (Accordion)
    // ==========================================
    const accordionHeaders = document.querySelectorAll('.accordion-header');

    accordionHeaders.forEach(header => {
        header.addEventListener('click', function () {
            const content = this.nextElementSibling;

            // لو مفتوحة اقفلها
            if (content.style.maxHeight) {
                content.style.maxHeight = null;
                content.style.paddingBottom = null;
            } else {
                // اقفل أي سؤال تاني مفتوح الأول (عشان الشياكة)
                document.querySelectorAll('.accordion-content').forEach(item => {
                    item.style.maxHeight = null;
                    item.style.paddingBottom = null;
                });

                // افتح السؤال ده
                content.style.maxHeight = content.scrollHeight + 20 + "px";
                content.style.paddingBottom = "18px";
            }
        });
    });

    // ==========================================
    // 3. تشغيل القائمة الاحترافية (Custom Dropdown)
    // ==========================================
    const customSelect = document.querySelector('.custom-select');
    if (customSelect) {
        const selectTrigger = customSelect.querySelector('.select-trigger');
        const customOptions = customSelect.querySelectorAll('.custom-option');
        const hiddenInput = document.getElementById('priority'); // الـ input المخفي

        selectTrigger.addEventListener('click', () => {
            customSelect.classList.toggle('open');
        });

        customOptions.forEach(option => {
            option.addEventListener('click', function () {
                // غير النص للكلمة اللي اختارها
                selectTrigger.querySelector('.selected-value').textContent = this.textContent;
                // حط القيمة في الـ input المخفي عشان تتبعت للباك إند
                if (hiddenInput) hiddenInput.value = this.getAttribute('data-value');

                customOptions.forEach(opt => opt.classList.remove('selected'));
                this.classList.add('selected');
                customSelect.classList.remove('open');
            });
        });

        // اقفل القائمة لو داس في أي حتة براها
        window.addEventListener('click', (e) => {
            if (!customSelect.contains(e.target)) {
                customSelect.classList.remove('open');
            }
        });
    }

    // ==========================================
    // 4. تغيير اسم الملف المرفق
    // ==========================================
    // --- تشغيل زرار رفع الصورة ---
    const fileInput = document.getElementById('attachment');
    const fileNameDisplay = document.getElementById('fileName');

    if (fileInput && fileNameDisplay) {
        fileInput.addEventListener('change', function (e) {
            // لو المستخدم اختار ملف
            if (e.target.files && e.target.files.length > 0) {
                fileNameDisplay.textContent = e.target.files[0].name;
                fileNameDisplay.style.color = '#3182ce';
                fileNameDisplay.style.fontWeight = 'bold';
            } else {
                // لو فتح الويندو وقفلها من غير ما يختار حاجة
                fileNameDisplay.textContent = "No file chosen";
                fileNameDisplay.style.color = 'var(--sup-text-muted)';
                fileNameDisplay.style.fontWeight = 'normal';
            }
        });

    }

    // ==========================================
    // 5. محاكاة إرسال الفورم (Submit Simulation)
    // ==========================================
    const supportForm = document.querySelector('.professional-form');

    if (supportForm) {
        supportForm.addEventListener('submit', function (e) {
            e.preventDefault(); // يمنع الصفحة تحمل من أول وجديد

            const submitBtn = this.querySelector('.submit-btn');
            const originalText = submitBtn.innerHTML;

            // تغيير شكل الزرار للتحميل
            submitBtn.innerHTML = 'Sending...';
            submitBtn.style.opacity = '0.7';
            submitBtn.style.cursor = 'not-allowed';

            // محاكاة تأخير السيرفر (ثانيتين)
            setTimeout(() => {
                alert("Your ticket has been submitted successfully! The Uni-Flow team will review it shortly.");

                // تصفير الفورم بعد الإرسال
                this.reset();
                if (fileNameDisplay) fileNameDisplay.textContent = "No file chosen";
                if (customSelect) {
                    customSelect.querySelector('.selected-value').textContent = "Low - General Inquiry";
                    customSelect.querySelectorAll('.custom-option').forEach(opt => opt.classList.remove('selected'));
                    customSelect.querySelector('.custom-option[data-value="low"]').classList.add('selected');
                }

                // إرجاع الزرار لشكله الطبيعي
                submitBtn.innerHTML = originalText;
                submitBtn.style.opacity = '1';
                submitBtn.style.cursor = 'pointer';
            }, 2000);
        });
    }
});

/**
 * ============================================================
 * نظام الـ Resolve الاحترافي لـ Uni-Flow
 * ============================================================
 */

document.addEventListener('DOMContentLoaded', function () {

    // 1. الدالة الأساسية لإظهار النافذة الزجاجية (الـ Promise)
    function customConfirm(message, title = "Confirmation") {
        return new Promise((resolve) => {
            const modal = document.getElementById('custom-confirm-modal');
            const titleEl = document.getElementById('modal-title');
            const textEl = document.getElementById('modal-text');
            const btnConfirm = document.getElementById('modal-confirm-btn');
            const btnCancel = document.getElementById('modal-cancel-btn');

            if (!modal) {
                console.error("خطأ: لم يتم العثور على id='custom-confirm-modal' في الـ HTML");
                return resolve(false);
            }

            // تحديث نصوص النافذة
            titleEl.textContent = title;
            textEl.textContent = message;

            // إظهار النافذة بأنيميشن
            modal.classList.remove('hide-modal');

            // دالة التنظيف بعد الاختيار
            const finish = (result) => {
                modal.classList.add('hide-modal');
                btnConfirm.onclick = null; // مسح الأوامر عشان ميتكررش
                btnCancel.onclick = null;
                resolve(result);
            };

            // ربط الزراير بالوعد (Promise)
            btnConfirm.onclick = () => finish(true);
            btnCancel.onclick = () => finish(false);
        });
    }

    // 2. مسك زرار الـ Resolve وتركيب الأكشن عليه
    const resolveBtn = document.getElementById('resolve-chat-btn');

    if (resolveBtn) {
        // أهم خطوة: بنمسح أي دالة قديمة اسمها resolveChat كانت ممكن تعطلنا
        window.resolveChat = null;

        resolveBtn.addEventListener('click', function (e) {
            e.preventDefault(); // منع أي تصرف افتراضي للزرار

            // استدعاء الشاشة الزجاجية
            customConfirm("Are you sure you want to mark this discussion as resolved?", "Resolve Discussion")
                .then((isConfirmed) => {

                    // الكود اللي هنا مستحيل يتنفذ إلا لو دوست "Resolve" من الشاشة الزجاجية
                    if (isConfirmed) {
                        console.log("تم التأكيد: جاري إغلاق المحادثة...");

                        // أ- تغيير شكل الزرار فوراً (Visual Feedback)
                        resolveBtn.classList.add('is-resolved');
                        resolveBtn.disabled = true;
                        resolveBtn.style.opacity = "0.5";
                        resolveBtn.style.cursor = "not-allowed";

                        const spanText = resolveBtn.querySelector('span');
                        if (spanText) spanText.textContent = "Resolved";

                        // ب- إظهار الإشعار الزجاجي (الـ Toast اللي عملناه)
                        if (typeof showToast === "function") {
                            showToast("The discussion has been successfully resolved.", "success");
                        }

                        // ج- (اختياري) لو عندك كود بيبعت للسيرفر حطه هنا
                        // fetch('/api/resolve-chat', { method: 'POST', body: JSON.stringify({id: 123}) });
                    } else {
                        console.log("تم الإلغاء: لم يتم تغيير حالة المحادثة.");
                    }
                });
        });
    } else {
        console.warn("تنبيه: زرار الـ Resolve غير موجود في هذه الصفحة.");
    }
});
const contactForm = document.getElementById('contactForm');
const emailInput = document.getElementById('email');

if (contactForm) {
    contactForm.addEventListener('submit', function (e) {
        e.preventDefault();

        let isValid = true;
        const emailValue = emailInput.value.trim();
        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/; // regex بسيط للتأكد من صيغة الإيميل

        // التأكد من الإيميل
        if (!emailPattern.test(emailValue)) {
            emailInput.classList.add('input-error');
            showToast("Please enter a valid email address", "error");
            isValid = false;
        } else {
            emailInput.classList.remove('input-error');
            emailInput.classList.add('input-success');
        }

        // لو كله تمام
        if (isValid) {
            showToast("Sending your message...", "info");
            // هنا محاكاة الإرسال
            setTimeout(() => {
                showToast("Message sent successfully!", "success");
                contactForm.reset();
                document.querySelectorAll('.input-success').forEach(el => el.classList.remove('input-success'));
            }, 2000);
        }
    });
}
/* =========================================
   نظام الرجوع الذكي الشامل (Smart Back Button)
========================================= */
document.addEventListener('DOMContentLoaded', function () {
    // بنمسك كل زراير الرجوع اللي في الموقع
    const backBtns = document.querySelectorAll('.smart-back-btn');

    backBtns.forEach(btn => {
        btn.addEventListener('click', function (e) {
            e.preventDefault(); // بنفرمل اللينك عشان ميروحش للـ index.html فوراً

            // document.referrer بتعرفنا هل اليوزر جاي من صفحة تانية ولا فاتح اللينك مباشر
            if (window.history.length > 1 && document.referrer !== "") {
                // لو جاي من صفحة تانية، رجعه خطوة لورا
                window.history.back();
            } else {
                // لو فاتح اللينك في تاب جديد (مفيش تاريخ)، رجعه للرئيسية كـ خطة بديلة
                window.location.href = 'index.html';
            }
        });
    });
});