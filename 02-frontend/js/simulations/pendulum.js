/**
 * 🇮🇵 محاكاة البندول البسيط
 * 
 * المعادلة: T = 2π√(L/g)
 * المؤلف: عبدالله مصطفى
 * البريد: podemostfa6@gmail.com
 */

class PendulumSimulation {
    constructor(canvasId, options = {}) {
        this.canvas = document.getElementById(canvasId);
        if (!this.canvas) return;
        this.ctx = this.canvas.getContext('2d');
        
        // الإعدادات الافتراضية
        this.settings = {
            length: options.length || 1.0,        // متر
            mass: options.mass || 0.5,            // كغ
            gravity: options.gravity || 9.8,      // م/ث²
            angle: options.angle || Math.PI / 6,  // 30 درجة
            damping: options.damping || 0.001,   // التخميد
            ...options
        };
        
        // حالة المحاكاة
        this.state = {
            angle: this.settings.angle,
            velocity: 0,
            acceleration: 0,
            time: 0
        };
        
        // الرسم
        this.origin = { x: 0, y: 0 };
        this.scale = 100; // 100 بكسل = 1 متر
        this.isRunning = false;
        this.animationId = null;
        
        this.init();
    }
    
    init() {
        this.resize();
        window.addEventListener('resize', () => this.resize());
        this.origin = {
            x: this.canvas.width / 2,
            y: 50
        };
    }
    
    resize() {
        const container = this.canvas.parentElement;
        if (container) {
            this.canvas.width = container.clientWidth;
        }
        this.canvas.height = 400;
    }
    
    // حساب الدورة النظرية
    calculatePeriod() {
        const { length, gravity } = this.settings;
        return 2 * Math.PI * Math.sqrt(length / gravity);
    }
    
    // حساب الطاقة
    calculateEnergy() {
        const { mass, gravity, length } = this.settings;
        const { angle, velocity } = this.state;
        
        const height = length * (1 - Math.cos(angle));
        const potentialEnergy = mass * gravity * height;
        const kineticEnergy = 0.5 * mass * Math.pow(length * velocity, 2);
        
        return {
            potential: potentialEnergy,
            kinetic: kineticEnergy,
            total: potentialEnergy + kineticEnergy
        };
    }
    
    // تحديث الفيزياء
    update(dt) {
        const { length, gravity, damping } = this.settings;
        
        // معادلة الحركة: α = -(g/L)sin(θ)
        this.state.acceleration = -(gravity / length) * Math.sin(this.state.angle);
        
        // إضافة التخميد
        this.state.acceleration -= damping * this.state.velocity;
        
        // تحديث السرعة والإزاحة
        this.state.velocity += this.state.acceleration * dt;
        this.state.angle += this.state.velocity * dt;
        this.state.time += dt;
    }
    
