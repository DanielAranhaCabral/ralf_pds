#!/bin/sh
# Gera as versões de teste a partir do index.html, só ligando uma chave:
#   teste.html  -> REAL = true (texturas de foto e luz do céu)
#   teste2.html -> KIDS = true (crianças realistas com animações de captura de movimento)
cd "$(dirname "$0")/.." || exit 1
sed 's/^const REAL = false;$/const REAL = true;/' index.html > teste.html
sed 's/^const KIDS = false;$/const KIDS = true;/' index.html > teste2.html
grep -c '^const REAL = true;$' teste.html; grep -c '^const KIDS = true;$' teste2.html
