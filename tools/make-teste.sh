#!/bin/sh
# Gera a versão de teste a partir do index.html (que já tem as crianças realistas, KIDS = true):
#   teste.html  -> REAL = true (texturas de foto e luz do céu)
#   teste2.html -> só redireciona para o jogo (as crianças realistas viraram o padrão)
cd "$(dirname "$0")/.." || exit 1
sed 's/^const REAL = false;$/const REAL = true;/' index.html > teste.html
cat > teste2.html <<'H'
<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><title>Ralf do PDS</title><meta http-equiv="refresh" content="0; url=./"></head><body><a href="./">Ralf do PDS</a></body></html>
H
grep -c '^const REAL = true;$' teste.html
