# Stop Humans! — V7.84D | Frost Amplification & UI Highlight
Fecha: 2026-12-02. Base estable V7.84C (8e0c0fcc46909fe970ed2cc9ef7419257d0b5572), aprobada 10/10.

- Módulo independiente CSS/JS. Mantiene el HUD +8%, proporciones, reglas, guardados, marcos, recursos gráficos y audio. No modifica código de combate.
- Solo Warlord y tono balanced: contribución de la textura a través del gradiente pasa de 54/64/75% a 67.5/80/93.75%, multiplicada por 1.25 en los tres puntos de control. No representa un aumento medido de luminancia ni cantidad de cristales. No se cambia el arte original ni las alternativas original/subtle.
- Títulos de secciones, cartas y ayuda contextual con núcleo claro y resplandor estático: celeste glacial para Warlord, violeta eléctrico para Summoner (id interno sorcerer). No se altera el fondo eléctrico de Summoner. Contadores de recursos conservan sus colores semánticos.
- Ilustraciones de cartas no usadas: brightness 1.12, contrast 1.08, saturate 1.06. Artefactos y reliquias ocupados: brightness 1.16, contrast 1.08, saturate 1.06. Habilidades disponibles de Warlord: brightness 1.15, contrast 1.08; runas disponibles de Summoner: brightness 1.16, contrast 1.08. Conserva estados deshabilitados, usados y de foco; no se cambia su disponibilidad. No hay nuevos canvas, animaciones ni capas que intercepten eventos.
- QA: node --check; parseo CSS; fixture DOM sintético en Chromium 1366×768, 1920×1080, 3440×1440 con verificación de estilos, cambio de clase, opacidades, geometría y comparación. No es una partida ni prueba del cascade completo de CSS del juego. Resultado visual, rendimiento y despliegue Cloudflare sin verificar.
- Preview: https://preview-infernal-engine.stophumans.pages.dev/?v=784d
- Comparación C: https://preview-infernal-engine.stophumans.pages.dev/?v=784d&uipolish=off
- Solo pulido de assets: https://preview-infernal-engine.stophumans.pages.dev/?v=784d&frostboost=off
- GitHub: https://github.com/Whoisnicko/StopHumans/tree/preview-infernal-engine
- Producción estable: https://stophumans.pages.dev/ (V7.84C, sin cambios).
