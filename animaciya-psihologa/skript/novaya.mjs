#!/usr/bin/env node
// Создаёт папку новой анимации из шаблона стиля.
// Запуск: node novaya.mjs <стиль> <папка-новой-анимации>
// Стили: папки в ../stili (citata, cifra, etapy, poisk, mysl, cheklist).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const skill = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const [, , stil, papka] = process.argv;
const stili = fs.readdirSync(path.join(skill, "stili")).filter((d) => !d.startsWith("_") && fs.statSync(path.join(skill, "stili", d)).isDirectory());

if (!stil || !papka) {
  console.error(`СТОП: нужно два аргумента: стиль и папка.\nСтили: ${stili.join(", ")}`);
  process.exit(1);
}
if (!stili.includes(stil)) {
  console.error(`СТОП: стиля «${stil}» нет. Есть: ${stili.join(", ")}`);
  process.exit(1);
}
if (fs.existsSync(path.join(papka, "index.html"))) {
  console.error(`СТОП: в ${papka} уже есть анимация. Возьми другое имя папки, чужое не перезаписываю.`);
  process.exit(1);
}

fs.mkdirSync(path.join(papka, "assets", "fonts"), { recursive: true });
fs.copyFileSync(path.join(skill, "stili", stil, "index.html"), path.join(papka, "index.html"));
for (const f of fs.readdirSync(path.join(skill, "shrifty"))) {
  fs.copyFileSync(path.join(skill, "shrifty", f), path.join(papka, "assets", "fonts", f));
}
const html = fs.readFileSync(path.join(papka, "index.html"), "utf8");
const polya = JSON.parse(html.match(/data-composition-variables='([\s\S]*?)'/)[1]);
console.log(`Готово: ${papka} (стиль ${stil}).\nПоля для tekst.json (необязательные можно не писать, останется образец):`);
for (const p of polya) {
  const lim = p.maxLength ? `, до ${p.maxLength} знаков` : "";
  const obr = p.type === "color" ? `цвет, образец ${p.default}` : `образец «${p.default}»`;
  console.log(`  "${p.id}": ${p.label}${lim}; ${obr}`);
}
