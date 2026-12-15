// Acessórios por raça, pose, direção e frame. Cada máscara PNG acompanha
// exatamente o sprite selecionado, inclusive salto, escala e reflexo.
const acessoriosCaes = (() => {
    const ids = ['coleira', 'bandana', 'laco'];
    const counts = { idle:4, run:4, sit:3, sleep:3, sniff:4, dig:4,
        paw:4, shake:4, eat:4, happy:4, roll:4, blink:4, yawn:4,
        walk:4, rest:1, restsit:1 };
    const atlas = new Map();
    const sources = new WeakMap();
    const cache = new WeakMap();
    for (let type = 0; type < 5; type++) {
        for (const action of Object.keys(counts)) {
            for (const id of ids) {
                const key = `${type}_${action}_${id}`;
                const img = new Image();
                img.src = `assets/acessorios-caes/${key}.png?v=274`;
                atlas.set(key, img);
            }
        }
    }
    function registrar(img, type, action, dir, frame) {
        sources.set(img, {type, action, dir, frame});
        return img;
    }
    function equipado(cao) {
        const i = cao === treinamento.cao ? treinamento.participante() : cao.id;
        return Number.isInteger(i) ? companheiros.perfil(i)?.acessorio : null;
    }
    function compor(img, id) {
        if (!ids.includes(id) || !img?.naturalWidth) return img;
        const meta = sources.get(img);
        if (!meta) return img;
        const {type, action, dir, frame} = meta;
        const overlay = atlas.get(`${type}_${action}_${id}`);
        if (!overlay?.naturalWidth) return img;
        let variants = cache.get(img);
        if (!variants) { variants = new Map(); cache.set(img, variants); }
        if (variants.has(id)) return variants.get(id);
        const c = document.createElement('canvas');
        c.width = img.naturalWidth;
        c.height = img.naturalHeight;
        const ctx = c.getContext('2d');
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(img, 0, 0, c.width, c.height);
        // Apply the PNG only within the silhouette of the actual frame.
        const layer = document.createElement('canvas');
        layer.width = c.width; layer.height = c.height;
        const lg = layer.getContext('2d');
        lg.imageSmoothingEnabled = false;
        lg.drawImage(overlay, frame*40, dir*42, 40, 42, 0, 0, c.width, c.height);
        lg.globalCompositeOperation = 'destination-in';
        lg.drawImage(img, 0, 0, c.width, c.height);
        ctx.drawImage(layer, 0, 0);
        Object.defineProperties(c, {complete:{value:true}, naturalWidth:{value:c.width}, naturalHeight:{value:c.height}});
        variants.set(id, c);
        return c;
    }
    function vestir(cao, pose) {
        const img = compor(pose.img, equipado(cao));
        return img === pose.img ? pose : {...pose, img};
    }
    return {registrar, compor, vestir};
})();
