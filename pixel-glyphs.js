/* Letras originais em matriz de pixels, sem arquivos de fonte. */
const pixelGlyphs = {
    "A": "01110/10001/10001/11111/10001/10001/10001",
    "B": "11110/10001/10001/11110/10001/10001/11110",
    "C": "01111/10000/10000/10000/10000/10000/01111",
    "D": "11110/10001/10001/10001/10001/10001/11110",
    "E": "11111/10000/10000/11110/10000/10000/11111",
    "F": "11111/10000/10000/11110/10000/10000/10000",
    "G": "01111/10000/10000/10111/10001/10001/01111",
    "H": "10001/10001/10001/11111/10001/10001/10001",
    "I": "111/010/010/010/010/010/111",
    "J": "00111/00010/00010/00010/10010/10010/01100",
    "K": "10001/10010/10100/11000/10100/10010/10001",
    "L": "10000/10000/10000/10000/10000/10000/11111",
    "M": "10001/11011/10101/10101/10001/10001/10001",
    "N": "10001/11001/10101/10011/10001/10001/10001",
    "O": "01110/10001/10001/10001/10001/10001/01110",
    "P": "11110/10001/10001/11110/10000/10000/10000",
    "Q": "01110/10001/10001/10001/10101/10010/01101",
    "R": "11110/10001/10001/11110/10100/10010/10001",
    "S": "01111/10000/10000/01110/00001/00001/11110",
    "T": "11111/00100/00100/00100/00100/00100/00100",
    "U": "10001/10001/10001/10001/10001/10001/01110",
    "V": "10001/10001/10001/10001/10001/01010/00100",
    "W": "10001/10001/10001/10101/10101/11011/10001",
    "X": "10001/10001/01010/00100/01010/10001/10001",
    "Y": "10001/10001/01010/00100/00100/00100/00100",
    "Z": "11111/00001/00010/00100/01000/10000/11111",
    " ": "000/000/000/000/000/000/000"
};

/* Renderização de títulos em resolução nativa. O texto acessível permanece no DOM. */
function pixelTitle(text, color = '#ffeac1', scale = 2) {
    const letters = [...text.toUpperCase()].map(char => {
        const parts = char.normalize('NFD');
        return { rows: (pixelGlyphs[parts[0]] || pixelGlyphs[' ']).split('/'), mark: parts[1] };
    });
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, letters.reduce((sum, letter) => sum + letter.rows[0].length + 1, 0) - 1);
    canvas.height = 11;
    canvas.className = 'pixel-heading';
    canvas.setAttribute('aria-hidden', 'true');
    canvas.style.width = `${canvas.width * scale}px`;
    canvas.style.height = 'auto';
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = color;
    let x = 0;
    for (const { rows, mark } of letters) {
        rows.forEach((row, y) => [...row].forEach((bit, i) => {
            if (bit === '1') ctx.fillRect(x + i, y + 3, 1, 1);
        }));
        const mid = x + Math.floor(rows[0].length / 2);
        if (mark === '\u0301') { ctx.fillRect(mid, 1, 1, 1); ctx.fillRect(mid + 1, 0, 1, 1); }
        if (mark === '\u0300') { ctx.fillRect(mid, 1, 1, 1); ctx.fillRect(mid - 1, 0, 1, 1); }
        if (mark === '\u0302' || mark === '\u0303') { ctx.fillRect(mid - 1, 1, 1, 1); ctx.fillRect(mid, 0, 1, 1); ctx.fillRect(mid + 1, 1, 1, 1); }
        if (mark === '\u0327') ctx.fillRect(mid, 10, 1, 1);
        x += rows[0].length + 1;
    }
    return canvas;
}
function decoratePixelHeading(element, isLogo = false) {
    const text = element.textContent;
    const label = document.createElement('span');
    label.className = 'sr-only'; label.textContent = text;
    if (isLogo) {
        const logo = document.createElement('img');
        logo.src = 'assets/ui/logo.png'; logo.alt = '';
        element.replaceChildren(label, logo);
    } else {
        element.replaceChildren(label, pixelTitle(text));
    }
}
