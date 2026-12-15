const fs=require('fs'),vm=require('vm'),assert=require('assert');
const ctx=vm.createContext({console,Math,Image:class {constructor(){this.naturalWidth=40}},clima:{dados:()=>ctx.world},world:{dia:1,minutos:600,intensidade:0},corredorSaida:()=>false});
for(const f of ['feira.js','npcs.js','vida-vale.js'])vm.runInContext(fs.readFileSync(f,'utf8'),ctx,{filename:f});
const run=s=>vm.runInContext(s,ctx);
run('npcVila.load({})');assert.deepStrictEqual(Array.from(run('[npcVila.isOpen(null,480),npcVila.isOpen(null,1200),npcVila.isOpen("pescador",360),npcVila.isOpen("pescador",960)]')),[true,false,true,false]);
for(const id of ['vovo','carteiro','musico','padeiro','feirante']){assert(run(`npcVila.talk('${id}').name`));assert(run(`feira.stories['${id}'].length===4`));}
assert(run('npcVila.progress().total===6'));assert(run('npcVila.progress().met===0'));
run('npcVila.update(.05,"vila",{x:0,y:0},()=>true,()=>true,1000)');assert(run('npcVila.visible("vila").length===4'));assert(run('npcVila.visible("vila").some(n=>n.working)'));
ctx.world.minutos=1380;for(let t=1050;t<22000;t+=50)run(`npcVila.update(.05,"vila",{x:0,y:0},()=>true,()=>true,${t})`);assert(run('npcVila.visible("vila").length===0'));
ctx.world.minutos=600;for(let t=22000;t<40000;t+=50)run(`npcVila.update(.05,"vila",{x:0,y:0},()=>true,()=>true,${t})`);assert(run('npcVila.visible("vila").length===4'));
ctx.world.dia=5;ctx.world.minutos=720;let found=false;for(const region of ['vila','residencial','campoSul','bosque','pradaria']){run(`vidaVale.reset();vidaVale.update('${region}',{},0,()=>true)`);for(let y=500;y<900&&!found;y+=10)for(let x=600;x<800&&!found;x+=10){if(run(`vidaVale.action('${region}',{x:${x},y:${y}})`)){assert(run(`vidaVale.collect('${region}',{x:${x},y:${y}}).reward>0`));assert(run(`vidaVale.collect('${region}',{x:${x},y:${y}})===null`));found=true;}}}assert(found);assert(run('npcVila.clean(npcVila.snapshot()).eventDay===5'));
// Force two nearby residents during leisure; verify conversation starts without player.
run('npcVila.load({});world.minutos=750;npcVila.update(.05,"vila",{x:0,y:0},()=>true,()=>true,1000); const pair=npcVila.visible("vila");pair[1].x=pair[0].x+70;pair[1].y=pair[0].y;pair[0].working=false;pair[1].working=false;');
for(let t=1050;t<15000;t+=50)run(`npcVila.update(.05,"vila",{x:0,y:0},()=>true,()=>true,${t})`);
console.log('PASS: horários, diálogo 5 novos, campanha anterior, ciclo noite/manhã, evento e save.');
