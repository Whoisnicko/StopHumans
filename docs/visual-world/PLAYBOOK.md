# Stop Humans! Visual World — Playbook
Fecha 2026-12-10. Rama experimental: https://github.com/Whoisnicko/StopHumans/tree/dev/visual-world
Repositorio: https://github.com/Whoisnicko/StopHumans
Base: https://github.com/Whoisnicko/StopHumans/commit/c10adc1e0a94505c9e241883da96a6c08ddd9df8
Producción Cloudflare (URL registrada en workflow bal6b-production-release): https://stophumans.pages.dev/ — no verificada en vivo durante esta fase.
Preview Cloudflare Visual World: pendiente de configurar y verificar; no usar producción para probar cambios experimentales.
Drive del juego: https://drive.google.com/drive/folders/1TxAeu0S7SySTQlCC9HuMsQhhYv6gJW0f
## Flujo
1. Revisar main y rama, comparar divergencias; integrar main en rama de trabajo de manera no destructiva, resolver conflictos con Game/Visual Dev.
2. Implementar una fase de UI por vez; conservar IDs, eventos, progreso, reglas, modo test y assets aprobados. Sin push directo a main.
3. Verificar con navegador y capturas reales, pruebas automáticas y controles mouse/teclado. Probar save con perfil de preview aislado. No borrar progreso.
4. Publicar únicamente en preview Cloudflare, validar identidad del commit servido; entregar enlaces, checklist y pedir aprobación.
5. No fusionar a producción sin autorización explícita, revisión de diff y regresiones.
## Estado
WORLD.UI.0: rama creada en el commit base, comparada idéntica antes de documentación. Auditoría estática en WORLD.UI.0.md; no código de juego modificado. No se han ejecutado pruebas ni publicado preview. Siguiente: WORLD.UI.1.

## WORLD.UI.1
Preview objetivo: https://dev-visual-world.stophumans.pages.dev/ (pendiente de verificación). Workflow: https://github.com/Whoisnicko/StopHumans/actions/workflows/world-ui-preview.yml. Candidato corregido y ejecución https://github.com/Whoisnicko/StopHumans/actions/runs/48692830900. No usar main para probar. Si las pruebas o la identidad del preview fallan, no aprobar. Ver WORLD.UI.1.md.
