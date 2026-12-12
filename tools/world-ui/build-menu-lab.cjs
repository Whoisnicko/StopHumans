/* Generate an independent visual-only page from real game front views and styles. */
'use strict';
const fs=require('node:fs');
const src=fs.readFileSync('index.html','utf8');
const begin=src.indexOf('<section id="front"');
const end=src.indexOf('</section>\n\n<dialog id="spellLoadoutDialog"',begin);
if(begin<0||end<0)throw new Error('Front extraction boundary changed: update generator deliberately.');
const menus=src.slice(begin,end+10);
if(!menus.includes('id="heroChambersView"')||!menus.endsWith('</section>'))throw new Error('Incomplete menu markup');
const styles=(src.match(/<style\b[^>]*>[\s\S]*?<\/style>|<link\b[^>]*>/gi)||[]).filter(t=>!t.includes('data-world-live')&&(/^<style\b/i.test(t)||/rel=["']stylesheet["']/i.test(t))).join('\n');
const page='<!doctype html>\n<html lang="en" class="hudq"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>Stop Humans! — Menu Lab</title>\n'+styles+'\n<link rel="stylesheet" href="tools/world-ui/menu-lab.css?v=world3a-2"></head><body><button type="button" id="testModeToggle" aria-pressed="false">DEMO MODE · OFF</button><div id="testModeBanner" hidden>VISUAL DEMO ONLY</div>\n'+menus+'\n<details id="labToolbar"><summary>MENU LAB · <span id="labStatus">Main Menu</span></summary><div class="lab-controls"><label for="labScreen">Screen</label><select id="labScreen"></select><button type="button" id="labBack">Back</button><button type="button" id="labHome">Home</button></div><p>Visual-only snapshot · Demo data · Nothing saved</p></details><div id="labMessage" role="status"></div><script src="engine/world-approved.js"></script><script src="engine/world-ui-2a.js"></script><script src="engine/front-rebuild.js"></script><script src="tools/world-ui/menu-lab.js?v=world3a-2"></script><link rel="stylesheet" href="ui-world2b-ice-regent.css?v=world2b-r2"><script src="tools/world-ui/ice-regent-lab.js?v=world2b-r1b"></script><link rel="stylesheet" href="ui-world2c-summoner.css?v=world2c-r2"><script src="tools/world-ui/summoner-chamber-lab.js?v=world3a-2"></script><link rel="stylesheet" href="tools/world-ui/codex-lab.css?v=codex2c"><script src="engine/baked-art.js"></script><script src="tools/world-ui/codex-lab-data.js?v=codex1"></script><script src="tools/world-ui/codex-production-fx.js?v=codex2"></script><script src="tools/world-ui/codex-art.js?v=codex2"></script><script src="tools/world-ui/codex-lab.js?v=codex2c"></script></body></html>\n';
fs.writeFileSync('menu-lab.html',page);
console.log('Generated menu-lab.html from actual game markup and styles.');
