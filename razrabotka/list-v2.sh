#!/bin/zsh
# Лист для просмотра: столбцы = стили, строки = кадр 0, середина, конец. Один файл вместо девяти.
cd "$(dirname "$0")/v2-primery" || exit 1
S=/private/tmp/claude-501/s/265928572803/scratchpad/list-v2; mkdir -p $S
stili=(karta gazeta uliki cifra taymlayn telefon poisk mysl cheklist)
inputs=(); n=0
for row in 0 mid end; do
  for s in $stili; do
    f=$s.mp4; [ -f $f ] || { ffmpeg -v error -y -f lavfi -i color=c=black:s=200x356 -frames:v 1 $S/$s-$row.png; inputs+=(-i $S/$s-$row.png); continue; }
    d=$(ffprobe -v error -show_entries format=duration -of csv=p=0 $f)
    case $row in 0) t=0;; mid) t=$(python3 -c "print($d*0.5)");; end) t=$(python3 -c "print($d-0.1)");; esac
    ffmpeg -v error -y -ss $t -i $f -frames:v 1 -vf scale=200:356 $S/$s-$row.png
    inputs+=(-i $S/$s-$row.png)
  done
done
ffmpeg -v error -y $inputs -filter_complex "[0][1][2][3][4][5][6][7][8]hstack=9[a];[9][10][11][12][13][14][15][16][17]hstack=9[b];[18][19][20][21][22][23][24][25][26]hstack=9[c];[a][b][c]vstack=3" ${1:-/private/tmp/claude-501/s/265928572803/scratchpad/list-v2.jpg}
echo "лист: ${1:-/private/tmp/claude-501/s/265928572803/scratchpad/list-v2.jpg}"
