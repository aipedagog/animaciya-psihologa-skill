#!/usr/bin/env python3
"""Собирает пробную папку стиля v2: python3 sobrat-v2.py <имя>
Берёт ishodniki-v2/<имя>.html, вставляет @font-face вместо /*SHRIFTY*/,
кладёт в v2-test/<имя>/index.html и копирует шрифты в v2-test/<имя>/assets/fonts/."""
import pathlib, shutil, sys
kor = pathlib.Path(__file__).resolve().parent
imya = sys.argv[1]
s = (kor / 'ishodniki-v2' / f'{imya}.html').read_text()
assert s.count('/*SHRIFTY*/') == 1, 'в исходнике должен быть ровно один /*SHRIFTY*/ внутри <style>'
d = kor / 'v2-test' / imya
(d / 'assets' / 'fonts').mkdir(parents=True, exist_ok=True)
(d / 'index.html').write_text(s.replace('/*SHRIFTY*/', (kor / '_shrifty.css.txt').read_text().strip()))
for f in (kor.parent / 'animaciya-psihologa' / 'shrifty').iterdir():
    shutil.copy(f, d / 'assets' / 'fonts' / f.name)
print('собрано:', d)
