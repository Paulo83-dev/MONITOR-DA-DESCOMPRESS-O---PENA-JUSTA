/** Tipos e rótulos dos resultados do indicador. Pode ser usado no servidor e no navegador. */

/** Resultado de um ano. Valores em pontos percentuais (10 = 10%). */
export type ResultadoAno = {
  ano: number;
  /** Período do plano: Ano 1 = 2025, Ano 2 = 2026, Ano 3 = 2027. */
  periodo: string;
  meta: number | null;
  valor: number;
  /** Avaliação do CNJ, como vem da API ("atingida", "não atingida", "parcial"). */
  avaliacao: string | null;
  revisado: boolean;
};

export type DadosApi = {
  /** "api" quando a consulta funcionou; "copia" quando veio da cópia salva no repositório. */
  origem: "api" | "copia";
  /** Data e hora (ISO) dos dados publicados pela API. */
  snapshotEm: string | null;
  nacional: ResultadoAno[];
  porUF: Record<string, ResultadoAno[]>;
};

/** Avaliação do CNJ na revisão ("status_revisao" na API), escrita como vem: "Avaliação: atingida". */
export function rotuloAvaliacao(avaliacao: string | null) {
  if (!avaliacao) return "Sem avaliação";
  return `Avaliação: ${avaliacao.trim().toLowerCase()}`;
}
