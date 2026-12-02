# Stop Humans! — V7.84B | Crystalline Bloodfrost
Base V7.84A (8ff8e96), HUD original V7.82P. Diseño aprobado: crystalline_frostblood_triptych.png. Fecha: 2026-12-02.
- Cuatro texturas recortadas de la ilustración aprobada (Artifacts, Hand, Warlord, Soul Gacha). Sin cartas, textos ni marcos horneados; escala cover, anclaje inferior en HUD, sin estirar cristales. El fondo de Gacha usa una adaptación vertical de esa ilustración, no una captura completa.
- SVG con imagen WebP incrustada, capa de luminosidad extraída de la imagen real y pulso suave de 15–20 s. Revelado luminoso muy lento (360 s de ida, 720 s ida y vuelta); no simula crecimiento geométrico de cristales. WebP original como respaldo y modo reducido. Sin canvas ni elementos que intercepten clics.
- Máscara de 357×468 retira el bosque opaco exterior de la imagen original de máquina; preserva la estructura, cadenas, controles y dimensiones. Se activa solo si la máscara carga. No cambios en los marcos del HUD, clases restantes, combate o audio.
- QA: node --check y fixture Chromium sintético 1366×768, 1920×1080, 3440×1440. Máscara cargada, escala cover, hit test, movimiento reducido y restauración Summoner correctos, sin pageerrors. Animación verificada por capturas a 1920×1080. No es captura del juego real. Cloudflare, resultado de la máscara sobre la máquina real y rendimiento en partida pendientes de validar.
- Preview: https://preview-infernal-engine.stophumans.pages.dev/?v=784b
- Base sin efecto: https://preview-infernal-engine.stophumans.pages.dev/?v=784b&frostfx=off
- GitHub: https://github.com/Whoisnicko/StopHumans/tree/preview-infernal-engine
- Producción: https://stophumans.pages.dev/ (sin modificar)
