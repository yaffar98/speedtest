/**
 * SpeedTest App - Controlador principal de la aplicación
 * Incluye: selector de servidor, temas, historial, gráfica y calidad de conexión
 */

class SpeedTestApp {
    constructor() {
        // Elementos DOM
        this.elements = {
            // Splash
            splashScreen: document.getElementById('splashScreen'),
            appContainer: document.getElementById('appContainer'),
            
            // Gauge
            gaugeCanvas: document.getElementById('gaugeCanvas'),
            gaugeValue: document.getElementById('gaugeValue'),
            gaugeUnit: document.getElementById('gaugeUnit'),
            gaugeLabel: document.getElementById('gaugeLabel'),
            
            // Métricas
            downloadValue: document.getElementById('downloadValue'),
            uploadValue: document.getElementById('uploadValue'),
            pingValue: document.getElementById('pingValue'),
            jitterValue: document.getElementById('jitterValue'),
            downloadBar: document.getElementById('downloadBar'),
            uploadBar: document.getElementById('uploadBar'),
            pingBar: document.getElementById('pingBar'),
            jitterBar: document.getElementById('jitterBar'),
            
            // UI
            goButton: document.getElementById('goButton'),
            statusText: document.getElementById('statusText'),
            statusProgress: document.getElementById('statusProgress'),
            statusProgressFill: document.getElementById('statusProgressFill'),
            serverName: document.getElementById('serverName'),
            ipInfo: document.getElementById('ipInfo'),
            
            // Quality
            qualityBadge: document.getElementById('qualityBadge'),
            
            // Server selector
            serverSelector: document.getElementById('serverSelector'),
            serverBtn: document.getElementById('serverBtn'),
            serverDropdown: document.getElementById('serverDropdown'),
            
            // Theme
            themeBtn: document.getElementById('themeBtn'),
            
            // History
            historyPanel: document.getElementById('historyPanel'),
            historyList: document.getElementById('historyList'),
            historyCount: document.getElementById('historyCount'),
            historyChart: document.getElementById('historyChart'),
            historyChartContainer: document.getElementById('historyChartContainer'),
            showHistory: document.getElementById('showHistory'),
            closeHistory: document.getElementById('closeHistory'),
            exportJson: document.getElementById('exportJson'),
            clearHistory: document.getElementById('clearHistory'),
            
            // Settings
            settingsPanel: document.getElementById('settingsPanel'),
            showSettings: document.getElementById('showSettings'),
            closeSettings: document.getElementById('closeSettings'),
            customServerUrl: document.getElementById('customServerUrl'),
            saveServerUrl: document.getElementById('saveServerUrl'),
            testDuration: document.getElementById('testDuration'),
            
            // Modal
            resultsModal: document.getElementById('resultsModal'),
            resultsBody: document.getElementById('resultsBody'),
            closeModal: document.getElementById('closeModal'),
            saveResult: document.getElementById('saveResult'),
            copyResult: document.getElementById('copyResult'),
            
            // Error Modal
            errorModal: document.getElementById('errorModal'),
            errorMessage: document.getElementById('errorMessage'),
            closeErrorModal: document.getElementById('closeErrorModal'),
            retryTest: document.getElementById('retryTest')
        };
        
        // Estado
        this.isRunning = false;
        this.gauge = null;
        this.chart = null;
        this.speedTest = null;
        this.history = [];
        this.currentResults = null;
        this.currentServer = 'localhost';
        this.currentTheme = 'cyan';
        
        // Configuración del servidor
        this.servers = {
            localhost: {
                name: 'Servidor Local',
                url: window.location.origin,
                location: 'localhost:3000'
            }
        };
        
        // Inicializar
        this.init();
    }
    
