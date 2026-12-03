const { run, get, all } = require("../config/db");

function formatarDataRef(data = new Date()) {
  const ano = String(data.getFullYear()).slice(-2);
  const mes = String(data.getMonth() + 1).padStart(2, "0");
  const dia = String(data.getDate()).padStart(2, "0");
  return {
    yyMMdd: `${ano}${mes}${dia}`,
    dataReferencia: `${data.getFullYear()}-${mes}-${dia}`
  };
}

function dentroDoExpediente(data = new Date()) {
  const minutos = data.getHours() * 60 + data.getMinutes();
  const inicio = 7 * 60;  // 07:00
  const fim = 17 * 60;   // 17:00
  return minutos >= inicio && minutos <= fim;
}

function mapearSenha(row) {
  if (!row) return null;
  return {
    id: row.id,
    numero: row.numero,
    tipo: row.tipo,
    estado: row.estado,
    guiche: row.guiche,
    chamadas: row.chamadas,
    emitidaEm: row.emitida_em,
    primeiraChamadaEm: row.primeira_chamada_em,
    segundaChamadaEm: row.segunda_chamada_em,
    ultimaChamadaEm: row.ultima_chamada_em,
    iniciadoEm: row.iniciado_em,
    atendidoEm: row.atendido_em,
    duracaoSegundos: row.duracao_segundos,
    dataReferencia: row.data_referencia
  };
}

async function emitirSenha(tipo) {
  const tipoLimpo = String(tipo || "").trim().toUpperCase();
  if (!["SP", "SE", "SG"].includes(tipoLimpo)) {
    return { erro: "Tipo de senha inválido. Use SP, SE ou SG." };
  }

  const agora = new Date();
  if (!dentroDoExpediente(agora)) {
    return { erro: "Fora do horário de expediente (07:00 às 17:00)." };
  }

  const { yyMMdd, dataReferencia } = formatarDataRef(agora);
  const rowCount = await get(
    `SELECT COUNT(*) AS total FROM senhas WHERE data_referencia = ? AND tipo = ?`,
    [dataReferencia, tipoLimpo]
  );

  const sequencial = String((rowCount?.total || 0) + 1).padStart(3, "0");
  const numero = `${yyMMdd}-${tipoLimpo}${sequencial}`;
  const agoraIso = agora.toISOString();

  await run("BEGIN IMMEDIATE TRANSACTION");
  try {
    const res = await run(
      `INSERT INTO senhas (
        numero, tipo, estado, chamadas, emitida_em, data_referencia
      ) VALUES (?, ?, 'AGUARDANDO', 0, ?, ?)`,
      [numero, tipoLimpo, agoraIso, dataReferencia]
    );
    await run("COMMIT");

    const inserida = await get(`SELECT * FROM senhas WHERE id = ?`, [res.lastID]);
    return { senha: mapearSenha(inserida) };
  } catch (err) {
    await run("ROLLBACK");
    throw err;
  }
}

async function chamarProxima(guiche) {
  const guicheLimpo = String(guiche || "").trim();
  if (!guicheLimpo) {
    return { erro: "Informe o guichê antes de chamar a próxima senha." };
  }

  const agora = new Date();
  const agoraIso = agora.toISOString();
  const { dataReferencia } = formatarDataRef(agora);

  await run("BEGIN IMMEDIATE TRANSACTION");
  try {
    // Alternância: se a última senha chamada do dia foi SP, prioriza SE ou SG; senão, prioriza SP
    const ultimaChamada = await get(
      `SELECT tipo FROM senhas
       WHERE data_referencia = ? AND ultima_chamada_em IS NOT NULL
       ORDER BY ultima_chamada_em DESC, id DESC
       LIMIT 1`,
      [dataReferencia]
    );

    let proxima = null;
    if (ultimaChamada && ultimaChamada.tipo === "SP") {
      proxima = await get(
        `SELECT * FROM senhas
         WHERE data_referencia = ? AND estado = 'AGUARDANDO' AND tipo IN ('SE', 'SG')
         ORDER BY CASE tipo WHEN 'SE' THEN 1 ELSE 2 END, id ASC
         LIMIT 1`,
        [dataReferencia]
      );
      if (!proxima) {
        proxima = await get(
          `SELECT * FROM senhas
           WHERE data_referencia = ? AND estado = 'AGUARDANDO' AND tipo = 'SP'
           ORDER BY id ASC
           LIMIT 1`,
          [dataReferencia]
        );
      }
    } else {
      proxima = await get(
        `SELECT * FROM senhas
         WHERE data_referencia = ? AND estado = 'AGUARDANDO' AND tipo = 'SP'
         ORDER BY id ASC
         LIMIT 1`,
        [dataReferencia]
      );
      if (!proxima) {
        proxima = await get(
          `SELECT * FROM senhas
           WHERE data_referencia = ? AND estado = 'AGUARDANDO' AND tipo IN ('SE', 'SG')
           ORDER BY CASE tipo WHEN 'SE' THEN 1 ELSE 2 END, id ASC
           LIMIT 1`,
          [dataReferencia]
        );
      }
    }

    if (!proxima) {
      await run("ROLLBACK");
      return { erro: "Não há senhas aguardando na fila." };
    }

    await run(
      `UPDATE senhas
       SET estado = 'CHAMADA',
           guiche = ?,
           chamadas = 1,
           primeira_chamada_em = ?,
           ultima_chamada_em = ?
       WHERE id = ?`,
      [guicheLimpo, agoraIso, agoraIso, proxima.id]
    );

    await run("COMMIT");

    const atualizada = await get(`SELECT * FROM senhas WHERE id = ?`, [proxima.id]);
    const senhaMap = mapearSenha(atualizada);
    return {
      senha: senhaMap,
      audio: `Senha ${senhaMap.numero}, dirigir-se ao ${senhaMap.guiche}.`
    };
  } catch (err) {
    await run("ROLLBACK");
    throw err;
  }
}

