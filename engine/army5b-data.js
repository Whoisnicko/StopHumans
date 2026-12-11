/* ARMY.5B: provisional campaign scale, independent from legacy saves. */
window.ARMY5B_RULES=Object.freeze({
 regions:Object.freeze(['valley','forest','frozen','ashen','cathedral']),
 levels:Object.freeze(['easy','normal','hard']),
 // HP and attack factors are relative to wave-1 conventional human stats.
 curve:Object.freeze({
  easy:Object.freeze({hp:[1,3.5],damage:[1,1.65],count:[14,34]}),
  normal:Object.freeze({hp:[3.3,5.4],damage:[1.55,2.15],count:[32,43]}),
  hard:Object.freeze({hp:[5.1,7.5],damage:[2.05,2.7],count:[41,52]})
 }),
 storageKey:'stophumans.army5b.progress.v1'
});