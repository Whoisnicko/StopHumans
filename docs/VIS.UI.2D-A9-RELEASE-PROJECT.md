# VIS.UI.2D A9 — Release visual

Base main: 9f2f6a4f3d5036472aef1d1cc1d4bde7e35b7058. Integración selectiva desde laboratorios ya presentes en main, sin fusionar ramas antiguas.

- Summoner A5: altura de referencia 120 px (antes 84) en lienzo de 1100×500; aura dual, anclajes regionales y capa visual ampliada.
- Seis hechizos: overlays con atlas A5 originales; fuego con atlas R3 original, trayectoria abreviada como efecto visual posterior al daño inmediato. El master de 192 cuadros queda intacto para Tier III.
- Sin cambios en daño, hitboxes, coste de maná, cooldown, Embers, guardado, enemigos o Warlord. Efectos off/reduced respetados; soft limitado. Si no carga un atlas, se mantiene el FX anterior.
- Validación: compilación JS 3/3; canvas simulado en cinco mapas y seis eventos; 95 llamadas de dibujo; estado intacto; off/reduced y carga fallida comprobados. Falta prueba real de navegador, rendimiento y Cloudflare.

Siguiente: A9.2, Tier I/II de Infernal Fire, conservar R3 como Tier III, separado de producción.
