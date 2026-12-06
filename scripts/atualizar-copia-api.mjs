// Salva em src/data/api-pena-justa.json uma cópia dos dados do indicador 2.5.1.1.1.1
// vindos da API de dados abertos do Pena Justa (CNJ).
//
//   npm run dados:api
//
// O site lê a API sozinho e guarda o resultado por um dia. Esta cópia só é usada quando
// a API não responde: assim o site nunca fica sem números. A tarefa semanal roda este
// script e manda a cópia nova no Pull Request.
// Documentação da API: https://monitoramento-pena-justa.seeu.pje.jus.br/documentacao-api
import { writeFileSync } from "node:fs";

const CODIGO = "2.5.1.1.1.1";
const URL_API = `https://monitoramento-pena-justa.seeu.pje.jus.br/api/v1/monitoramento?codigo=${CODIGO}&limite=500`;
const DESTINO = new URL("../src/data/api-pena-justa.json", import.meta.url);
const CAMPOS = ["nivel", "uf", "ano", "valor_referencia", "valor_calculado", "status_revisao", "revisado"];

const resp = await fetch(URL_API, { headers: { Accept: "application/json" }, signal: AbortSignal.timeout(30_000) });
if (!resp.ok) throw new Error(`A API respondeu ${resp.status}.`);
const corpo = await resp.json();

if (!Array.isArray(corpo.dados) || corpo.dados.length === 0) throw new Error("A API não trouxe registros.");
if (corpo.metadados?.tem_mais) throw new Error("A API trouxe mais de uma página: ajuste o script para paginar.");
if (corpo.dados.some((r) => r.codigo !== CODIGO)) throw new Error("A API trouxe registros de outro indicador.");

const registros = corpo.dados
  .map((r) => Object.fromEntries(CAMPOS.map((c) => [c, r[c] ?? null])))
  .sort((a, b) => `${a.nivel}${a.uf ?? ""}${a.ano}`.localeCompare(`${b.nivel}${b.uf ?? ""}${b.ano}`));

const copia = {
  fonte: URL_API,
  snapshot_em: corpo.metadados?.snapshot_em ?? null,
  registros,
};

writeFileSync(DESTINO, JSON.stringify(copia, null, 1) + "\n");
console.log(`Cópia salva: ${registros.length} registros, snapshot de ${copia.snapshot_em}.`);
