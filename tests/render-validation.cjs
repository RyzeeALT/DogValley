const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert/strict');
const {createCanvas,Image:NativeImage,GlobalFonts}=require('@napi-rs/canvas');
const root=path.resolve(process.argv[2]),out=path.resolve(process.argv[3]),tag=process.argv[4];fs.mkdirSync(out,{recursive:true});
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const nativeSrc=Object.getOwnPropertyDescriptor(NativeImage.prototype,'src');
let pending=[],missing=[];
function GameImage(){let im=new NativeImage(),src='';let events={};im.addEventListener=(type,fn)=>{if(im.complete&&type==='load')fn();else (events[type]??=[]).push(fn);};Object.defineProperty(im,'src',{get:()=>src,set:v=>{src=String(v);let file=path.resolve(root,src.split('?')[0]);let bytes=src.startsWith('data:')?Buffer.from(src.split(',')[1],'base64'):fs.existsSync(file)?fs.readFileSync(file):null;if(!bytes){missing.push(src);return;}let actualLoad=im.onload;pending.push(new Promise(resolve=>{im.onload=()=>{actualLoad?.();for(let f of events.load||[])f();resolve();};im.onerror=()=>{for(let f of events.error||[])f();resolve();};nativeSrc.set.call(im,bytes);}));}});return im;}
let ids=new Map();
function element(name='div',id=''){let el=name==='canvas'?createCanvas(id==='game'?1448:id==='valeDial'?64:156,id==='game'?1086:id==='valeDial'?64:117):{};
 let attrs=new Map(),classes=new Set();
 Object.assign(el,{id,tagName:name.toUpperCase(),hidden:['shop','fishingHud','uiOverlay','miniMap','photoTools','debugTools'].includes(id),style:{},dataset:{},textContent:'',innerHTML:'',children:[],isConnected:true,offsetWidth:30,offsetHeight:25,disabled:false,
 classList:{add:(...n)=>n.forEach(x=>classes.add(x)),remove:(...n)=>n.forEach(x=>classes.delete(x)),toggle:(n,b)=>{if(b===undefined)b=!classes.has(n);if(b)classes.add(n);else classes.delete(n);return b;},contains:n=>classes.has(n)},
 append(...c){this.children.push(...c)},appendChild(c){this.children.push(c);return c},replaceChildren(...c){this.children=c},remove(){},focus(){},click(){this.onclick?.()},animate(){},setAttribute(k,v){attrs.set(k,String(v));},getAttribute(k){return attrs.get(k)||null},querySelector(s){return get(id+':'+s)},querySelectorAll(){return []},getClientRects(){return [1]},getBoundingClientRect(){return {width:1280,height:800,left:0,top:0}},addEventListener(){},closest(){return null},setPointerCapture(){}});return el;}
