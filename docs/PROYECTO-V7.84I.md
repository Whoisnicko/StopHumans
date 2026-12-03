# Stop Humans! — V7.84I | Soul Gacha Radiance & Top HUD
Base V7.84H (42ce50c), playtest 6/6 OK, Soul Gacha 9/10.
- Soul Gacha: otro +20% relativo de brillo, 1.5732→1.88784 (piezas fijas y celdas disponibles), 1.4904→1.78848 (celdas bloqueadas), 1.6836→2.02032 (hover del brazo disponible). Se conservan los estados especiales, contraste, máscara, reparación G, fondo y marco Summoner sin filtrar. El contador recibe resplandor 6px. No equivale a una medición de luminancia; posible saturación de altas luces.
- HUD superior: módulo completo derivado de hud-top-v82f.js; herramientas, reserva y oleada se escalan conjuntamente hasta +15% respecto a H, limitadas por ancho útil y presupuesto vertical. No se cambia el logo lateral, ni la escala del HUD inferior (+8%). El ajuste automático del campo puede redistribuir espacio vertical. No se cambian coordenadas lógicas, controles, arte ni audio.
- QA: 12 casos matemáticos del escalado (ancho de corona 900–3420px; altura 650–2160px; dos modos de acabado), límites de crecimiento/ancho/alto y multiplicadores de brillo; integridad reversible de HTML. No se ejecutó el juego completo ni una prueba de navegador; comprobar legibilidad, recortes, sobreexposición, punteros y despliegue Cloudflare.
- Preview: https://preview-infernal-engine.stophumans.pages.dev/?v=784i
- Comparación H: https://preview-infernal-engine.stophumans.pages.dev/?v=784i&gachaboost=off&topboost=off
- GitHub: https://github.com/Whoisnicko/StopHumans/tree/preview-infernal-engine
- Producción D: https://stophumans.pages.dev/ (intacta).
