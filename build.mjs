import fs from "node:fs";
const home = process.env.HOME;
let tokens = fs.readFileSync("src/tokens.css","utf8").replace(/@import[^\n]*\n/g,"");
tokens = tokens.replace(/--font-display:[^;]*;\s*--font-body:[^;]*;/, '--font-display: "Baloo Bhaijaan 2", "Chillax", ui-rounded, ui-sans-serif, system-ui, sans-serif; --font-body: var(--font-display);');
const base = fs.readFileSync("src/base.css","utf8").replace(/@import[^\n]*\n/g,"");
const stamp = `/* Hallmark · shape: app screen · genre: playful · theme: Hum (deal 1/3, seed 200-a3f8·2e6fba7d·2026-12-06·r0)
 * nav: top bar · signature: the key row with one key pressed in · states: empty, writing, forbidden letter, ready, done
 * axes: light/rounded-sans/chromatic-yellow · posture: full-palette · contrast: pass · v2.0.0 */
/* Hallmark · pre-emit critique: P4 H4 E4 S4 R4 V4 · weakest: S, the tile and the key row carry the page, the writing card stays plain paper on purpose */`;
let html = fs.readFileSync("src/template.html","utf8");
const rep = (k,v)=>{ html = html.replace(k, ()=>v); };
rep("/*STAMP*/", stamp); rep("/*TOKENS*/", tokens); rep("/*BASE*/", base);
rep("/*KERNEL*/", fs.readFileSync("src/kernel.js","utf8"));
rep("/*FIGURE*/", fs.readFileSync("src/keys.js","utf8")); rep("/*GAME*/", fs.readFileSync("src/game.js","utf8"));
fs.writeFileSync("index.html", html);
console.log("index.html", html.length);