for (const m of html.matchAll(/<([a-z][\w-]*)[^>]*\bid="([^"]+)"/g))ids.set(m[2],element(m[1],m[2]));
function get(id){if(!ids.has(id))ids.set(id,element('div',id));return ids.get(id)}
const body=element('body');const doc={body,hidden:false,getElementById:get,createElement:n=>element(n),querySelector:s=>s==='canvas'?get('game'):get(s),querySelectorAll:()=>[],addEventListener(){}};
const storage=new Map(),evs={};let ctx=vm.createContext({console,Date,Math,Image:GameImage,document:doc,location:{protocol:'http:',href:'http://localhost/index.html'},performance:{now:()=>0},localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)},Audio:class{constructor(){this.paused=true;this.volume=0;}play(){this.paused=false;return Promise.resolve()}pause(){this.paused=true;}addEventListener(){}},Blob,URL,matchMedia:()=>({matches:true}),setTimeout:()=>0,clearTimeout(){},requestAnimationFrame(){},addEventListener:(name,fn)=>{evs[name]=fn},devicePixelRatio:1});ctx.window=ctx;let run=s=>vm.runInContext(s,ctx);
function key(k,code=k){evs.keydown({key:k,code,repeat:false,preventDefault(){}});}
async function settle(){while(pending.length){let arr=pending.splice(0);await Promise.race([Promise.all(arr),new Promise(r=>setTimeout(r,600))]);}}
function capture(name){fs.writeFileSync(path.join(out,tag+'_'+name+'.png'),get('game').toBuffer('image/png'));}
async function main(){
 for(const m of html.matchAll(/<script src="([^"?]+)[^"]*"><\/script>/g)){try{vm.runInContext(fs.readFileSync(path.join(root,m[1]),'utf8'),ctx,{filename:m[1]});}catch(e){console.error('In',m[1]);throw e;}}
 await settle();get('newGame').click();get('slot0').click();await settle();
 console.log(tag,'active',run('interfaceDV.active()'), 'missing art',missing.length);
 let rt=0;for(let id of ['vila','campoSul','residencial','bosque','pradaria','cachoeira','casa']){
   run(`carregarSlot({region:'${id}',balance:150,world:{dia:1,minutos:600}});camera.acompanhar(p,W,H,0,true)`);await settle();
   run(`frame(${rt+=1000});frame(${rt+=34})`);await settle();run(`frame(${rt+=34})`);capture(id);
 }
 run("carregarSlot({region:'pradaria',balance:150,world:{dia:1,minutos:600},position:{x:965,y:752,dir:3}});camera.acompanhar(p,W,H,0,true);gameplay.starter()");await settle();run(`frame(${rt+=1000});frame(${rt+=34})`);await settle();capture('pier');
 interfacePause: {key('Escape');let markup=get('uiPanel').innerHTML;fs.writeFileSync(path.join(out,tag+'_pause.html'),markup);if(tag==='depois'){assert(!/pauseWardrobe|pauseBag|pauseJournal/.test(markup));assert(/pauseDogs|pauseMap|pauseSettings/.test(markup));}key('Escape');}
 if(tag==='antes'){run('interact()');fs.writeFileSync(path.join(out,tag+'_fishing.html'),get('uiPanel').innerHTML);return;}
 // Test world start from actual menu. Start should close overlay, spend exactly one bait.
 run('interact()');assert(get('uiPanel').innerHTML.includes('castFish'));get('castFish').click();assert(run('pescaAnimada.active()'));assert.equal(run("gameplay.count('bait')"),2);assert.equal(run('pescaAnimada.state().phase'),'cast');assert(!run('interfaceDV.blocked()'));assert(run('regioes.pradaria.agua(pescaAnimada.state().target.x,pescaAnimada.state().target.y)'));
 for(let i=0;i<22;i++){run(`frame(${rt+=1000/60})`);}capture('cast_60');
 for(let i=0;i<70;i++){run(`frame(${rt+=1000/60})`);}capture('wait_60');assert.equal(run('pescaAnimada.state().phase'),'wait');
 let frames=0;while(run("pescaAnimada.state()?.phase==='wait'")&&frames++<400)run(`frame(${rt+=1000/60})`);assert.equal(run('pescaAnimada.state().phase'),'bite');assert(!get('fishWorldBar').hidden);capture('bite_60');
 // Wait for the actual marker to enter the target and trigger via keyboard.
 while(run("pescaAnimada.state()?.phase==='bite'&&Math.abs(gameplay.needle(pescaAnimada.state().c,clock)-pescaAnimada.state().c.center)>2")&&frames++<700)run(`frame(${rt+=1000/60})`);
 key('e','KeyE');assert.equal(run('pescaAnimada.state().phase'),'reel');assert.equal(run('gameplay.snapshot().counts.fish'),1);
 for(let i=0;i<20;i++)run(`frame(${rt+=1000/60})`);capture('reel_60');for(let i=0;i<45;i++)run(`frame(${rt+=1000/60})`);capture('result_60');assert.equal(run('pescaAnimada.state().phase'),'result');for(let i=0;i<100;i++)run(`frame(${rt+=1000/60})`);assert(!run('pescaAnimada.active()'));
 // 30 FPS uses the same clock & state transitions, with frames capped by low quality.
 run("aplicarOpcoes({...interfaceDV.settings,quality:'low'});gameplay.add('bait');");run('interact()');get('castFish').click();assert(run('pescaAnimada.active()'));
 let before=run('clock');for(let i=0;i<60;i++)run(`frame(${rt+=1000/60})`);assert(Math.abs(run('clock')-before-1000)<60);capture('wait_30');
 frames=0;while(run("pescaAnimada.state()?.phase==='wait'")&&frames++<500)run(`frame(${rt+=1000/60})`);assert.equal(run('pescaAnimada.state().phase'),'bite');capture('bite_30');key('Escape');assert(!run('pescaAnimada.active()'));assert.equal(run('gameplay.snapshot().counts.fish'),1);
 // Custom outfit and calendar verification.
 run("aplicarOpcoes({...interfaceDV.settings,quality:'balanced'});appearance=figurino.limpar({roupa:'musgo',cabelo:'cobre',calcado:'botas'});clima.carregar({dia:29,minutos:1260,chuva:true,intensidade:.7});gameplay.add('bait');");run('interact()');get('castFish').click();assert(run('pescaAnimada.active()'));for(let i=0;i<70;i++)run(`frame(${rt+=1000/60})`);capture('custom_outfit');key('Escape');
 assert.equal(get('valeDate').textContent,'Dia 1 / 28');assert.equal(get('valeSeason').textContent,'Verão · Ano 1');assert(get('valeWeather').src.includes('rain'));fs.writeFileSync(path.join(out,'depois_clock_dial.png'),get('valeDial').toBuffer('image/png'));console.log('PASS actual canvas + UI markup: 7 regions, pause, cast/wait/bite/reel/result, catch, 30/60, cancel, wardrobe, weather');
}
main().catch(e=>{console.error(e);process.exitCode=1;});
