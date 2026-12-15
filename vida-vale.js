// Eventos locais, um achado remunerado por dia; estado de coleta no save da vila.
const vidaVale=(()=>{
 const events=[{region:'vila',x:650,y:790,title:'Envelope perdido',text:'O carteiro agradece a ajuda.',art:'itens/caderno',reward:9},{region:'residencial',x:700,y:745,title:'Novelo de Dona Nina',text:'O novelo voltou para a vizinhança.',art:'itens/fita',reward:10},{region:'campoSul',x:735,y:570,title:'Brinquedo esquecido',text:'Você encontrou um brinquedo da feira.',art:'toy',reward:12},{region:'bosque',x:730,y:650,title:'Sementes na trilha',text:'As sementes serão devolvidas à Rosa.',art:'itens/sementes',reward:11},{region:'pradaria',x:722,y:570,title:'Achado do lago',text:'Seu Nilo agradece a devolução.',art:'itens/boia',reward:12}];
 const images=Object.fromEntries(events.map(e=>{const i=new Image();i.src='assets/'+e.art+'.png';return [e.art,i];}));let active=null,key='';
 function reset(){active=null;key='';}
 function update(region,p,t,free){const {dia,minutos}=clima.dados();const k=dia+':'+region;if(k!==key){active=null;key=k;}const seed=(Math.imul(dia,2654435761)^(dia>>>3))>>>0; if(npcVila.eventDone(dia)||minutos<540+(seed%90)||minutos>=1200){active=null;return;}if(active)return;
 const e=events[(seed>>>8)%events.length];if(e.region!==region)return;for(let r=0;r<=144;r+=24){for(let j=0;j<(r?12:1);j++){const a=j*Math.PI/6,x=Math.round(e.x+r*Math.cos(a)),y=Math.round(e.y+r*Math.sin(a));if(free(x,y)){active={...e,x,y,day:dia};return;}}}}
 function action(region,p){return active?.region===region&&Math.hypot(p.x-active.x,p.y-active.y)<52?{type:'valeEvent',label:'Recolher · '+active.title,anchor:active}:null;}
 function collect(region,p){if(!action(region,p)||!npcVila.eventClaim(active.day))return null;const e=active;active=null;return e;}
 function image(e){return images[e.art];}
 function render(ctx,region,t){if(active?.region!==region)return;const im=image(active);if(!im.naturalWidth)return;ctx.save();ctx.imageSmoothingEnabled=false;ctx.drawImage(im,Math.round(active.x-16),Math.round(active.y-31),32,32);ctx.restore();}
 return {reset,update,action,collect,image,render};
})();
