# Stop Humans! — V7.84A | Glacial Reset
Fecha: 2026-12-02. Base visual real: V7.82P, commit c9309e9200e790a0cc38f9daca7a6445b83acea2. Último commit previo a la introducción de Bloodfrost en V7.83A.

- Rollback del árbol completo a V7.82P; conservar únicamente audio-data.js y audio-runtime.js de C.9 (sin ambientación regional) y los cambios de HTML requeridos para retirar sus controles. El historial C.9 se conserva en Git. Sin cambiar main.
- Nuevo módulo independiente: detecta Warlord con hudHeroClass; reemplaza las tres variables de fondo arcano originales por SVG de escarcha izquierda, derecha y Gacha. No modifica marcos, arte de máquina, geometría, máscaras, cartas, HUD superior, estado de juego ni lógica de combate.
- Crecimiento del frente por máscara radial, duración de expansión 280–520 s (10% de la velocidad normalizada de C.9, cuyos ciclos de crecimiento duraban 28–52 s). Fases iniciales escalonadas para que ya haya escarcha visible; permanencia 24 s, desvanecimiento 26 s. Los pulsos blancos y celestes de 8–17 s son independientes de ese crecimiento. Vetas y halos carmesí. No bloques de hielo ornamentales.
- SVG estáticos para movimiento reducido; fallback al gradiente de fondo y arte original si una imagen no carga. Sin canvas extra ni objetos interactivos. Cada fondo usa su posición y escala originales V82J.
- QA aislado Chromium 1920×1080: fondo animado comprobado mediante diferencia de capturas, hit-test de botón y restauración de clase Summoner correctos, sin pageerrors. Node syntax check correcto. La prueba de tres resoluciones inicial excedió el timeout; no se afirma validación multi-resolución final ni FPS en partida. Las capturas fixture son de fondos en layout sintético, no del juego completo. Cloudflare y audio en ejecución sin verificar.

Preview: https://preview-infernal-engine.stophumans.pages.dev/?v=784a
Base sin escarcha: https://preview-infernal-engine.stophumans.pages.dev/?v=784a&frostfx=off
GitHub: https://github.com/Whoisnicko/StopHumans/tree/preview-infernal-engine
Producción: https://stophumans.pages.dev/ (sin modificar)
