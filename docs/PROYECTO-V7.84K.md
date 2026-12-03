# Stop Humans! — V7.84K | White Breathing Glow
Base: V7.84J (affbf0b2cf214d58e0a31f5ddc77f3f3d002f0c3), playtest 6/6 OK, Soul Gacha 9/10.
- Halo existente gacha84j-halo con la misma máscara y geometría: blanco puro #ffffff en Warlord y Summoner; opacidad .35 → 1 → .35, ciclo 6 s, ease-in-out, infinito. No se agrega otro halo ni se filtra la máquina. La opacidad de base deja de ser !important para permitir la animación. Fallback estático blanco .68 con prefers-reduced-motion o la clase reduce-motion del juego. Comparación gachapulse=off conserva J (halo de color estático .9); gachaclarity=off desactiva también J.
- Contador opaco, fondos específicos de clase, filtros I, palanca G, escalas, interacciones, mecánicas, guardados y audio intactos. Se reemplazan únicamente las referencias de carga J por los archivos completos K y la versión HTML. Producción sigue en D.
- QA: node --check, parseo CSS con tinycss2, Chromium fixture sintético de F/H/I/J, máscara J inline; tres resoluciones 1366×768, 1920×1080, 3440×1440. Muestras de opacidad a 0/1.5/3/4.5/6/9 s: .35/.675/1/.675/.35/1; verificados color en ambas clases, movimiento reducido, comparación, dimensiones, contador, filtros de cartas/celdas, giro, foco y bloqueo. No es una partida real, ni validación del cascade completo o despliegue Cloudflare. El impacto perceptual y rendimiento real quedan por probar.
- Preview: https://preview-infernal-engine.stophumans.pages.dev/?v=784k
- Comparación J: https://preview-infernal-engine.stophumans.pages.dev/?v=784k&gachapulse=off
- GitHub: https://github.com/Whoisnicko/StopHumans/tree/preview-infernal-engine
- Producción: https://stophumans.pages.dev/ (V7.84D).
