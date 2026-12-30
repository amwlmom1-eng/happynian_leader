// engine.js와 예시 매장 정보를 page/index.html에 넣어 dist/index.html 한 장으로 만든다.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
const at = (p) => new URL(p, import.meta.url);
const engine = readFileSync(at("../engine.js"), "utf8").replace(/^export /gm, "");
const sample = JSON.stringify(JSON.parse(readFileSync(at("../shop.sample.json"), "utf8"))).replace(/</g, "\\u003c");
mkdirSync(at("../dist/"), { recursive: true });
writeFileSync(at("../dist/index.html"), readFileSync(at("./index.html"), "utf8").replace("/*ENGINE*/", () => engine).replace("/*SAMPLE*/null", () => sample));
