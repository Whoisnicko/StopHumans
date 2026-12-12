# ARMY.VIS.0 — Specialist Visual Audit
Base main 8b6892ff884e23f9d73470aa949a5189f98bed3f; B6.1 animation reference ec5738e5e2db183ee797de3dd7a89b8049d27de6. B6.1 release gate is separate and not merged. Audit only. 30 specialists, 14 shared base sprites, 0 specialist-specific registered sprite selections; current draw labels, colored aura/cast bars and simple auxiliary objects already distinguish abilities. All 30 map to B6.1 known kinds, not individually verified in live combat. No changes to gameplay, art, animation or existing assets. Source crops are 96px exact; 44px display approximates gameplay (not runtime capture). Strategy counts {"master":15,"overlay":12,"retain":3}. P1 critical readability/strong ambiguity, P2 differentiation, P3 preserve recognizable art. Priorities and new design proposals are recommendations, not approved/generated assets. Overlay means authoring and validating a small layer across poses, not automatic attachment. Master means one new base sprite first, reuse B6.1 family clips with future asset-aware loader (currently keyed by kind, must eventually key by army1Id with base fallback). No need for 30 full custom cycles. Test actual recognition at game scale, avoid color-only distinctions. Keep special cast/flight/aux rendering. Begin forest regional group, then frozen, ashen, cathedral; pilot one high-value master plus overlay before scaling. No production push.

## forest

| ID | Difficulty | Current base | Family | Ability | Proposal | Strategy | Priority |
|---|---|---|---|---|---|---|---|
| falcon | easy | ranger — Capucha verde, ballesta y carcaj | ranged, 6 walk | Halcón atacable contra retaguardia; variante de asedio | Guante de cetrería elevado, halcón posado, capucha corta; Soltar halcón; mantener trayectoria y aviso actuales | overlay | P1 |
| root | easy | purifier — Capucha marrón, lanzallamas y depósito dorsal | fireRanged, 6 walk | Semilla destructible; raíces amenazan 2 HP del Nexus | Mochila de semillas, pala corta y raíces visibles; sustituir lanzallamas; Plantar semilla con una inclinación corta | master | P1 |
| blight | easy | purifier — Capucha marrón, lanzallamas y depósito dorsal | fireRanged, 6 walk | Esporas reducen movimiento y cadencia de guardianes | Máscara de corteza, bastón de hongos y bolsa de esporas; sin lanzallamas; Nube de esporas desde bastón | master | P2 |
| pathfinder | normal | pathfinder — Daga, cuero y pañuelo verde; figura ligera | scout, 6 walk | Marca a un guardián vulnerable y atrae ataques | Conservar Pathfinder; añadir brazalete de explorador y símbolo de marca; Señalar objetivo con daga y marca | retain | P3 |
| squad | normal | cab — Armadura gris, espada y escudo heráldico rojo | heavy, 12 walk | Líder protege a dos arqueros; formación coordinada | Escudo forestal alto, emblema de escuadra; arqueros conservan Ranger con brazalete; Escudo de cobertura y vínculo de formación existentes | overlay | P2 |
| captain | normal | pathfinder — Daga, cuero y pañuelo verde; figura ligera | scout, 6 walk | Grito aumenta movimiento y ataque humano cercano | Pañuelo de mando, insignia de hombro y cuerno corto; Grito de guerra y onda de mando | overlay | P2 |
| bramble | hard | cab — Armadura gris, espada y escudo heráldico rojo | heavy, 12 walk | Inmune a proyectiles guardianes ordinarios | Escudo de espinas ancho y armadura con corteza; sustituir heráldica roja; Impacto de proyectil rechazado | master | P2 |
| purifier | hard | purifier — Capucha marrón, lanzallamas y depósito dorsal | fireRanged, 6 walk | Flecha enredadora inmoviliza temporalmente | Ballesta de viñas y carcaj de espinas; distinguir del lanzallamas base; Disparo de flecha enredadora | master | P2 |

## frozen

| ID | Difficulty | Current base | Family | Ability | Proposal | Strategy | Priority |
|---|---|---|---|---|---|---|---|
| frost | easy | frostHerald — Túnica azul, bastón y orbe de hielo | healer, 6 walk | Escudos de hielo a hasta cuatro aliados; fuego los rompe | Báculo con cristal protector ancho, manto claro y escudos flotantes; Proyección de escudos | overlay | P2 |
| revenant | easy | frostSentinel — Armadura glacial, maza y escudo azul | heavy, 12 walk | Armadura finita absorbe daño físico; fuego expone forma rápida | Coraza de hielo fracturable con núcleo oscuro; dos estados visuales; Quiebre de coraza sin cambiar colisión | master | P2 |
| siege | easy | frostHerald — Túnica azul, bastón y orbe de hielo | healer, 6 walk | Cristal destructible de asedio, 2 HP del Nexus | Cristal de asedio grande a la espalda, bastón bajo y silueta pesada; Carga y lanzamiento del cristal | master | P1 |
| icearcher | normal | iceMarksman — Capucha azul, ballesta y carcaj | ranged, 6 walk | Prioriza guardianes móviles y aplica ralentización | Conservar ballesta helada; virotes largos y distintivo de tirador; Virote helado y rastro | retain | P3 |
| banner | normal | frostSentinel — Armadura glacial, maza y escudo azul | heavy, 12 walk | Aura reduce daño a humanos cercanos | Estandarte helado alto sobre el escudo; insignia legible; Bandera y aura de protección | overlay | P2 |
| conduit | normal | frostHerald — Túnica azul, bastón y orbe de hielo | healer, 6 walk | Maldición se propaga hasta cinco guardianes | Báculo bifurcado y anillos conductores azules; Cadena de pulsos glaciales | overlay | P2 |
| binder | hard | frostHerald — Túnica azul, bastón y orbe de hielo | healer, 6 walk | Encierra guardián en prisión de hielo destructible | Báculo con grilletes y cadenas de hielo, silueta estrecha; Cerrar prisión con cadenas | overlay | P1 |

