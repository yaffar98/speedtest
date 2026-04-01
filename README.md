# SpeedTest Pro - Medidor de Velocidad de Internet

Aplicación web completa para medir velocidad de internet, inspirada en Speedtest pero totalmente autocontenida y sin dependencias externas.

## 🚀 Ejecución

```bash
cd C:\Users\yaffa\.openclaw\workspace\speedtest
npm install
npm start
```

Abrir en el navegador: **http://localhost:3000**

## 📁 Estructura del Proyecto

```
speedtest/
├── package.json
├── server/
│   └── index.js          # Backend Express con endpoints de prueba
└── public/
    ├── index.html        # Interfaz principal
    ├── css/
    │   └── style.css     # Estilos del tema oscuro
    └── js/
        ├── gauge.js      # Velocímetro animado (Canvas)
        ├── chart.js      # Gráfica de historial (Sparkline)
        ├── speedtest.js  # Motor de mediciones
        └── app.js        # Controlador principal
```

## ⚙️ Cómo Funciona

### Backend (Node.js + Express)

| Endpoint | Método | Descripción |
|----------|--------|-------------|
| `/api/ping` | GET | Mide latencia con timestamp |
| `/api/download` | GET | Stream de datos para medir descarga |
| `/api/upload` | POST | Recibe datos para medir subida |
| `/api/server` | GET | Info del servidor |
| `/api/history` | GET/POST/DELETE | Historial de pruebas |

### Frontend (JavaScript Puro)

1. **Ping Test**: Múltiples requests al endpoint `/api/ping`, calcula promedio y variación (jitter)
2. **Download Test**: Stream de datos desde `/api/download`, mide bytes recibidos vs tiempo
3. **Upload Test**: Envío de datos a `/api/upload`, mide bytes enviados vs tiempo
4. **Visualización**: Gauge animado + métricas en tiempo real

## 📊 Métricas Calculadas

- **Download**: `(bytes_recibidos × 8) / (segundos × 1,000,000)` = Mbps
- **Upload**: `(bytes_enviados × 8) / (segundos × 1,000,000)` = Mbps  
- **Ping**: Promedio de latencias en ms
- **Jitter**: Desviación estándar de los pings en ms

## 🎯 Características

- ✅ Velocímetro animado estilo dashboard premium
- ✅ 4 métricas: Download, Upload, Ping, Jitter
- ✅ Indicador de calidad: Excelente/Buena/Regular/Mala
- ✅ Mini gráfica de historial (últimas 20 pruebas)
- ✅ Panel de historial con todos los resultados
- ✅ Exportación a JSON
- ✅ Selector de tema de colores (4 opciones)
- ✅ Configuración de servidor personalizado
- ✅ Selector de duración de prueba
- ✅ Animación de splash screen
- ✅ 100% responsive (desktop/tablet/móvil)
- ✅ Historial persistente en localStorage

## ⚠️ Limitaciones del Navegador

1. **Precisión**: El navegador no tiene acceso directo a la red, las mediciones incluyen overhead del JS engine
2. **Buffers**: TCP buffers pueden afectar las mediciones iniciales
3. **Concurrencia**: El navegador limita conexiones simultáneas
4. **WebRTC**: No se puede medir ping real a servidores arbitrarios (solo al backend)
5. **Simulación local**: Si no hay backend, usa simulación

## 🔧 Versión Producción

Para una versión más exacta tipo producción:

1. **Servidor dedicado**: Múltiples servidores distribuidos geográficamente
2. **WebSockets**: Usar WebSockets en lugar de HTTP para menor overhead
3. **WebRTC**: Implementar WebRTC DataChannel para medir latencia P2P
4. **Múltiples threads**: Usar Web Workers para no bloquear el UI
5. **Calibración**: Tests de calibración previos para ajustar buffers
6. **HTTP/2 o HTTP/3**: Usar protocolos más eficientes
7. **Chunk sizes variables**: Ajustar tamaño de chunks dinámicamente
8. **Server selection**: Algoritmo para seleccionar el servidor más cercano

## 🎨 Temas Disponibles

| Tema | Colores |
|------|---------|
| Ocean (default) | Cyan → Purple |
| Nature | Green → Cyan |
| Sunset | Purple → Red |
| Fire | Red → Orange |

## 📝 Notas Técnicas

- **Gauge**: Canvas 2D con animaciones requestAnimationFrame
- **Sparkline**: Canvas para gráfica de historial
- **Estado**: Variables en memoria + localStorage
- **Timeout**: 30 segundos máximo por prueba
- **Chunk size**: 64KB para upload, configurable

---

Desarrollado para Yaffar - TYPSA