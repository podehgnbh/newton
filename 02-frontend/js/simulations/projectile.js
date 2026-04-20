/**
 * 🇮🇵 محاكاة حركة القذائف
 * 
 * المعادلات:
 * x = v₀·cos(θ)·t
 * y = v₀·sin(θ)·t - ½gt²
 * 
 * المؤلف: عبدالله مصطفى
 * البريد: podemostfa6@gmail.com
 */

class ProjectileSimulation {
    constructor(canvasId, options = {}) {
        this.canvas = document.getElementById(canvasId);
        if (!this.canvas) return;
        this.ctx = this.canvas.getContext('2d');
        
        this.settings = {
            velocity: options.velocity || 50,      // م/ث
            angle: options.angle || 45,           // درجة
            gravity: options.gravity || 9.8,      // م/ث²
            height: options.height || 0,          // م
            ...options
        };
        
        this.state = {
            time: 0,
            points: [],
            isRunning: false
        };
        
        this.scale = 5; // 5 بكسل لكل متر
        this.init();
    }
    
    init() {
        this.resize();
        window.addEventListener('resize', () => this.resize());
    }
    
    resize() {
        const container = this.canvas.parentElement;
        if (container) {
            this.canvas.width = container.clientWidth;
        }
        this.canvas.height = 400;
    }
    
    start() {
        this.state.time = 0;
        this.state.points = [];
        this.state.isRunning = true;
        this.lastTime = performance.now();
        this.loop();
    }
    
    stop() {
        this.state.isRunning = false;
    }
    
    reset() {
        this.stop();
        this.state.time = 0;
        this.state.points = [];
        this.draw();
    }
    
    update(dt) {
        if (!this.state.isRunning) return;
        
        this.state.time += dt * 2; // تسريع المحاكاة قليلاً
        
        const v0 = this.settings.velocity;
        const theta = this.settings.angle * Math.PI / 180;
        const g = this.settings.gravity;
        const h0 = this.settings.height;
        const t = this.state.time;
        
        const x = v0 * Math.cos(theta) * t;
        const y = h0 + (v0 * Math.sin(theta) * t) - (0.5 * g * t * t);
        
        if (y < 0) {
            this.state.isRunning = false;
            return;
        }
        
        this.state.points.push({ x, y });
    }
    
    draw() {
        const ctx = this.ctx;
        const w = this.canvas.width;
        const h = this.canvas.height;
        
        ctx.clearRect(0, 0, w, h);
        
        // رسم الأرض
        ctx.beginPath();
        ctx.moveTo(0, h - 20);
        ctx.lineTo(w, h - 20);
        ctx.strokeStyle = '#1a5f2a';
        ctx.lineWidth = 4;
        ctx.stroke();
        
        // رسم المسار
        if (this.state.points.length > 1) {
            ctx.beginPath();
            ctx.moveTo(20 + this.state.points[0].x * this.scale, h - 20 - this.state.points[0].y * this.scale);
            for (let p of this.state.points) {
                ctx.lineTo(20 + p.x * this.scale, h - 20 - p.y * this.scale);
            }
            ctx.strokeStyle = '#ffd700';
            ctx.setLineDash([5, 5]);
            ctx.stroke();
            ctx.setLineDash([]);
        }
        
        // رسم القذيفة
        if (this.state.points.length > 0) {
            const last = this.state.points[this.state.points.length - 1];
            ctx.beginPath();
            ctx.arc(20 + last.x * this.scale, h - 20 - last.y * this.scale, 8, 0, Math.PI * 2);
            ctx.fillStyle = '#c41e3a';
            ctx.fill();
        }
        
        this.drawInfo();
    }
    
    drawInfo() {
        const ctx = this.ctx;
        ctx.fillStyle = '#ffffff';
        ctx.font = '14px Cairo';
        const last = this.state.points[this.state.points.length - 1] || { x: 0, y: 0 };
        ctx.fillText(`المسافة الأفقية: ${last.x.toFixed(2)} م`, 10, 30);
        ctx.fillText(`الارتفاع: ${last.y.toFixed(2)} م`, 10, 55);
        ctx.fillText(`الزمن: ${this.state.time.toFixed(2)} ث`, 10, 80);
    }
    
    loop() {
        if (!this.state.isRunning) return;
        const now = performance.now();
        const dt = (now - this.lastTime) / 1000;
        this.lastTime = now;
        
        this.update(dt);
        this.draw();
        requestAnimationFrame(() => this.loop());
    }
}
