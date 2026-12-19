#!/bin/bash
# baut fig/figure.js aus Teilen und neuen Posen, optional Kontaktbogen: ./build.sh [ids] [spalten]
cd "$(dirname "$0")"
python3 - <<'PY'
t=open('part_tail.js').read()
n=open('poses_new.js').read() if __import__('os').path.exists('poses_new.js') else ''
open('figure.js','w').write(open('part_head.js').read()+open('part_draw.js').read()+t.replace('/*NEWPOSES*/',n))
PY
if [ -n "$1" ]; then
node -e "
const fs=require('fs');let s=fs.readFileSync('figure.js','utf8');s=s.replace('const Figure = ','globalThis.Figure = ');
globalThis.window={};globalThis.FX={reduced:()=>false};globalThis.performance={now:()=>0};eval(s);
const ids=process.argv[1]==='all'?Object.keys(Figure.LIB):process.argv[1].split(',');
fs.rmSync('out',{recursive:true,force:true});fs.mkdirSync('out');
ids.forEach((id,j)=>{const c=Figure.cycle(id);[0,.25,.5,.75].forEach((q,i)=>fs.writeFileSync('out/'+String(j).padStart(2,'0')+'_'+i+'.svg','<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 200 160\" width=\"200\" height=\"160\"><rect width=\"200\" height=\"160\" fill=\"#FBF7FA\"/><text x=\"4\" y=\"10\" font-size=\"8\" fill=\"#999\">'+id+'</text>'+Figure.svgFor(id,c*q+.01)+'</svg>'));});
" "$1"
cd out && for f in *.svg; do rsvg-convert "$f" -o "${f%.svg}.png"; done && montage *.png -tile ${2:-8}x -geometry +2+2 ../grid.png
fi
