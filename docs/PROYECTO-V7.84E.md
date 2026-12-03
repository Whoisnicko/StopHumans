# Stop Humans! — V7.84E Foreground Contrast Pass
Base V7.84D, e91af3dc1a1bb638108a6d39e4499d5f07c0e5ca, aprobada para producción y promovida a main. V7.84C respaldada en archive-stable-v784c.
- Módulo independiente: ui-hud-foreground-v84e.css + engine/hud-foreground-v84e.js, cargados al final de la página. Sin cambiar assets, fondo Bloodfrost, electricidad, escala, geometría, audio, reglas o guardados.
- Cartas completas disponibles: brightness 1.14, contrast 1.08, sombra oscura. Ilustraciones conservan filtros D; el brillo de las capas se compone. Cartas later/disabled no usadas: 1.08/1.06, later opacidad .90 (antes .84); usadas intactas. Hover/focus/aim conserva énfasis y contorno; carta Draw disponible 1.12/1.06. Cartas y artefactos compartidos por ambos héroes.
- Artefactos/reliquias ocupados: brightness 1.30 (antes 1.16), contrast 1.12, saturate 1.06 y borde cálido discreto; vacíos intactos. Brillo de habilidades disponibles del Warlord 1.30 (antes 1.15), contraste 1.15. Deshabilitadas: opacidad 1 con filtro brightness .82/saturate .62, fondo oscuro opaco y borde apagado, para que no se vea escarcha detrás. No cambia disabled, cooldown, teclas, disponibilidad o hitbox. Runas Summoner quedan en D.
- QA: node --check, parseo tinycss2 de 13 bloques, Chromium en fixture DOM sintético 1366×768, 1920×1080 y 3440×1440. Filtros, estados, foco, clase, geometría, fondo y reversión verificados; no es prueba del juego completo ni del rendimiento en batalla. Cloudflare pendiente de confirmar.
- Preview: https://preview-infernal-engine.stophumans.pages.dev/?v=784e
- Comparación D: https://preview-infernal-engine.stophumans.pages.dev/?v=784e&foreground=off
- Producción D: https://stophumans.pages.dev/?v=784d
- GitHub: https://github.com/Whoisnicko/StopHumans/tree/preview-infernal-engine
