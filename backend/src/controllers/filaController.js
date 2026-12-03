const filaService = require("../services/filaService");

async function emitir(req, res) {
  const { tipo } = req.body;
  const resultado = await filaService.emitirSenha(tipo);

  if (resultado.erro) {
    return res.status(400).json({ erro: resultado.erro });
  }

  return res.status(201).json(resultado.senha);
}

async function chamarProxima(req, res) {
  const { guiche } = req.body;
  const resultado = await filaService.chamarProxima(guiche);

  if (resultado.erro) {
    return res.status(400).json({ erro: resultado.erro });
  }

  return res.status(200).json(resultado);
}

async function chamarNovamente(req, res) {
  const { id } = req.params;
  const resultado = await filaService.chamarNovamente(id);

  if (resultado.erro) {
    return res.status(400).json({ erro: resultado.erro });
  }

  return res.status(200).json(resultado);
}

async function iniciar(req, res) {
  const { id } = req.params;
  const { guiche } = req.body || {};
  const resultado = await filaService.iniciarAtendimento(id, guiche);

  if (resultado.erro) {
    return res.status(resultado.status || 400).json({ erro: resultado.erro });
  }

  return res.status(200).json(resultado);
}

async function finalizar(req, res) {
  const { id } = req.params;
  const resultado = await filaService.finalizarAtendimento(id);

  if (resultado.erro) {
    return res.status(resultado.status || 400).json({ erro: resultado.erro });
  }

  return res.status(200).json(resultado);
}

async function painel(req, res) {
  const ultimasSenhas = await filaService.painelUltimasCinco();
  return res.status(200).json({ ultimasSenhas });
}

module.exports = {
  emitir,
  chamarProxima,
  chamarNovamente,
  iniciar,
  finalizar,
  painel
};