# Собирает шаблоны скилла из ishodniki/: подставляет @font-face, кладёт в animaciya-psihologa/stili/<имя>/index.html
import pathlib, shutil
kor = pathlib.Path(__file__).resolve().parent.parent
shr = (kor / 'razrabotka/_shrifty.css.txt').read_text()
for f in sorted((kor / 'razrabotka/ishodniki').glob('*.html')):
    s = f.read_text()
    assert s.count('/*SHRIFTY*/') == 1, f
    d = kor / 'animaciya-psihologa/stili' / f.stem
    d.mkdir(parents=True, exist_ok=True)
    (d / 'index.html').write_text(s.replace('/*SHRIFTY*/', shr.strip()))
    print('собран', f.stem)
