import "server-only";
import { cacheLife } from "next/cache";
import { z } from "zod";
import copia from "@/data/api-pena-justa.json";
import type { DadosApi, ResultadoAno } from "./resultadoIndicador";

export type { DadosApi, ResultadoAno };

/**
 * Números do indicador 2.5.1.1.1.1 vindos da API de dados abertos do Pena Justa (CNJ).
 *
 * O site consulta a API no servidor e guarda o resultado por um dia (cacheLife "days").
 * Se a API não responder, usa a cópia salva em src/data/api-pena-justa.json
 * (atualizada com `npm run dados:api`) e tenta de novo em poucos minutos.
 */

export const CODIGO_INDICADOR = "2.5.1.1.1.1";
const URL_API = `https://monitoramento-pena-justa.seeu.pje.jus.br/api/v1/monitoramento?codigo=${CODIGO_INDICADOR}&limite=500`;

const numero = z.union([z.string(), z.number()]).nullable().transform((v, ctx) => {
  if (v === null) return null;
  const n = Number(v);
  if (!Number.isFinite(n)) {
    ctx.addIssue({ code: "custom", message: "número inválido" });
    return z.NEVER;
  }
  return n;
});

const registroSchema = z.object({
  nivel: z.string(),
  uf: z.string().nullable(),
  ano: z.number().int().min(1).max(10),
  valor_referencia: numero,
  valor_calculado: numero,
  status_revisao: z.string().nullable(),
  revisado: z.boolean().nullable(),
});

const respostaSchema = z.object({
  dados: z.array(registroSchema.extend({ codigo: z.literal(CODIGO_INDICADOR) })).min(1),
  metadados: z.object({ snapshot_em: z.string().nullable().optional(), tem_mais: z.boolean().optional() }),
});

const copiaSchema = z.object({ snapshot_em: z.string().nullable(), registros: z.array(registroSchema).min(1) });

type RegistroBruto = z.infer<typeof registroSchema>;

/** Só os anos que já têm valor calculado, em ordem. */
function resultados(registros: RegistroBruto[]): ResultadoAno[] {
  return registros
    .filter((r) => r.valor_calculado !== null)
    .sort((a, b) => a.ano - b.ano)
    .map((r) => ({
      ano: r.ano,
      periodo: String(2024 + r.ano),
      meta: r.valor_referencia === null ? null : Math.round(r.valor_referencia * 1000) / 10,
      valor: r.valor_calculado as number,
      avaliacao: r.status_revisao,
      revisado: r.revisado === true,
    }));
}

function organizar(registros: RegistroBruto[], snapshotEm: string | null, origem: DadosApi["origem"]): DadosApi {
  const porUF: Record<string, RegistroBruto[]> = {};
  for (const r of registros) {
    if (r.nivel === "estadual" && r.uf) (porUF[r.uf] ??= []).push(r);
  }
  return {
    origem,
    snapshotEm,
    nacional: resultados(registros.filter((r) => r.nivel === "nacional")),
    porUF: Object.fromEntries(Object.entries(porUF).map(([uf, rs]) => [uf, resultados(rs)])),
  };
}

function daCopia(): DadosApi {
  const c = copiaSchema.parse(copia);
  return organizar(c.registros, c.snapshot_em, "copia");
}

export async function dadosDoIndicador(): Promise<DadosApi> {
  "use cache";
  try {
    const resp = await fetch(URL_API, { headers: { Accept: "application/json" }, signal: AbortSignal.timeout(10_000) });
    if (!resp.ok) throw new Error(`a API respondeu ${resp.status}`);
    const corpo = respostaSchema.parse(await resp.json());
    if (corpo.metadados.tem_mais) throw new Error("a API trouxe mais de uma página");
    cacheLife("days");
    return organizar(corpo.dados, corpo.metadados.snapshot_em ?? null, "api");
  } catch (e) {
    console.error("API do Pena Justa indisponível, usando a cópia salva:", e instanceof Error ? e.message : e);
    cacheLife("minutes");
    return daCopia();
  }
}
