# Stop Humans! — V7.84G Soul Gacha Lever Fix
Base V7.84F (0a351ac5efa167243419974faafd5c272b6d4888), 9/10 HUD inferior y Gacha; aprobación visual con defecto de palanca.
- La captura del usuario muestra un fragmento cobrizo a la derecha del brazo móvil. La inspección de los PNG originales confirma que frame.png y pivot.png incluyen parte del brazo estático antiguo. Se conservan las imágenes originales y se agregan dos SVG con sus PNG incrustados: frame-clean-v84g.svg (357×468) recorta únicamente el sector del brazo estático; pivot-clean-v84g.svg (74×77) recompone el sector superior derecho del anillo con su propio sector opuesto reflejado y limita la silueta al disco. La reparación es local y no sustituye el diseño.
- CSS cambia únicamente background-image de dos pseudoelementos fijos. Mantiene brazo móvil arm.png, giro, pivote geométrico, máscara frost, brillo F, fondo, layout, foco y lógica. Se activa tras decodificación de los dos SVG; fallback original si fallan. Ambas clases, incluido modo compacto con máquina infernal.
- No se modifica main (V7.84D). Validación: inspección de assets, verificación de integridad HTML reversible y lectura del commit. Composición real, posible costura del sector reflejado, recorte exacto, estados en partida y despliegue Cloudflare pendientes de prueba. No se afirma renderizado local de los PNG originales.
Preview: https://preview-infernal-engine.stophumans.pages.dev/?v=784g
Comparación F: https://preview-infernal-engine.stophumans.pages.dev/?v=784g&leverfix=off
GitHub: https://github.com/Whoisnicko/StopHumans/tree/preview-infernal-engine
Producción: https://stophumans.pages.dev/ (V7.84D).
