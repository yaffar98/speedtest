/**
 * Chart - Mini gráfica de resultados históricos
 * Canvas-based sparkline chart
 */

class SparklineChart {
    constructor(canvasId, options = {}) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');
        
        this.options = {
            width: options.width || 300,
            height: options.height || 80,
            lineColor: options.lineColor || '#00d4ff',
            fillColor: options.fillColor || 'rgba(0, 212, 255, 0.1)',
            gridColor: options.gridColor || 'rgba(255, 255, 255, 0.1)',
            maxPoints: options.maxPoints || 20,
            ...options
        };
        
        this.data = [];
        
        this.setupCanvas();
    }
    
    setupCanvas() {
        const dpr = window.devicePixelRatio || 1;
        this.canvas.width = this.options.width * dpr;
        this.canvas.height = this.options.height * dpr;
        this.canvas.style.width = this.options.width + 'px';
        this.canvas.style.height = this.options.height + 'px';
        this.ctx.scale(dpr, dpr);
    }
    
    setData(data) {
        this.data = data.slice(-this.options.maxPoints);
        this.draw();
    }
    
    addPoint(value) {
        this.data.push(value);
        if (this.data.length > this.options.maxPoints) {
            this.data.shift();
        }
        this.draw();
    }
    
    draw() {
        const ctx = this.ctx;
        const { width, height, lineColor, fillColor, gridColor } = this.options;
        
        ctx.clearRect(0, 0, width, height);
        
        if (this.data.length < 2) return;
        
        const padding = 10;
        const chartWidth = width - padding * 2;
        const chartHeight = height - padding * 2;
        
        // Encontrar min/max
        const minVal = Math.min(...this.data);
        const maxVal = Math.max(...this.data);
        const range = maxVal - minVal || 1;
        
        // Calcular puntos
        const points = this.data.map((val, i) => ({
            x: padding + (i / (this.data.length - 1)) * chartWidth,
            y: padding + chartHeight - ((val - minVal) / range) * chartHeight
        }));
        
        // Dibujar área rellena
        ctx.beginPath();
        ctx.moveTo(points[0].x, padding + chartHeight);
        points.forEach(p => ctx.lineTo(p.x, p.y));
        ctx.lineTo(points[points.length - 1].x, padding + chartHeight);
        ctx.closePath();
        ctx.fillStyle = fillColor;
        ctx.fill();
        
        // Dibujar línea
        ctx.beginPath();
        points.forEach((p, i) => {
            if (i === 0) ctx.moveTo(p.x, p.y);
            else ctx.lineTo(p.x, p.y);
        });
        ctx.strokeStyle = lineColor;
        ctx.lineWidth = 2;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.stroke();
        
        // Dibujar puntos
        points.forEach(p => {
            ctx.beginPath();
            ctx.arc(p.x, p.y, 3, 0, Math.PI * 2);
            ctx.fillStyle = lineColor;
            ctx.fill();
        });
        
        // Etiquetas min/max
        ctx.font = '10px Inter, sans-serif';
        ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
        ctx.textAlign = 'left';
        ctx.fillText(`${maxVal.toFixed(0)} Mbps`, padding, padding - 2);
        ctx.textAlign = 'right';
        ctx.fillText(`${minVal.toFixed(0)} Mbps`, width - padding, height - padding + 12);
    }
    
    clear() {
        this.data = [];
        this.ctx.clearRect(0, 0, this.options.width, this.options.height);
    }
}

window.SparklineChart = SparklineChart;