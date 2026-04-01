/**
 * Gauge - Velocímetro animado estilo Speedtest
 * Canvas-based gauge con animaciones fluidas
 */

class Gauge {
    constructor(canvasId, options = {}) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');
        
        // Configuración
        this.options = {
            min: 0,
            max: 1000,
            size: 400,
            lineWidth: 20,
            radius: 150,
            startAngle: 0.75 * Math.PI,
            endAngle: 2.25 * Math.PI,
            colors: {
                low: '#00d4ff',
                mid: '#00ff88',
                high: '#ff6b6b'
            },
            ...options
        };
        
        // Estado
        this.currentValue = 0;
        this.targetValue = 0;
        this.currentColor = this.options.colors.low;
        this.animationFrame = null;
        
        // Configurar canvas para alta resolución
        this.setupCanvas();
        
        // Dibujar estado inicial
        this.draw();
    }
    
    setupCanvas() {
        const dpr = window.devicePixelRatio || 1;
        const rect = this.canvas.getBoundingClientRect();
        
        this.canvas.width = rect.width * dpr;
        this.canvas.height = rect.height * dpr;
        
        this.ctx.scale(dpr, dpr);
        
        this.options.size = Math.min(rect.width, rect.height);
        this.options.radius = (this.options.size / 2) - 40;
        this.options.lineWidth = Math.max(15, this.options.size / 20);
    }
    
    setValue(value, animate = true) {
        this.targetValue = Math.min(value, this.options.max);
        this.currentColor = this.getColorForValue(this.targetValue);
        
        if (animate) {
            this.animateValue();
        } else {
            this.currentValue = this.targetValue;
            this.draw();
        }
    }
    
    getColorForValue(value) {
        const percent = value / this.options.max;
        
        if (percent < 0.33) {
            return this.options.colors.low;
        } else if (percent < 0.66) {
            return this.options.colors.mid;
        } else {
            return this.options.colors.high;
        }
    }
    
    animateValue() {
        if (this.animationFrame) {
            cancelAnimationFrame(this.animationFrame);
        }
        
        const startTime = performance.now();
        const startValue = this.currentValue;
        const duration = 300; // ms
        
        const animate = (currentTime) => {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            
            // Easing out cubic
            const eased = 1 - Math.pow(1 - progress, 3);
            
            this.currentValue = startValue + (this.targetValue - startValue) * eased;
            this.draw();
            
            if (progress < 1) {
                this.animationFrame = requestAnimationFrame(animate);
            }
        };
        
        this.animationFrame = requestAnimationFrame(animate);
    }
    
    draw() {
        const ctx = this.ctx;
        const centerX = this.options.size / 2;
        const centerY = this.options.size / 2;
        const radius = this.options.radius;
        const lineWidth = this.options.lineWidth;
        
        // Limpiar canvas
        ctx.clearRect(0, 0, this.options.size, this.options.size);
        
        // Dibujar fondo del gauge (track)
        this.drawArc(centerX, centerY, radius, this.options.startAngle, this.options.endAngle, lineWidth, 'rgba(255, 255, 255, 0.1)');
        
        // Dibujar arco de progreso
        const valueAngle = this.getValueAngle(this.currentValue);
        this.drawArc(centerX, centerY, radius, this.options.startAngle, valueAngle, lineWidth, this.currentColor, true);
        
        // Dibujar marcas
        this.drawMarks(centerX, centerY, radius);
        
        // Dibujar aguja
        this.drawNeedle(centerX, centerY, radius, valueAngle);
    }
    
    drawArc(x, y, radius, startAngle, endAngle, lineWidth, color, gradient = false) {
        const ctx = this.ctx;
        
        ctx.beginPath();
        ctx.arc(x, y, radius, startAngle, endAngle);
        ctx.lineWidth = lineWidth;
        ctx.lineCap = 'round';
        
        if (gradient) {
            const gradient = ctx.createConicGradient(startAngle, x, y);
            gradient.addColorStop(0, 'rgba(0, 212, 255, 0.3)');
            gradient.addColorStop(0.5, this.currentColor);
            gradient.addColorStop(1, this.currentColor);
            ctx.strokeStyle = gradient;
        } else {
            ctx.strokeStyle = color;
        }
        
        ctx.stroke();
    }
    
    drawMarks(centerX, centerY, radius) {
        const ctx = this.ctx;
        const innerRadius = radius - this.options.lineWidth / 2 - 10;
        
        // Marcas principales (cada 100 Mbps)
        for (let i = 0; i <= 10; i++) {
            const value = i * (this.options.max / 10);
            const angle = this.getValueAngle(value);
            
            const startX = centerX + innerRadius * Math.cos(angle);
            const startY = centerY + innerRadius * Math.sin(angle);
            const endRadius = innerRadius - 10;
            const endX = centerX + endRadius * Math.cos(angle);
            const endY = centerY + endRadius * Math.sin(angle);
            
            ctx.beginPath();
            ctx.moveTo(startX, startY);
            ctx.lineTo(endX, endY);
            ctx.lineWidth = i % 5 === 0 ? 2 : 1;
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
            ctx.stroke();
            
            // Números en marcas principales
            if (i % 2 === 0) {
                const textRadius = endRadius - 15;
                const textX = centerX + textRadius * Math.cos(angle);
                const textY = centerY + textRadius * Math.sin(angle);
                
                ctx.font = '11px Inter, sans-serif';
                ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillText(value.toString(), textX, textY);
            }
        }
    }
    
    drawNeedle(centerX, centerY, radius, angle) {
        const ctx = this.ctx;
        
        // Línea fina que indica el valor actual
        const needleLength = radius - this.options.lineWidth / 2 - 25;
        
        ctx.beginPath();
        ctx.moveTo(centerX, centerY);
        ctx.lineTo(
            centerX + needleLength * Math.cos(angle),
            centerY + needleLength * Math.sin(angle)
        );
        ctx.lineWidth = 2;
        ctx.strokeStyle = this.currentColor;
        ctx.stroke();
        
        // Punto central
        ctx.beginPath();
        ctx.arc(centerX, centerY, 6, 0, Math.PI * 2);
        ctx.fillStyle = this.currentColor;
        ctx.fill();
        
        // Brillo en el punto
        ctx.beginPath();
        ctx.arc(centerX - 2, centerY - 2, 3, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
        ctx.fill();
    }
    
    getValueAngle(value) {
        const percent = Math.min(value / this.options.max, 1);
        return this.options.startAngle + percent * (this.options.endAngle - this.options.startAngle);
    }
    
    // Método para animación de "idle" cuando no hay valor
    startIdleAnimation() {
        const animate = () => {
            const time = Date.now() / 1000;
            const value = 20 + Math.sin(time * 2) * 10;
            this.currentValue = value;
            this.currentColor = this.options.colors.low;
            this.draw();
            this.animationFrame = requestAnimationFrame(animate);
        };
        animate();
    }
    
    stopIdleAnimation() {
        if (this.animationFrame) {
            cancelAnimationFrame(this.animationFrame);
            this.animationFrame = null;
        }
    }
    
    // Resetear el gauge
    reset() {
        this.stopIdleAnimation();
        this.currentValue = 0;
        this.targetValue = 0;
        this.currentColor = this.options.colors.low;
        this.draw();
    }
}

// Exportar para uso global
window.Gauge = Gauge;