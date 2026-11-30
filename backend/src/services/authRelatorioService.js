const { get, all } = require("../config/db");

async function autenticar(matricula, senha) {
  const mat = String(matricula || "").trim().toUpperCase();
  const sen = String(senha || "").trim();

  if (!mat || !sen) {
    return { erro: "Informe matrícula e senha." };
  }

  const usuario = await get(
    `SELECT id, matricula, nome, perfil, senha_hash, ativo
     FROM usuarios
     WHERE UPPER(matricula) = ? AND ativo = 1`,
    [mat]
  );

  if (!usuario || usuario.senha_hash !== sen) {
    return { erro: "Matrícula ou senha inválida." };
  }

  return {
    usuario: {
      id: usuario.id,
      matricula: usuario.matricula,
      nome: usuario.nome,
      perfil: usuario.perfil
    }
  };
}

async function resumoDiario(dataParam) {
  const hoje = new Date();
  const dataRef =
    dataParam ||
    `${hoje.getFullYear()}-${String(hoje.getMonth() + 1).padStart(2, "0")}-${String(
      hoje.getDate()
    ).padStart(2, "0")}`;

  const rows = await all(
    `SELECT * FROM senhas WHERE data_referencia = ? ORDER BY id ASC`,
    [dataRef]
  );

  const totalEmitidas = rows.length;
  const aguardando = rows.filter((s) => s.estado === "AGUARDANDO").length;
  const emAtendimento = rows.filter((s) => s.estado === "EM_ATENDIMENTO").length;
  const atendidas = rows.filter((s) => s.estado === "ATENDIDA").length;
  const naoCompareceu = rows.filter((s) => s.estado === "NÃO_COMPARECEU").length;

  const porTipo = {
    SP: rows.filter((s) => s.tipo === "SP").length,
    SE: rows.filter((s) => s.tipo === "SE").length,
    SG: rows.filter((s) => s.tipo === "SG").length
  };

  const senhasComDuracao = rows.filter(
    (s) => s.estado === "ATENDIDA" && typeof s.duracao_segundos === "number"
  );
  const tempoMedioSegundos =
    senhasComDuracao.length > 0
      ? Math.round(
          senhasComDuracao.reduce((acc, s) => acc + s.duracao_segundos, 0) /
            senhasComDuracao.length
        )
      : 0;

  return {
    dataReferencia: dataRef,
    totalEmitidas,
    aguardando,
    emAtendimento,
    atendidas,
    naoCompareceu,
    tempoMedioSegundos,
    porTipo,
    senhas: rows.map((r) => ({
      id: r.id,
      numero: r.numero,
      tipo: r.tipo,
      estado: r.estado,
      guiche: r.guiche,
      chamadas: r.chamadas,
      emitidaEm: r.emitida_em,
      iniciadoEm: r.iniciado_em,
      atendidoEm: r.atendido_em,
      duracaoSegundos: r.duracao_segundos
    }))
  };
}

module.exports = {
  autenticar,
  resumoDiario
};