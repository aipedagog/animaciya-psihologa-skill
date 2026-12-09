#!/usr/bin/env node
// Подставляет тексты и цвета в готовый шаблон анимации.
// Запуск: node zapolnit.mjs <папка-анимации> <tekst.json>
// В tekst.json — объект { "поле": "значение" } с полями шаблона (список печатает этот же скрипт при ошибке).
// Скрипт меняет только значения по умолчанию в data-composition-variables и текст внутри тегов
// с data-var-text. Анимацию и вёрстку не трогает.
import fs from "node:fs";
import path from "node:path";

function stop(msg) {
  console.error("СТОП: " + msg);
  process.exit(1);
}

const [, , papka, tekstPath] = process.argv;
if (!papka || !tekstPath) stop("нужно два аргумента: папка анимации и tekst.json");

const indexPath = path.join(papka, "index.html");
if (!fs.existsSync(indexPath)) stop(`нет файла ${indexPath}`);
if (!fs.existsSync(tekstPath)) stop(`нет файла ${tekstPath}`);

let html = fs.readFileSync(indexPath, "utf8");
let znacheniya;
try {
  znacheniya = JSON.parse(fs.readFileSync(tekstPath, "utf8"));
} catch (e) {
  stop(`${tekstPath} не читается как JSON: ${e.message}`);
}
if (typeof znacheniya !== "object" || Array.isArray(znacheniya) || znacheniya === null)
  stop("в tekst.json должен быть объект { \"поле\": \"значение\" }");

const m = html.match(/data-composition-variables='([\s\S]*?)'/);
if (!m) stop("в index.html нет data-composition-variables: это не шаблон этого скилла");
const polya = JSON.parse(m[1]);
const poId = Object.fromEntries(polya.map((p) => [p.id, p]));

const spisok = () =>
  polya
    .map((p) => `  ${p.id} — ${p.label}${p.maxLength ? `, до ${p.maxLength} знаков` : ""}${p.type === "color" ? ", цвет вида #2f4a43" : ""}`)
    .join("\n");

// Неразрывный пробел после коротких предлогов и союзов и между числом и единицей,
// чтобы «не», «в», «и» не висели в конце строки.
const NBSP = " ";
const KOROTKIE = ["а", "и", "в", "к", "о", "с", "у", "я", "на", "но", "по", "за", "из", "от", "до", "об", "во", "со", "не", "ни", "же", "ли", "бы"];
function tipografika(s) {
  let t = s.replace(/\s+/g, " ").trim();
  const re = new RegExp(`(^|[\\s(«"„])(${KOROTKIE.join("|")}) `, "giu");
  for (let i = 0; i < 2; i++) t = t.replace(re, (_, a, b) => `${a}${b}${NBSP}`);
  t = t.replace(/(\d) (%|₽|\$|руб|мин|сек|ч|лет|года?|раз|из)(?=[\s.,!?»]|$)/gu, `$1${NBSP}$2`);
  t = t.replace(/ —/g, `${NBSP}—`);
  return t;
}

const oshibki = [];
for (const [id, v] of Object.entries(znacheniya)) {
  const p = poId[id];
  if (!p) {
    oshibki.push(`поля «${id}» в этом шаблоне нет`);
    continue;
  }
  if (p.type === "color") {
    if (typeof v !== "string" || !/^#[0-9a-fA-F]{6}$/.test(v)) oshibki.push(`${id}: цвет пишется как #2f4a43, а пришло «${v}»`);
    continue;
  }
  if (typeof v !== "string" || !v.trim()) {
    oshibki.push(`${id}: пустой текст`);
    continue;
  }
  const t = tipografika(v);
  if (p.maxLength && [...t].length > p.maxLength)
    oshibki.push(`${id}: ${[...t].length} знаков, а влезает ${p.maxLength}. Сократи по смыслу, шрифт не уменьшай`);
}
if (oshibki.length) stop(oshibki.join("\n") + "\n\nПоля шаблона:\n" + spisok());

const ekran = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const izmeneno = [];
for (const p of polya) {
  // поля, которых нет в tekst.json, остаются как в образце, но тоже получают неразрывные пробелы
  const est = p.id in znacheniya;
  const ishodnoe = est ? znacheniya[p.id] : p.default;
  const v = p.type === "color" ? ishodnoe : tipografika(String(ishodnoe));
  p.default = v;
  if (p.type !== "color") {
    const re = new RegExp(`(data-var-text="${p.id}"[^>]*>)([\\s\\S]*?)(</)`, "g");
    const do_ = html;
    html = html.replace(re, (_, a, __, c) => `${a}${ekran(v)}${c}`);
    if (html === do_ && !do_.includes(`data-var-text="${p.id}"`)) stop(`в вёрстке нет места для поля ${p.id}`);
  }
  if (est) izmeneno.push(p.id);
}

const json = JSON.stringify(polya, null, 2).replace(/'/g, "\\u0027");
html = html.replace(m[0], `data-composition-variables='${json}'`);
fs.writeFileSync(indexPath, html);

const ne = polya.filter((p) => !izmeneno.includes(p.id)).map((p) => p.id);
console.log(izmeneno.length ? `Готово: заполнены ${izmeneno.join(", ")}.` : "Готово: тексты образца, ничего не менялось.");
if (ne.length) console.log(`Остались как в образце: ${ne.join(", ")}.`);
