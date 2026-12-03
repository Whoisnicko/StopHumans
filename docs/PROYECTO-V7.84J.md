# Stop Humans! — V7.84J | Soul Counter Clarity & Gacha Outer Glow
Base V7.84I (3a48108411905a80bbddb46230001cf02fabe27c).
- El contador original se conserva y se cubre solamente su área numérica con una placa opaca azul-negra #0a111a. Texto cálido #fff4df, sombra negra de 1px, sin resplandor sobre el número. No se modifica el icono de alma, sello, posición, tamaño ni valor dinámico.
- Halo estático e independiente siguiendo un contorno aproximado del marco original en un SVG de 374×473; dos trazos suaves desenfocados. Celeste #6ee7ff para Warlord y violeta #b99bff para Summoner. Solo se activa con infernal-ready; capa decorativa sin eventos de puntero y oculta a lectores de pantalla. Se mantiene el recorte existente de la máquina, por lo que parte del halo exterior puede quedar recortada en los bordes. No se filtra toda la máquina.
- No se cambian los filtros de V7.84I, Bloodfrost, electricidad, palanca G, geometría, escalado superior, HUD inferior, lógica o audio. Producción permanece en V7.84D.
- QA: node --check, parseo CSS/XML, Chromium fixture DOM sintético de F con H/I equivalentes y máscara J inline para prueba offline, 1366×768, 1920×1080, 3440×1440. Verificados placa opaca, cambio de color por clase, dimensiones, filtros, foco, bloqueo, ausencia de errores JS y desactivación por clase. No se verificó el render artístico del juego real, el cascade completo ni despliegue Cloudflare. El contorno es aproximado y puede requerir ajuste visual.
- Preview: https://preview-infernal-engine.stophumans.pages.dev/?v=784j
- Comparar I: https://preview-infernal-engine.stophumans.pages.dev/?v=784j&gachaclarity=off
- GitHub: https://github.com/Whoisnicko/StopHumans/tree/preview-infernal-engine
- Producción: https://stophumans.pages.dev/ (V7.84D).