    // الرسم
    draw() {
        const ctx = this.ctx;
        const { length, mass } = this.settings;
        const { angle } = this.state;
        
        // مسح الشاشة
        ctx.fillStyle = '#0a0a1a';
        ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // رسم نقطة التثبيت
        ctx.beginPath();
        ctx.arc(this.origin.x, this.origin.y, 8, 0, Math.PI * 2);
        ctx.fillStyle = '#ffd700';
        ctx.fill();
        
        // حساب موقع الكتلة
        const bobX = this.origin.x + Math.sin(angle) * length * this.scale;
        const bobY = this.origin.y + Math.cos(angle) * length * this.scale;
        
        // رسم الخيط
        ctx.beginPath();
        ctx.moveTo(this.origin.x, this.origin.y);
        ctx.lineTo(bobX, bobY);
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
        ctx.lineWidth = 2;
        ctx.stroke();
        
        // رسم الكتلة
        const bobRadius = 10 + mass * 10;
        ctx.beginPath();
        ctx.arc(bobX, bobY, bobRadius, 0, Math.PI * 2);
        
        // تدرج لوني للكتلة
        const gradient = ctx.createRadialGradient(
            bobX - bobRadius/3, bobY - bobRadius/3, 0,
            bobX, bobY, bobRadius
        );
        gradient.addColorStop(0, '#4CAF50');
        gradient.addColorStop(1, '#1a5f2a');
        
        ctx.fillStyle = gradient;
        ctx.fill();
        ctx.strokeStyle = '#ffd700';
        ctx.lineWidth = 2;
        ctx.stroke();
        
        // رسم مسار الحركة (القوس)
        ctx.beginPath();
        ctx.arc(
            this.origin.x,
            this.origin.y,
            length * this.scale,
            Math.PI/2 - Math.abs(this.settings.angle),
            Math.PI/2 + Math.abs(this.settings.angle)
        );
        ctx.strokeStyle = 'rgba(255, 215, 0, 0.2)';
        ctx.setLineDash([5, 5]);
        ctx.stroke();
        ctx.setLineDash([]);
        
        // رسم الزاوية
        if (Math.abs(angle) > 0.05) {
            ctx.beginPath();
            ctx.arc(this.origin.x, this.origin.y, 30, Math.PI/2, Math.PI/2 + angle, angle < 0);
            ctx.strokeStyle = 'rgba(255, 215, 0, 0.5)';
            ctx.lineWidth = 1;
            ctx.stroke();
        }
        
        // معلومات على الشاشة
        this.drawInfo();
    }
    
    drawInfo() {
        const ctx = this.ctx;
        const energy = this.calculateEnergy();
        const period = this.calculatePeriod();
        
        ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
        ctx.font = '14px Cairo, sans-serif';
        ctx.textAlign = 'left';
        
        const info = [
            `الزاوية: ${(this.state.angle * 180 / Math.PI).toFixed(1)}°`,
            `السرعة الزاوية: ${this.state.velocity.toFixed(3)} راد/ث`,
            `التسارع الزاوي: ${this.state.acceleration.toFixed(3)} راد/ث²`,
            `الدورة: ${period.toFixed(2)} ثانية`,
            `الطاقة الوضعية: ${energy.potential.toFixed(3)} جول`,
            `الطاقة الحركية: ${energy.kinetic.toFixed(3)} جول`,
            `الطاقة الكلية: ${energy.total.toFixed(3)} جول`
        ];
        
        info.forEach((line, i) => {
            ctx.fillText(line, 10, 30 + i * 22);
        });
    }
    
    // التشغيل
    start() {
        if (this.isRunning) return;
        this.isRunning = true;
        this.lastTime = performance.now();
        this.loop();
    }
    
    // الإيقاف
    stop() {
        this.isRunning = false;
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
        }
    }
    
    // إعادة الضبط
    reset() {
        this.stop();
        this.state = {
            angle: this.settings.angle,
            velocity: 0,
            acceleration: 0,
            time: 0
        };
        this.draw();
    }
    
    // حلقة المحاكاة
    loop() {
        if (!this.isRunning) return;
        
        const currentTime = performance.now();
        const dt = Math.min((currentTime - this.lastTime) / 1000, 0.05); // حد أقصى 50ms
        this.lastTime = currentTime;
        
        this.update(dt);
        this.draw();
        
        this.animationId = requestAnimationFrame(() => this.loop());
    }
    
    // تغيير الإعدادات
    setLength(length) {
        this.settings.length = length;
        this.scale = Math.min(100, (this.canvas.height - 100) / length);
    }
    
    setMass(mass) {
        this.settings.mass = mass;
    }
    
    setGravity(gravity) {
        this.settings.gravity = gravity;
    }
    
    setAngle(angleDegrees) {
        this.settings.angle = angleDegrees * Math.PI / 180;
        this.reset();
    }
    
    // الحصول على البيانات
    getData() {
        return {
            settings: { ...this.settings },
            state: { ...this.state },
            period: this.calculatePeriod(),
            energy: this.calculateEnergy()
        };
    }
}

// تصدير
if (typeof module !== 'undefined' && module.exports) {
    module.exports = PendulumSimulation;
}
