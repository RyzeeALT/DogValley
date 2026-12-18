// Original clock dial: game time only, never system wall time.
const relogioVale=(()=>{
    let last='',face=new Image();face.src='assets/clock287/dial.png';
    function hud(){
        const c=clima.calendario(),w=clima.dados(),box=document.getElementById('seasonHud');
        if(!box)return;
        const weather=w.intensidade>.2?(clima.nevando()?'snow':'rain'):(clima.noite()>.55?'moon':'sun');
        const title={sun:'Tempo limpo',moon:'Noite limpa',rain:'Chuva',snow:'Neve'}[weather],key=[clima.hora(),c.dia,c.estacao,weather].join('/');
        if(key===last)return;last=key;
        box.dataset.season=c.estacao;
        document.getElementById('valeDate').textContent='Dia '+c.diaEstacao+' / 28';
        document.getElementById('valeSeason').textContent=c.nome+' · Ano '+c.ano;
        document.getElementById('valeTime').textContent=clima.hora();
        const icon=document.getElementById('valeWeather');icon.src='assets/clock287/'+weather+'.png';icon.alt=title;icon.title=title;
        box.setAttribute('aria-label',c.nome+', dia '+c.diaEstacao+', ano '+c.ano+', '+clima.hora()+', '+title);
        const can=document.getElementById('valeDial'),ctx=can.getContext('2d');
        ctx.clearRect(0,0,64,64);ctx.imageSmoothingEnabled=false;
        if(face.naturalWidth)ctx.drawImage(face,0,0,64,64);
        else {ctx.fillStyle='#efd69c';ctx.beginPath();ctx.arc(32,32,29,0,2*Math.PI);ctx.fill();}
        // One revolution per 12 hours, minute hand runs one revolution per hour.
        function hand(a,len,color,width){ctx.strokeStyle=color;ctx.lineWidth=width;ctx.lineCap='square';ctx.beginPath();ctx.moveTo(32,32);ctx.lineTo(Math.round(32+Math.sin(a)*len),Math.round(32-Math.cos(a)*len));ctx.stroke();}
        hand((w.minutos/720)*Math.PI*2,15,'#754a34',4);
        hand((w.minutos%60)/60*Math.PI*2,22,'#345a52',2);
        ctx.fillStyle='#5c3e2d';ctx.fillRect(30,30,4,4);ctx.fillStyle='#ffdf8d';ctx.fillRect(31,31,2,2);
    }
    face.onload=()=>{last='';};
    return {hud};
})();