    /**
     * Inicializar la aplicación
     */
    async init() {
        // Mostrar splash screen
        await this.showSplash();
        
        // Inicializar Gauge
        this.gauge = new Gauge('gaugeCanvas', {
            max: 500,
            colors: {
                low: '#00d4ff',
                mid: '#00ff88',
                high: '#ff6b6b'
            }
        });
        
        // Inicializar Chart
        this.chart = new SparklineChart('historyChart', {
            width: 300,
            height: 80,
            lineColor: '#00d4ff',
            fillColor: 'rgba(0, 212, 255, 0.1)'
        });
        
        // Inicializar SpeedTest
        this.initSpeedTest();
        
        // Cargar historial y configuración
        this.loadHistory();
        this.loadSettings();
        
        // Configurar event listeners
        this.setupEventListeners();
        
        // Detectar IP
        this.detectIP();
        
        // Ocultar splash y mostrar app
        await this.hideSplash();
    }
    
    /**
     * Mostrar splash screen con animación
     */
    showSplash() {
        return new Promise(resolve => {
            setTimeout(resolve, 1500);
        });
    }
    
    /**
     * Ocultar splash screen
     */
    hideSplash() {
        return new Promise(resolve => {
            this.elements.splashScreen.classList.add('hidden');
            this.elements.appContainer.style.opacity = '1';
            setTimeout(resolve, 500);
        });
    }
    
    /**
     * Inicializar SpeedTest
     */
    initSpeedTest() {
        const duration = parseInt(localStorage.getItem('speedtest_duration') || '10000');
        
        this.speedTest = new SpeedTest({
            serverUrl: this.servers[this.currentServer]?.url || window.location.origin,
            downloadDuration: duration,
            uploadDuration: duration * 0.8,
            onProgress: (data) => this.handleProgress(data),
            onStatus: (status) => this.handleStatus(status),
            onComplete: (results) => this.handleComplete(results),
            onError: (error) => this.handleError(error)
        });
    }
    
