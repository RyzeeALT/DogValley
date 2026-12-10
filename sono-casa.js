// O relógio avança no escuro e só retoma a simulação ao terminar a aurora.
const sonoCasa = (() => {
    const DURACAO = 3050, AMANHECER = 2170;
    const stars=[[.19,.30,2],[.28,.46,3],[.35,.31,1],[.45,.25,3],[.55,.40,2],[.62,.27,2],[.72,.38,3],[.82,.24,1]];
    let state=null;
    const clamp=x=>Math.max(0,Math.min(1,x));
    const smooth=x=>{const v=clamp(x);return v*v*(3-2*v);};
    function iniciar(t) {
        if(state)return false;
        state={inicio:t,elapsed:0,acordou:false};
        document.body.classList.add('dv-sleep');
        return true;
    }
    function limpar() {state=null;document.body.classList.remove('dv-sleep');}
    function atualizar(t) {
        if(!state)return null;
        state.elapsed=t-state.inicio;
        if(!state.acordou&&state.elapsed>=AMANHECER){state.acordou=true;return 'amanheceu';}
        if(state.elapsed>=DURACAO){limpar();return 'fim';}
        return null;
    }
    function cama(g,sprite,t) {
        if(!state||state.elapsed>=2490||!sprite?.naturalWidth)return;
        const {naturalWidth:w,naturalHeight:h}=sprite;
        g.save();
        g.globalAlpha=smooth(state.elapsed/270);
        g.drawImage(sprite,w*.09,h*.07,w*.82,h*.64,341,338,52,55);
        g.fillStyle='#e8c590';g.fillRect(338,386,59,8);
        g.fillStyle='#f7e7ba';g.fillRect(337,386,62,4);
        g.fillStyle='#6c9e6a';g.fillRect(338,394,59,10);
        g.globalAlpha*= (.5+.3*Math.sin(t/280))*(1-smooth(state.elapsed/1400));
        g.fillStyle='#f7e5b5';g.font='18px DogValleyPixel, monospace';
        g.fillText('z',386,329-Math.round(Math.sin(t/320)*5));
        g.restore();
    }
    function desenhar(g,w,h) {
        if(!state)return;
        const t=state.elapsed;
        const shade=smooth((t-310)/600)*(1-smooth((t-2260)/760));
        const sky=smooth((t-800)/420)*(1-smooth((t-2130)/530));
        g.save();
        g.fillStyle='#121c33';g.globalAlpha=shade*.98;g.fillRect(0,0,w,h);
        g.globalAlpha=sky;
        const a=clamp((t-800)/1400);
        const size=Math.max(2,Math.round(w/450));
        const x=Math.round(w*(.26+.46*a)), y=Math.round(h*(.53-.24*Math.sin(a*Math.PI)));
        g.fillStyle='#f4e6b0';
        for(const [sx,sy,count] of stars) {
            g.fillRect(Math.round(sx*w),Math.round(sy*h),size*count,size);
            if(count===3)g.fillRect(Math.round(sx*w)+size,Math.round(sy*h)-size,size,3*size);
        }
        const unit=size*2;
        g.fillRect(x+unit,y,3*unit,unit);g.fillRect(x,y+unit,3*unit,4*unit);g.fillRect(x+unit,y+5*unit,5*unit,unit);
        g.fillRect(x+2*unit,y+4*unit,5*unit,unit);g.fillRect(x+unit,y+6*unit,3*unit,unit);
        g.globalAlpha=.36*smooth((t-2150)/255)*(1-smooth((t-2520)/490));
        g.fillStyle='#ffca85';g.fillRect(0,0,w,h);
        g.restore();
    }
    return {iniciar,limpar,atualizar,ativo:()=>state!==null,deitado:()=>!!state&&state.elapsed<2490,cama,desenhar};
})();