async function chamarNovamente(id) {
  const senhaId = Number(id);
  const row = await get(`SELECT * FROM senhas WHERE id = ?`, [senhaId]);
  if (!row) {
    return { erro: "Senha não encontrada." };
  }

  if (row.estado === "ATENDIDA" || row.estado === "NÃO_COMPARECEU" || row.estado === "EM_ATENDIMENTO") {
    return { erro: `Não é possível chamar novamente uma senha no estado ${row.estado}.` };
  }

  const agoraIso = new Date().toISOString();
  const novaContagem = (row.chamadas || 0) + 1;

  if (novaContagem <= 2) {
    await run(
      `UPDATE senhas
       SET estado = 'CHAMADA_NOVAMENTE',
           chamadas = ?,
           segunda_chamada_em = ?,
           ultima_chamada_em = ?
       WHERE id = ?`,
      [novaContagem, agoraIso, agoraIso, senhaId]
    );
    const atualizada = await get(`SELECT * FROM senhas WHERE id = ?`, [senhaId]);
    const senhaMap = mapearSenha(atualizada);
    return {
      senha: senhaMap,
      audio: `Atenção: senha ${senhaMap.numero}, comparecer ao ${senhaMap.guiche || "guichê"}.`
    };
  }

  await run(
    `UPDATE senhas
     SET estado = 'NÃO_COMPARECEU',
         chamadas = ?,
         ultima_chamada_em = ?
     WHERE id = ?`,
    [novaContagem, agoraIso, senhaId]
  );

  const atualizada = await get(`SELECT * FROM senhas WHERE id = ?`, [senhaId]);
  return {
    senha: mapearSenha(atualizada),
    audio: `Senha ${row.numero} marcada como não compareceu após limite de chamadas.`
  };
}

async function iniciarAtendimento(id, guiche) {
  const senhaId = Number(id);
  const row = await get(`SELECT * FROM senhas WHERE id = ?`, [senhaId]);
  if (!row) {
    return { erro: "Senha não encontrada.", status: 404 };
  }

  if (!["CHAMADA", "CHAMADA_NOVAMENTE"].includes(row.estado)) {
    return {
      erro: `Apenas senhas chamadas podem iniciar atendimento (estado atual: ${row.estado}).`,
      status: 400
    };
  }

  const agoraIso = new Date().toISOString();
  const guicheFinal = String(guiche || row.guiche || "Guichê 01").trim();

  await run(
    `UPDATE senhas
     SET estado = 'EM_ATENDIMENTO',
         guiche = ?,
         iniciado_em = COALESCE(iniciado_em, ?)
     WHERE id = ?`,
    [guicheFinal, agoraIso, senhaId]
  );

  const atualizada = await get(`SELECT * FROM senhas WHERE id = ?`, [senhaId]);
  return { senha: mapearSenha(atualizada) };
}

async function finalizarAtendimento(id) {
  const senhaId = Number(id);
  const row = await get(`SELECT * FROM senhas WHERE id = ?`, [senhaId]);
  if (!row) {
    return { erro: "Senha não encontrada.", status: 404 };
  }

  if (row.estado !== "EM_ATENDIMENTO") {
    return {
      erro: `Apenas senhas em atendimento podem ser finalizadas (estado atual: ${row.estado}).`,
      status: 400
    };
  }

  const agora = new Date();
  const agoraIso = agora.toISOString();
  const baseInicio = row.iniciado_em ? new Date(row.iniciado_em) : agora;
  const duracaoSegundos = Math.max(0, Math.round((agora - baseInicio) / 1000));

  await run(
    `UPDATE senhas
     SET estado = 'ATENDIDA',
         atendido_em = ?,
         duracao_segundos = ?
     WHERE id = ?`,
    [agoraIso, duracaoSegundos, senhaId]
  );

  const atualizada = await get(`SELECT * FROM senhas WHERE id = ?`, [senhaId]);
  return { senha: mapearSenha(atualizada) };
}

async function painelUltimasCinco() {
  const rows = await all(
    `SELECT * FROM senhas
     WHERE ultima_chamada_em IS NOT NULL
     ORDER BY ultima_chamada_em DESC, id DESC
     LIMIT 5`
  );
  return rows.map(mapearSenha);
}

module.exports = {
  emitirSenha,
  chamarProxima,
  chamarNovamente,
  iniciarAtendimento,
  finalizarAtendimento,
  painelUltimasCinco
};