## ashen

| ID | Difficulty | Current base | Family | Ability | Proposal | Strategy | Priority |
|---|---|---|---|---|---|---|---|
| phoenix | easy | cinderPriest — Túnica roja, bastón y llama | healer, 6 walk | Ritual de cinco segundos; fénix liberado inmune, 3 HP Nexus | Tocado de plumas, bastón con ala ígnea; fénix separado; Transformación a fénix; conservar aviso de ritual | master | P1 |
| ashbreaker | easy | ant — Capucha roja, fuego en la mano | arson, 6 walk | Explota al morir o cerca del Nexus; daño a ambos bandos | Arnés de brasas, carga cerámica visible y silueta encorvada; Carga incandescente y explosión | master | P1 |
| dragon | easy | emberMarksman — Capucha roja, ballesta y carcaj | fireRanged, 6 walk | Atrapa dragones mediante ancla destructible | Ballesta con arpón y carrete de cadena; Lanzamiento de ancla | master | P2 |
| priest | normal | cinderPriest — Túnica roja, bastón y llama | healer, 6 walk | Marca guardianes poderosos; prefiere dragones | Báculo con sello solar y estola ritual; Marca ardiente en objetivo | overlay | P3 |
| alchemist | normal | emberMarksman — Capucha roja, ballesta y carcaj | fireRanged, 6 walk | Corrosión en área aumenta daño recibido | Mochila de frascos, máscara y recipiente corrosivo; sin ballesta; Arrojar frasco con nube | master | P2 |
| drummer | normal | cinderPriest — Túnica roja, bastón y llama | healer, 6 walk | Tambor aumenta daño básico humano cercano | Tambor de guerra frontal y baquetas; sin bastón; Golpe de tambor sincronizado al pulso | master | P2 |
| artillery | hard | emberMarksman — Capucha roja, ballesta y carcaj | fireRanged, 6 walk | Proyectil de asedio destructible, 2 HP Nexus | Lanzador pesado de brasas con soporte de hombro; Preparar y liberar proyectil | master | P1 |
| vanguard | hard | ashenVanguard — Armadura oscura, espada y escudo ígneo | heavy, 12 walk | Rompe parte de escudo arcano y marca defensor | Conservar armadura ígnea; arma de ruptura y escudo mellado; Golpe de ruptura | overlay | P3 |

## cathedral

| ID | Difficulty | Current base | Family | Ability | Proposal | Strategy | Priority |
|---|---|---|---|---|---|---|---|
| saint | easy | divineHierophant — Vestiduras púrpura y doradas, mitra, báculo y orbe | healer, 12 walk | Resucita hasta tres humanos ordinarios o cura | Báculo con halo restaurador y estola marfil; Rayos hacia cadáveres o curación | overlay | P2 |
| bell | easy | divineHierophant — Vestiduras púrpura y doradas, mitra, báculo y orbe | healer, 12 walk | Tres campanadas; tercera causa 2 HP Nexus | Campana ceremonial grande, cadena y martillo; eliminar orbe; Tres golpes ligados al contador actual | master | P1 |
| inquisitor | easy | holyInquisitor — Capucha clara, ballesta y carcaj | ranged, 12 walk | Veredicto contra retaguardia; daño extra espectral | Conservar ballesta sagrada; sello de veredicto y capucha blanca; Descarga de veredicto | retain | P3 |
| exorcist | normal | holyInquisitor — Capucha clara, ballesta y carcaj | ranged, 12 walk | Prioriza Banshees y Necromancers; ejecución condicional | Libro abierto y símbolo sacro; reemplazar ballesta; Recitar y proyectar sello | master | P2 |
| relic | normal | sanctifiedTemplar — Armadura dorada, espada y escudo solar | heavy, 12 walk | Ritual de tres segundos cerca del Nexus; 2 HP | Relicario grande al pecho y cadenas ceremoniales; Alzar relicario; preservar ventana de interrupción | master | P1 |
| standard | normal | sanctifiedTemplar — Armadura dorada, espada y escudo solar | heavy, 12 walk | Aura de ataque y defensa a aliados; detener con raíz o muerte | Estandarte solar alto y espada corta; Aura y bandera | overlay | P2 |
| archbishop | hard | divineHierophant — Vestiduras púrpura y doradas, mitra, báculo y orbe | healer, 12 walk | Silencio de área desactiva habilidades especiales | Mitra alta, báculo con sello cerrado y manto violeta oscuro; Onda de silencio | overlay | P2 |


Final QA: candidate 45c1548b16d36a162b4c63b964288ec6f29e7452; CI 48924559532 failed at browser installation (Playwright 1.51.1 incompatible with Ubuntu 26.04), fixed only runner pin to 24.04. CI 48924671250 SUCCESS: source data coverage, browser 30 exact nonempty 96px crops and 14 distinct, difficulty/region filters, blind mode, exact Cloudflare HTML/data and six source atlas byte comparison, deployed browser test. Artifact 16594867915 contains four actual regional screenshots; forest screenshot inspected. Main 8b6892ff884e23f9d73470aa949a5189f98bed3f unchanged; eleven parallel branches compared, no overlapping changed paths reported. Drive MD and playbook uploaded and metadata verified. No gameplay changes, no art generated. Next ARMY.VIS.1A pilot: Root Saboteur master and Falconer accessory, validate real size and reuse before scaling. User approval required for next phase.