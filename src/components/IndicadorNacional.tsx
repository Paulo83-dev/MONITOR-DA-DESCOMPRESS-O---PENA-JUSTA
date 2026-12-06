import { FONTES } from "@/data/fontes";
import { INDICADOR } from "@/data/ufs";
import { dataCurta, percentual } from "@/lib/formato";
import { rotuloAvaliacao, type DadosApi } from "@/lib/resultadoIndicador";

const ESCALA_MAX = 60;
const umaCasa = (v: number) => Math.round(v * 10) / 10;

/**
 * Barra em escala com o percentual nacional e as metas dos três anos.
 * O número vem da API do CNJ (último ano com valor); sem ela, usa o valor do II Informe.
 */
export default function IndicadorNacional({ dados }: { dados: DadosApi }) {
  const { apuradoAno1, metas } = INDICADOR;
  const ultimo = dados.nacional.at(-1);
  const valor = ultimo ? umaCasa(ultimo.valor) : apuradoAno1;
  const periodo = ultimo ? `Ano ${ultimo.ano} (${ultimo.periodo})` : "Ano 1 (2025)";
  const dataDados = dados.snapshotEm ? dataCurta(dados.snapshotEm.slice(0, 10)) : null;

  return (
    <div className="indicador">
      <div className="indicador-numero">
        <b>{percentual(valor)}</b>
        <span>
          dos estabelecimentos prisionais com espaço de descompressão no {periodo}
          {ultimo ? ", segundo o sistema de monitoramento do CNJ" : ""}
        </span>
        {ultimo ? (
          <span className="indicador-selos">
            <span className={`etiqueta${ultimo.avaliacao === "atingida" ? " ok" : ""}`}>{rotuloAvaliacao(ultimo.avaliacao)}</span>{" "}
            <span className={`etiqueta${ultimo.revisado ? "" : " aviso"}`}>{ultimo.revisado ? "Revisado pelo CNJ" : "Ainda em revisão"}</span>
          </span>
        ) : null}
      </div>
      <div className="escala" role="img" aria-label={`${periodo}: ${percentual(valor)}. Metas: ${metas.map((m) => `Ano ${m.ano}, ${m.valor}%`).join("; ")}.`}>
        <div className="escala-trilho" style={{ marginTop: "1.5rem" }}>
          <div className="escala-barra" style={{ ["--v" as string]: Math.min(valor, ESCALA_MAX) }} />
          {metas.map((m) => (
            <div key={m.ano} className={`escala-marco${m.valor === 40 ? " m40" : ""}`} style={{ ["--v" as string]: m.valor }}>
              <span>{m.valor}%</span>
            </div>
          ))}
        </div>
        <div className="escala-eixo" aria-hidden="true">
          {[0, 10, 20, 30, 40, 50, 60].map((v) => (
            <span key={v} style={{ left: `${(v / ESCALA_MAX) * 100}%` }}>{v}</span>
          ))}
        </div>
      </div>
      <p className="indicador-nota">
        Metas do plano: {metas.map((m) => `Ano ${m.ano} (${m.periodo}), ${m.valor}%`).join("; ")}.{" "}
        {ultimo ? (
          <>
            O <a href={INDICADOR.fonteApurado.url} target="_blank" rel="noopener noreferrer">II Informe de Monitoramento ao STF</a> publicou{" "}
            {percentual(apuradoAno1)} para o Ano 1. Os dois números vêm de fontes diferentes do CNJ e não coincidem. No II Informe, a meta do Ano 1 foi considerada cumprida, mas só Ceará, Minas Gerais e São Paulo enviaram documentos. Fontes:{" "}
            <a href={FONTES.apiMonitoramento.url} target="_blank" rel="noopener noreferrer">API de dados abertos do CNJ</a>
            {dataDados ? ` (dados de ${dataDados}${dados.origem === "copia" ? ", cópia salva no site" : ""})` : ""} e{" "}
          </>
        ) : (
          <>
            A meta do Ano 1 foi considerada cumprida, mas só Ceará, Minas Gerais e São Paulo enviaram documentos. Fonte:{" "}
            <a href={INDICADOR.fonteApurado.url} target="_blank" rel="noopener noreferrer">II Informe de Monitoramento ao STF</a> e{" "}
          </>
        )}
        <a href={INDICADOR.fonteMeta.url} target="_blank" rel="noopener noreferrer">matriz do Plano Nacional</a>.
      </p>
    </div>
  );
}
