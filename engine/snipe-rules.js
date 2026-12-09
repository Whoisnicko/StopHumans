/* GAME.3C: data only. All values experimental. */
const SNIPE_RULES=Object.freeze({
 name:'Snipe',enemyKinds:Object.freeze(['bal']),targetTypes:Object.freeze(['A','M','B','N']),
 damage:10,cooldown:8,windup:1.2,projectileSpeed:520,maxPerTarget:2,retaliationWindow:3,
 description:'Snipe targets the backline across the battlefield: 10 damage, 1.2s warning, 8s recharge. Guardians in ordinary attack range prioritize the shooter. Cover, shields and defenses still apply.'
});
