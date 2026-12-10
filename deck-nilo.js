// Geometria compartilhada entre a superfície desenhada e as colisões do píer.
const deckNilo = (() => {
    const arte = new Image();
    arte.src = 'assets/natureza/deck_nilo.png';
    const bounds = {x:852,y:720,w:236,h:84};
    const piso = (x,y)=>x>=852&&x<=1063&&y>=730&&y<=775;
    const margem = (x,y)=>x>=900&&x<=1087&&y>=716&&y<=795&&!piso(x,y);
    function desenhar(g) {
        if(arte.naturalWidth)g.drawImage(arte,bounds.x,bounds.y,bounds.w,bounds.h);
    }
    return {piso,margem,desenhar};
})();
