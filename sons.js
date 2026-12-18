// Trilhas locais OGG e efeitos sintetizados com Web Audio.
// O navegador só libera áudio após uma interação real do jogador.
const sons = (() => {
    let ac = null, master = null, agua = null, chuva = null, ligado = true;
    let musicaGain = null, efeitosGain = null, pausado = true;
    let volumes = {volume:70,music:65,effects:80};
    const musicFiles = ['title','vila','campoSul','residencial','bosque','pradaria','cachoeira','casa'];
    const tracks = new Map();
    let requested='title', currentMusic=null, unlocked=false, trackError=false, fadeId=0;
    const musicVolume=()=>ligado&&!document.hidden ? .62*volumes.volume/100*volumes.music/100*(pausado&&requested!=='title'?.65:1):0;
    function getTrack(id){
        if(!tracks.has(id)){
            const a=new Audio(`assets/imersao/music_${id}.ogg`);a.loop=true;a.preload='none';a.volume=0;
            a.addEventListener('error',()=>{if(currentMusic===a){trackError=true;aplicar();}});tracks.set(id,a);
        }
        return tracks.get(id);
    }
    function switchMusic(id){
        if(!musicFiles.includes(id))id='vila';requested=id;
        if(!unlocked)return;
        const next=getTrack(id);
        if(currentMusic===next&&!next.paused)return;
        currentMusic=next;trackError=false;
        if(ac)musicaGain?.gain.setTargetAtTime(0,ac.currentTime,.06);
        const token=++fadeId;
        if(document.hidden||!ligado){for(const a of tracks.values())a.pause();return;}
        next.play().catch(()=>{if(token===fadeId){trackError=true;aplicar();}});
        const start=performance.now(), initial=new Map([...tracks.values()].map(a=>[a,a.volume]));
        function fade(now){
            if(token!==fadeId)return;
            const f=Math.min(1,(now-start)/600);
            for(const a of tracks.values()){
                const goal=a===next?musicVolume():0;
                a.volume=Math.max(0,Math.min(1,(initial.get(a)||0)*(1-f)+goal*f));
                if(f===1&&a!==next)a.pause();
            }
            if(f<1)requestAnimationFrame(fade);
        }
        requestAnimationFrame(fade);
    }
    function screen(id){switchMusic(id);}
    document.addEventListener('visibilitychange',()=>{
        if(document.hidden){fadeId++;for(const a of tracks.values())a.pause();}
        else if(unlocked)switchMusic(requested);
    });
    function aplicar() {
        if(currentMusic)currentMusic.volume=musicVolume();
        if(!ligado){fadeId++;for(const a of tracks.values())a.pause();}

        if (!ac || !master) return;
        master.gain.setTargetAtTime(ligado ? .65 * volumes.volume/100 : 0,ac.currentTime,.06);
        musicaGain?.gain.setTargetAtTime(pausado||!trackError?0:volumes.music/100,ac.currentTime,.06);
        efeitosGain?.gain.setTargetAtTime(volumes.effects/100,ac.currentTime,.06);
    }
    function configurar(v) { volumes={...volumes,...v}; aplicar(); }
    function pausar(v) { pausado=v; aplicar(); if(ac&&volumeExterior)volumeExterior.gain.setTargetAtTime(v?0:1,ac.currentTime,.08); }
    let ultimoPasso = 0, proximoPassaro = 0;
    let exterior = null, volumeExterior = null, proximaNota = 0, nota = 0, tema = "dia", tonalidade=0, alvoTonal=0;
    function ruido(segundos) {
        const b = ac.createBuffer(1, Math.floor(ac.sampleRate * segundos), ac.sampleRate);
        const a = b.getChannelData(0);
        for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1;
        return b;
    }
    function camada(freq, tipo) {
        const fonte = ac.createBufferSource(); fonte.buffer = ruido(3); fonte.loop = true;
        const filtro = ac.createBiquadFilter(); filtro.type = tipo; filtro.frequency.value = freq;
        const volume = ac.createGain(); volume.gain.value = 0;
        fonte.connect(filtro); filtro.connect(volume); volume.connect(exterior || master); fonte.start();
        return volume;
    }
    function iniciar() {
        unlocked=true; if(ligado)switchMusic(requested);
        try {
            if (!ac) {
                const Audio = window.AudioContext || window.webkitAudioContext;
                if (!Audio) return;
                ac = new Audio(); master = ac.createGain(); master.gain.value = 0; master.connect(ac.destination);
                musicaGain=ac.createGain();musicaGain.connect(master);
                efeitosGain=ac.createGain();efeitosGain.connect(master);
                exterior = ac.createBiquadFilter(); exterior.type='lowpass'; exterior.frequency.value=5000;
                volumeExterior=ac.createGain(); volumeExterior.gain.value=1;
                exterior.connect(volumeExterior);volumeExterior.connect(efeitosGain);
                agua = camada(650, 'lowpass'); chuva = camada(1750, 'lowpass'); aplicar();
            }
            if (ac.state === 'suspended') ac.resume().catch(() => {});
        } catch {} // Ausência de áudio não impede o jogo.
    }
    function alternar() {
        ligado = !ligado;
        if (ligado) iniciar();
        aplicar();
        return ligado;
    }
    function passo(superficie, corrida) {
        const dur=superficie==='neve'?.22:superficie==='grama'?.16:.13;
        const fonte = ac.createBufferSource(); fonte.buffer = ruido(dur);
        const filtro = ac.createBiquadFilter(); filtro.type = ['madeira','neve'].includes(superficie)?'bandpass':'lowpass'; filtro.frequency.value = {madeira:1250,terra:780,grama:550,agua:2100,neve:2050}[superficie] || 420; filtro.Q.value=superficie==='neve'?.8:superficie==='madeira'?1.8:.6;
        const v = ac.createGain(), t = ac.currentTime;
        v.gain.setValueAtTime(corrida ? .15 : .085, t); if(superficie==='neve'){v.gain.exponentialRampToValueAtTime(.018,t+.045);v.gain.linearRampToValueAtTime(.07,t+.075);}v.gain.exponentialRampToValueAtTime(.001, t + dur-.02);
        fonte.connect(filtro); filtro.connect(v); v.connect(efeitosGain); fonte.start(); fonte.stop(t + dur);
        if(superficie==='madeira'){const o=ac.createOscillator(),q=ac.createGain();o.type='triangle';o.frequency.setValueAtTime(155,t);o.frequency.exponentialRampToValueAtTime(85,t+.07);q.gain.setValueAtTime(.055,t);q.gain.exponentialRampToValueAtTime(.001,t+.09);o.connect(q).connect(efeitosGain);o.start(t);o.stop(t+.1);}
    }
    function passaro() {
        const t = ac.currentTime;
        for (let i = 0; i < 2; i++) {
            const o = ac.createOscillator(), v = ac.createGain(), s = t + i * .16;
            o.type = 'sine'; o.frequency.setValueAtTime(1100 + i * 200, s); o.frequency.exponentialRampToValueAtTime(1900 + i * 150, s + .09);
            v.gain.setValueAtTime(.001, s); v.gain.linearRampToValueAtTime(.025, s + .025); v.gain.exponentialRampToValueAtTime(.001, s + .12);
            o.connect(v); v.connect(exterior || master); o.start(s); o.stop(s + .14);
        }
    }
    // Três temas originais, sintetizados em tempo real com notas suaves de videogame.
    const temas = {
        dia: [60,64,67,72,67,64,62,65,69,74,69,65,57,60,64,69],
        noite: [57,60,64,69,64,60,55,59,62,67,62,59,53,57,60,65],
        chuva: [62,65,69,72,69,65,60,64,67,71,67,64,58,62,65,69]
    };
    function tom(midi, dur, intensidade, inicio, tipo='sine') {
        const o=ac.createOscillator(),v=ac.createGain();o.type=tipo;
        o.frequency.value=440*2**((midi-69)/12);
        v.gain.setValueAtTime(.0001,inicio);v.gain.linearRampToValueAtTime(intensidade,inicio+.04);
        v.gain.exponentialRampToValueAtTime(.0001,inicio+dur);
        o.connect(v);v.connect(musicaGain);o.start(inicio);o.stop(inicio+dur+.02);
    }
    function musica(molhado,noite,id) {
        alvoTonal=({vila:0,campoSul:2,residencial:-2,bosque:-5,pradaria:5,casa:-3,cachoeira:-2})[id]||0;
        const novo=molhado>.55?'chuva':noite>.55?'noite':'dia';
        if(novo!==tema) { tema=novo; }
        const t=ac.currentTime;
        if(t<proximaNota) return;
        const melodia=temas[tema], dur=tema==='dia'?.42:tema==='noite'?.72:.58;
        if(nota%4===0)tonalidade=alvoTonal;
        const midi=melodia[nota%melodia.length]+tonalidade;
        tom(midi,dur*1.5,.022,t,'triangle');
        if(nota%4===0) tom(midi-12,dur*3.3,.018,t,'sine');
        nota++;proximaNota=t+dur;
    }
    function trovao(dentro=false) {
        if(!ac || !ligado || ac.state!=='running') return;
        const fonte=ac.createBufferSource();fonte.buffer=ruido(2.6);
        const filtro=ac.createBiquadFilter();filtro.type='lowpass';filtro.frequency.value=270;
        const v=ac.createGain(),t=ac.currentTime;
        v.gain.setValueAtTime(.001,t);v.gain.linearRampToValueAtTime(dentro?.12:.27,t+.16);
        v.gain.exponentialRampToValueAtTime(.001,t+2.4);
        fonte.connect(filtro);filtro.connect(v);v.connect(exterior||master);fonte.start();fonte.stop(t+2.6);
    }
    function atualizar(p, id, estrada, t, molhado, noite, dentro) {
        if(requested!==id)switchMusic(id);
        if (!ac || !master || !agua || !chuva || !ligado || ac.state !== 'running') return;
        exterior.frequency.setTargetAtTime(dentro?420:5000,ac.currentTime,.15);
        volumeExterior.gain.setTargetAtTime(dentro?.40:1,ac.currentTime,.2);
        if(trackError)musica(molhado,noite,id);
        const dist = id === 'vila' ? Math.abs(1045 - p.y) : id==='campoSul' ? Math.min(Math.abs(p.y - 38), Math.hypot(p.x - 370, p.y - 675)) : id==='pradaria'?Math.hypot(p.x-1090,p.y-780):id==='cachoeira'?Math.hypot(p.x-cachoeira.fonte.x,p.y-cachoeira.fonte.y)*.57:Infinity;
        agua.gain.setTargetAtTime(dentro ? 0 : .065 * Math.max(0, 1 - dist / 380), ac.currentTime, .2);
        chuva.gain.setTargetAtTime(molhado * (dentro ? .025 : .10), ac.currentTime, .2);
        if (p.walk && t - ultimoPasso > (p.run ? 135 : 240)) { const ponte = Math.abs(p.x-724)<67 && (id==='vila'?p.y>950:id==='campoSul'&&p.y<125);
            const superficie = dentro || ponte || (id==='pradaria' && deckNilo.piso(p.x,p.y)) || (id==='cachoeira' && cachoeira.tabuleiro(p.x,p.y)) ? 'madeira' : clima.nevando()&&(!estrada(p.x,p.y)||clima.acumuloNeve()>.45) ? 'neve' : polimento.poco(p.x,p.y,id) ? 'agua' : estrada(p.x,p.y)?'terra':'grama';
            passo(superficie, p.run); ultimoPasso = t; }
        if (!dentro && noite < .6 && molhado < .2 && t > proximoPassaro) { passaro(); proximoPassaro = t + 4000 + Math.random() * 7000; }
    }
    function efeito(tipo){
        if(!ac||!ligado||ac.state!=='running'||!efeitosGain)return;
        const patterns={pick:[67,76],menu:[74],coin:[76,81,88],happy:[72,76,79],eat:[58,55],sniff:[64,66,64],dig:[47,45,43],throw:[68,80],splash:[65,58],bite:[81,88],door:[48,52],complete:[67,72,76,79],equip:[72,79,84],unequip:[79,72],buy:[72,76,84],sell:[67,72,79,84],travel:[60,67]};
        const notes=patterns[tipo]||patterns.menu, now=ac.currentTime;
        for(let i=0;i<notes.length;i++){const start=now+i*.072,o=ac.createOscillator(),gain=ac.createGain();o.type=tipo==='dig'?'triangle':'sine';o.frequency.value=440*2**((notes[i]-69)/12);gain.gain.setValueAtTime(.001,start);gain.gain.linearRampToValueAtTime(.065,start+.015);gain.gain.exponentialRampToValueAtTime(.001,start+.13);o.connect(gain);gain.connect(efeitosGain);o.start(start);o.stop(start+.15);}
    }
    function fala(voz, letra) {
        if (!ac || !ligado || ac.state !== "running" || !efeitosGain) return;
        const now = ac.currentTime;
        const oscillator = ac.createOscillator();
        const gain = ac.createGain();
        oscillator.type = "triangle";
        oscillator.frequency.value = 215 + (voz % 7) * 27 + (letra % 4) * 11;
        gain.gain.setValueAtTime(.001, now);
        gain.gain.linearRampToValueAtTime(.031, now + .006);
        gain.gain.exponentialRampToValueAtTime(.001, now + .033);
        oscillator.connect(gain).connect(efeitosGain);
        oscillator.start(now);
        oscillator.stop(now + .039);
    }
    return { screen, fala, iniciar, configurar, pausar, alternar, atualizar, trovao, efeito, ativo: () => ligado };
})();
