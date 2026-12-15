#!/bin/sh
# Monta a cópia do jogo para o artefato do Claude em $1 (padrão: ./artifact): o artefato não serve .glb,
# então os modelos das crianças vão embutidos na página; as imagens (.jpg) vão como arquivos.
cd "$(dirname "$0")/.." || exit 1
OUT=${1:-artifact}; mkdir -p "$OUT/kids"
cp kids/*.jpg "$OUT/kids/"
python3 - "$OUT" <<'PY'
import base64,glob,json,os,sys
d={os.path.basename(f):base64.b64encode(open(f,'rb').read()).decode() for f in sorted(glob.glob('kids/*.glb'))}
s=open('index.html').read()
tag='<script>window.KIDS_DATA='+json.dumps(d)+'</script>\n'
i=s.index('<script type="importmap">'); s=s[:i]+tag+s[i:]
open(os.path.join(sys.argv[1],'index.html'),'w').write(s)
print(len(s))
PY
