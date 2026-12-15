#!/bin/sh
# Gera teste.html (versão realista) a partir do index.html: só liga o REAL.
cd "$(dirname "$0")/.." && sed 's/^const REAL = false;$/const REAL = true;/' index.html > teste.html && grep -c '^const REAL = true;$' teste.html
