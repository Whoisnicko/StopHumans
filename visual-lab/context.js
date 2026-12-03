/* VIS.1: isolated host for existing presentation scripts. No game core or saves. */
const $=id=>document.querySelector(id);
const WORLD_H=500,WALL_X=80;
let ctx=null;
const S={biomeId:'valley',phase:'fight',enemies:[],shake:0};
const motionPreference=matchMedia('(prefers-reduced-motion: reduce)');
const prefs={effects:'full',reduced:false};
const SPR={},SPRW={},SPRGRAY={},SPRLEVEL={},URL_={};
const GOTHIC_DATA={sprites:{},cards:{},relics:[]};
const MONSTER_TINT={zombi:'#b2bc88',espectro:'#b1dac8',dragon:'#dc9980',nigromante:'#bad5a1',banshee:'#c3a6c6',lobo:'#d4c0a0',esqueleto:'#e4d2ab'};
const HYBRID={names:['zombi','espectro','dragon','nigromante','banshee','lobo','esqueleto','soldado','ballestero','caballero','jinete','clerigo','incendiario','comandante','alma','comodin']};
function inkCanvas(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c;}
function worldW(){return 1100;}