    /**
     * Configurar event listeners
     */
    setupEventListeners() {
        // Botón GO
        this.elements.goButton.addEventListener('click', () => this.startTest());
        
        // Server selector
        this.elements.serverBtn.addEventListener('click', () => this.toggleServerDropdown());
        document.querySelectorAll('.server-option').forEach(option => {
            option.addEventListener('click', (e) => this.selectServer(e));
        });
        
        // Theme
        document.querySelectorAll('.theme-option').forEach(btn => {
            btn.addEventListener('click', (e) => this.setTheme(e.target.closest('.theme-option').dataset.theme));
        });
        
        // Historial
        this.elements.showHistory.addEventListener('click', () => this.showHistory());
        this.elements.closeHistory.addEventListener('click', () => this.hideHistory());
        this.elements.exportJson.addEventListener('click', () => this.exportHistory());
        this.elements.clearHistory.addEventListener('click', () => this.clearHistory());
        
        // Settings
        this.elements.showSettings.addEventListener('click', () => this.showSettings());
        this.elements.closeSettings.addEventListener('click', () => this.hideSettings());
        this.elements.saveServerUrl.addEventListener('click', () => this.saveCustomServer());
        this.elements.testDuration.addEventListener('change', (e) => this.saveDuration(e.target.value));
        
        // Modal
        this.elements.closeModal.addEventListener('click', () => this.hideModal());
        this.elements.saveResult.addEventListener('click', () => this.saveResult());
        this.elements.copyResult.addEventListener('click', () => this.copyResult());
        
        // Error Modal
        this.elements.closeErrorModal.addEventListener('click', () => this.hideErrorModal());
        this.elements.retryTest.addEventListener('click', () => {
            this.hideErrorModal();
            this.startTest();
        });
        
        // Cerrar modales con Escape
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.hideModal();
                this.hideHistory();
                this.hideSettings();
                this.hideErrorModal();
            }
        });
        
        // Cerrar dropdowns al hacer clic fuera
        document.addEventListener('click', (e) => {
            if (!e.target.closest('.server-selector')) {
                this.elements.serverSelector.classList.remove('open');
            }
        });
        
        // Redimensionar
        window.addEventListener('resize', () => {
            if (this.gauge) {
                this.gauge.setupCanvas();
                this.gauge.draw();
            }
        });
    }
    
    /**
     * Iniciar prueba de velocidad
     */
    async startTest() {
        if (this.isRunning) return;
        
        this.isRunning = true;
        this.elements.goButton.disabled = true;
        this.elements.goButton.classList.add('running');
        this.elements.goButton.querySelector('.go-text').textContent = '...';
        this.elements.statusProgress.classList.add('active');
        this.elements.statusProgressFill.style.width = '0%';
        
        // Resetear métricas
        this.resetMetrics();
        
        // Actualizar calidad
        this.updateQuality('testing');
        
        try {
            // Reiniciar SpeedTest con la URL actual
            this.initSpeedTest();
            await this.speedTest.runFullTest();
        } catch (error) {
            this.showError(error.message);
        } finally {
            this.isRunning = false;
            this.elements.goButton.disabled = false;
            this.elements.goButton.classList.remove('running');
            this.elements.goButton.querySelector('.go-text').textContent = 'GO';
            this.elements.statusProgress.classList.remove('active');
        }
    }
    
    /**
     * Resetear métricas visuales
     */
    resetMetrics() {
        this.elements.downloadValue.textContent = '--';
        this.elements.uploadValue.textContent = '--';
        this.elements.pingValue.textContent = '--';
        this.elements.jitterValue.textContent = '--';
        
        this.elements.downloadBar.style.width = '0%';
        this.elements.uploadBar.style.width = '0%';
        this.elements.pingBar.style.width = '0%';
        this.elements.jitterBar.style.width = '0%';
    }
    
    /**
     * Manejar progreso de la prueba
     */
    handleProgress(data) {
        const { type, value, percent } = data;
        
        switch (type) {
            case 'download':
                this.updateMetric('download', value, percent);
                this.gauge.setValue(value, true);
                this.elements.gaugeLabel.textContent = 'Descargando';
                this.elements.statusProgressFill.style.width = `${percent * 0.4}%`;
                break;
                
            case 'upload':
                this.updateMetric('upload', value, percent);
                this.gauge.setValue(value, true);
                this.elements.gaugeLabel.textContent = 'Subiendo';
                this.elements.statusProgressFill.style.width = `${40 + percent * 0.4}%`;
                break;
                
            case 'ping':
                this.updateMetric('ping', value, percent);
                this.elements.statusProgressFill.style.width = `${percent * 0.2}%`;
                break;
        }
    }
    
    /**
     * Actualizar métrica visual
     */
    updateMetric(type, value, percent) {
        const valueEl = this.elements[`${type}Value`];
        const barEl = this.elements[`${type}Bar`];
        
        if (valueEl) {
            valueEl.textContent = type === 'ping' || type === 'jitter' 
                ? Math.round(value) 
                : value.toFixed(2);
        }
        
        if (barEl) {
            barEl.style.width = `${Math.min(percent, 100)}%`;
        }
    }
    
    /**
     * Manejar cambio de estado
     */
    handleStatus(status) {
        this.elements.statusText.textContent = status;
    }
    
    /**
     * Manejar completado de la prueba
     */
    handleComplete(results) {
        this.currentResults = results;
        
        // Actualizar UI final
        this.elements.downloadValue.textContent = results.download.toFixed(2);
        this.elements.uploadValue.textContent = results.upload.toFixed(2);
        this.elements.pingValue.textContent = Math.round(results.ping);
        this.elements.jitterValue.textContent = Math.round(results.jitter);
        
        // Actualizar gauge
        const maxValue = Math.max(results.download, results.upload);
        this.gauge.setValue(maxValue, true);
        this.elements.gaugeLabel.textContent = 'Completado';
        
        // Actualizar barras
        this.elements.downloadBar.style.width = '100%';
        this.elements.uploadBar.style.width = '100%';
        this.elements.pingBar.style.width = '100%';
        this.elements.jitterBar.style.width = '100%';
        
        // Actualizar calidad
        this.updateQualityFromResults(results);
        
        // Actualizar gráfica
        this.chart.addPoint(results.download);
        
        // Mostrar resultados
        this.showResults(results);
        
        // Guardar en historial
        this.saveToHistory(results);
    }
    
    /**
     * Manejar errores
     */
    handleError(message) {
        this.elements.statusText.textContent = `Error: ${message}`;
        this.gauge.reset();
        this.gauge.startIdleAnimation();
        this.updateQuality('ready');
    }
    
    /**
     * Actualizar indicador de calidad
     */
    updateQuality(status) {
        const badge = this.elements.qualityBadge;
        badge.className = 'quality-badge';
        
        switch (status) {
            case 'testing':
                badge.classList.add('testing');
                badge.innerHTML = '<span class="quality-icon">⏳</span><span class="quality-text">Midiendo...</span>';
                break;
            default:
                badge.innerHTML = '<span class="quality-icon">●</span><span class="quality-text">Listo para medir</span>';
        }
    }
    
    /**
     * Actualizar calidad basada en resultados
     */
    updateQualityFromResults(results) {
        const badge = this.elements.qualityBadge;
        badge.className = 'quality-badge';
        
        const { download, upload, ping, jitter } = results;
        
        // Calcular score de calidad
        let score = 0;
        
        // Download (hasta 40 puntos)
        score += Math.min(download / 10, 40);
        
        // Upload (hasta 30 puntos)
        score += Math.min(upload / 5, 30);
        
        // Ping (hasta 20 puntos, menos es mejor)
        score += Math.max(20 - ping / 5, 0);
        
        // Jitter (hasta 10 puntos, menos es mejor)
        score += Math.max(10 - jitter / 2, 0);
        
        if (score >= 80) {
            badge.classList.add('excellent');
            badge.innerHTML = '<span class="quality-icon">●</span><span class="quality-text">Excelente</span>';
        } else if (score >= 60) {
            badge.classList.add('good');
            badge.innerHTML = '<span class="quality-icon">●</span><span class="quality-text">Buena</span>';
        } else if (score >= 40) {
            badge.classList.add('regular');
            badge.innerHTML = '<span class="quality-icon">●</span><span class="quality-text">Regular</span>';
        } else {
            badge.classList.add('bad');
            badge.innerHTML = '<span class="quality-icon">●</span><span class="quality-text">Mala</span>';
        }
    }
    
    /**
     * Mostrar error
     */
    showError(message) {
        this.elements.errorMessage.textContent = message || 'No se pudo conectar con el servidor.';
        this.elements.errorModal.classList.add('open');
        this.gauge.reset();
        this.gauge.startIdleAnimation();
        this.updateQuality('ready');
    }
    
    /**
     * Ocultar modal de error
     */
    hideErrorModal() {
        this.elements.errorModal.classList.remove('open');
    }
    
    /**
     * Toggle dropdown de servidores
     */
    toggleServerDropdown() {
        this.elements.serverSelector.classList.toggle('open');
    }
    
    /**
     * Seleccionar servidor
     */
    selectServer(e) {
        const serverKey = e.currentTarget.dataset.server;
        
        if (serverKey === 'custom') {
            this.elements.customServerUrl.focus();
            this.elements.serverSelector.classList.remove('open');
            this.showSettings();
            return;
        }
        
        this.currentServer = serverKey;
        this.elements.serverName.textContent = this.servers[serverKey]?.name || 'Localhost';
        this.elements.serverSelector.classList.remove('open');
        
        // Reiniciar SpeedTest con nuevo servidor
        this.initSpeedTest();
    }
    
    /**
     * Guardar servidor personalizado
     */
    saveCustomServer() {
        const url = this.elements.customServerUrl.value.trim();
        if (!url) return;
        
        this.servers.custom = {
            name: 'Servidor Personalizado',
            url: url,
            location: url.replace(/^https?:\/\//, '')
        };
        
        this.currentServer = 'custom';
        this.elements.serverName.textContent = 'Personalizado';
        localStorage.setItem('speedtest_custom_server', url);
        
        this.initSpeedTest();
        this.hideSettings();
    }
    
    /**
     * Guardar duración de prueba
     */
    saveDuration(value) {
        localStorage.setItem('speedtest_duration', value);
    }
    
    /**
     * Establecer tema
     */
    setTheme(theme) {
        this.currentTheme = theme;
        document.documentElement.setAttribute('data-theme', theme);
        localStorage.setItem('speedtest_theme', theme);
        
        // Actualizar UI
        document.querySelectorAll('.theme-option').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.theme === theme);
        });
        
        // Actualizar gráfica
        const colors = {
            cyan: '#00d4ff',
            green: '#00ff88',
            purple: '#7c3aed',
            orange: '#ff6b6b'
        };
        this.chart.options.lineColor = colors[theme] || colors.cyan;
        this.chart.draw();
    }
    
    /**
     * Mostrar panel de historial
     */
    showHistory() {
        this.renderHistory();
        this.elements.historyPanel.classList.add('open');
    }
    
    /**
     * Ocultar panel de historial
     */
    hideHistory() {
        this.elements.historyPanel.classList.remove('open');
    }
    
    /**
     * Mostrar panel de configuración
     */
    showSettings() {
        this.elements.settingsPanel.classList.add('open');
    }
    
    /**
     * Ocultar panel de configuración
     */
    hideSettings() {
        this.elements.settingsPanel.classList.remove('open');
    }
    
    /**
     * Renderizar historial
     */
    renderHistory() {
        if (this.history.length === 0) {
            this.elements.historyList.innerHTML = '<div class="history-empty">No hay pruebas en el historial</div>';
            return;
        }
        
        const html = this.history.map((item, index) => `
            <div class="history-item">
                <div class="history-item-header">
                    <span class="history-item-date">${new Date(item.timestamp).toLocaleString('es')}</span>
                    <span class="history-item-quality ${this.getQualityClass(item)}">${this.getQualityLabel(item)}</span>
                </div>
                <div class="history-item-metrics">
                    <div class="history-metric download">
                        <div class="history-metric-value">${item.download.toFixed(1)}</div>
                        <div class="history-metric-label">↓ Mbps</div>
                    </div>
                    <div class="history-metric upload">
                        <div class="history-metric-value">${item.upload.toFixed(1)}</div>
                        <div class="history-metric-label">↑ Mbps</div>
                    </div>
                    <div class="history-metric ping">
                        <div class="history-metric-value">${Math.round(item.ping)}</div>
                        <div class="history-metric-label">Ping</div>
                    </div>
                    <div class="history-metric jitter">
                        <div class="history-metric-value">${Math.round(item.jitter)}</div>
                        <div class="history-metric-label">Jitter</div>
                    </div>
                </div>
            </div>
        `).join('');
        
        this.elements.historyList.innerHTML = html;
        this.elements.historyCount.textContent = `(${this.history.length})`;
    }
    
    /**
     * Obtener clase de calidad
     */
    getQualityClass(results) {
        const score = this.calculateScore(results);
        if (score >= 80) return 'excellent';
        if (score >= 60) return 'good';
        if (score >= 40) return 'regular';
        return 'bad';
    }
    
    /**
     * Obtener etiqueta de calidad
     */
    getQualityLabel(results) {
        const score = this.calculateScore(results);
        if (score >= 80) return 'Excelente';
        if (score >= 60) return 'Buena';
        if (score >= 40) return 'Regular';
        return 'Mala';
    }
    
    /**
     * Calcular score de calidad
     */
    calculateScore(results) {
        let score = 0;
        score += Math.min(results.download / 10, 40);
        score += Math.min(results.upload / 5, 30);
        score += Math.max(20 - results.ping / 5, 0);
        score += Math.max(10 - results.jitter / 2, 0);
        return score;
    }
    
    /**
     * Guardar en historial
     */
    saveToHistory(results) {
        this.history.unshift(results);
        
        if (this.history.length > 50) {
            this.history = this.history.slice(0, 50);
        }
        
        localStorage.setItem('speedtest_history', JSON.stringify(this.history));
        this.elements.historyCount.textContent = `(${this.history.length})`;
    }
    
    /**
     * Cargar historial
     */
    loadHistory() {
        try {
            const saved = localStorage.getItem('speedtest_history');
            if (saved) {
                this.history = JSON.parse(saved);
                this.elements.historyCount.textContent = `(${this.history.length})`;
                
                // Cargar datos en la gráfica
                const downloadSpeeds = this.history
                    .slice(0, 20)
                    .reverse()
                    .map(h => h.download);
                this.chart.setData(downloadSpeeds);
            }
        } catch (error) {
            console.error('Error al cargar historial:', error);
            this.history = [];
        }
    }
    
    /**
     * Cargar configuración
     */
    loadSettings() {
        // Tema
        const theme = localStorage.getItem('speedtest_theme') || 'cyan';
        this.setTheme(theme);
        
        // Duración
        const duration = localStorage.getItem('speedtest_duration') || '10000';
        this.elements.testDuration.value = duration;
        
        // Servidor personalizado
        const customServer = localStorage.getItem('speedtest_custom_server');
        if (customServer) {
            this.servers.custom = {
                name: 'Servidor Personalizado',
                url: customServer,
                location: customServer.replace(/^https?:\/\//, '')
            };
            this.elements.customServerUrl.value = customServer;
        }
    }
    
    /**
     * Exportar historial como JSON
     */
    exportHistory() {
        if (this.history.length === 0) {
            this.elements.statusText.textContent = 'No hay historial para exportar';
            return;
        }
        
        const json = JSON.stringify(this.history, null, 2);
        const blob = new Blob([json], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        
        const a = document.createElement('a');
        a.href = url;
        a.download = `speedtest_history_${new Date().toISOString().slice(0, 10)}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        this.elements.statusText.textContent = 'Historial exportado';
    }
    
    /**
     * Limpiar historial
     */
    clearHistory() {
        if (confirm('¿Estás seguro de que quieres limpiar todo el historial?')) {
            this.history = [];
            localStorage.removeItem('speedtest_history');
            this.renderHistory();
            this.chart.clear();
            this.elements.historyCount.textContent = '(0)';
            this.elements.statusText.textContent = 'Historial limpiado';
        }
    }
    
    /**
     * Mostrar resultados
     */
    showResults(results) {
        const html = `
            <div class="results-grid">
                <div class="result-item">
                    <div class="result-label">Descarga</div>
                    <div class="result-value download">${results.download.toFixed(2)} <span>Mbps</span></div>
                </div>
                <div class="result-item">
                    <div class="result-label">Subida</div>
                    <div class="result-value upload">${results.upload.toFixed(2)} <span>Mbps</span></div>
                </div>
                <div class="result-item">
                    <div class="result-label">Ping</div>
                    <div class="result-value ping">${Math.round(results.ping)} <span>ms</span></div>
                </div>
                <div class="result-item">
                    <div class="result-label">Jitter</div>
                    <div class="result-value jitter">${Math.round(results.jitter)} <span>ms</span></div>
                </div>
            </div>
            <div class="result-quality ${this.getQualityClass(results)}">
                Calidad de conexión: ${this.getQualityLabel(results)}
            </div>
            <div class="result-time">
                Fecha: ${new Date(results.timestamp).toLocaleString('es')}
            </div>
        `;
        
        this.elements.resultsBody.innerHTML = html;
        this.elements.resultsModal.classList.add('open');
        
        this.addModalStyles();
    }
    
    /**
     * Agregar estilos al modal
     */
    addModalStyles() {
        if (document.getElementById('modal-styles')) return;
        
        const styles = document.createElement('style');
        styles.id = 'modal-styles';
        styles.textContent = `
            .results-grid {
                display: grid;
                grid-template-columns: repeat(2, 1fr);
                gap: 15px;
            }
            .result-item {
                background: var(--bg-card);
                padding: 15px;
                border-radius: var(--border-radius-sm);
                text-align: center;
            }
            .result-label {
                font-size: 0.85rem;
                color: var(--text-muted);
                margin-bottom: 8px;
            }
            .result-value {
                font-size: 1.5rem;
                font-weight: 600;
                font-family: var(--font-mono);
            }
            .result-value span {
                font-size: 0.85rem;
                color: var(--text-muted);
                margin-left: 4px;
            }
            .result-value.download { color: var(--download-color); }
            .result-value.upload { color: var(--upload-color); }
            .result-value.ping { color: var(--ping-color); }
            .result-value.jitter { color: var(--jitter-color); }
            .result-quality {
                text-align: center;
                margin-top: 15px;
                padding: 10px;
                border-radius: var(--border-radius-sm);
                font-weight: 500;
            }
            .result-quality.excellent { background: rgba(0, 255, 136, 0.1); color: #00ff88; }
            .result-quality.good { background: rgba(0, 212, 255, 0.1); color: #00d4ff; }
            .result-quality.regular { background: rgba(255, 170, 0, 0.1); color: #ffaa00; }
            .result-quality.bad { background: rgba(255, 107, 107, 0.1); color: #ff6b6b; }
            .result-time {
                text-align: center;
                margin-top: 15px;
                font-size: 0.85rem;
                color: var(--text-muted);
            }
            .history-item-quality {
                font-size: 0.75rem;
                padding: 2px 8px;
                border-radius: 10px;
            }
            .history-item-quality.excellent { background: rgba(0, 255, 136, 0.2); color: #00ff88; }
            .history-item-quality.good { background: rgba(0, 212, 255, 0.2); color: #00d4ff; }
            .history-item-quality.regular { background: rgba(255, 170, 0, 0.2); color: #ffaa00; }
            .history-item-quality.bad { background: rgba(255, 107, 107, 0.2); color: #ff6b6b; }
        `;
        document.head.appendChild(styles);
    }
    
    /**
     * Ocultar modal
     */
    hideModal() {
        this.elements.resultsModal.classList.remove('open');
    }
    
    /**
     * Guardar resultado actual
     */
    saveResult() {
        if (!this.currentResults) return;
        
        this.saveToHistory(this.currentResults);
        this.elements.statusText.textContent = 'Resultado guardado en historial';
        this.hideModal();
    }
    
    /**
     * Copiar resultado al portapapeles
     */
    async copyResult() {
        if (!this.currentResults) return;
        
        const text = `SpeedTest Pro - Resultados
Descarga: ${this.currentResults.download.toFixed(2)} Mbps
Subida: ${this.currentResults.upload.toFixed(2)} Mbps
Ping: ${Math.round(this.currentResults.ping)} ms
Jitter: ${Math.round(this.currentResults.jitter)} ms
Calidad: ${this.getQualityLabel(this.currentResults)}
Fecha: ${new Date(this.currentResults.timestamp).toLocaleString('es')}`;
        
        try {
            await navigator.clipboard.writeText(text);
            this.elements.statusText.textContent = 'Copiado al portapapeles';
        } catch (error) {
            console.error('Error al copiar:', error);
        }
    }
    
    /**
     * Detectar IP
     */
    async detectIP() {
        try {
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 3000);
            const response = await fetch('https://api.ipify.org?format=json', {
                signal: controller.signal
            });
            clearTimeout(timeoutId);
            const data = await response.json();
            this.elements.ipInfo.textContent = `IP: ${data.ip}`;
        } catch (error) {
            this.elements.ipInfo.textContent = 'Red Local';
        }
    }
}

// Inicializar la aplicación cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', () => {
    window.app = new SpeedTestApp();
});