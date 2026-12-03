const authRelatorioService = require("../services/authRelatorioService");

async function login(req, res) {
  const { matricula, senha } = req.body || {};
  const resultado = await authRelatorioService.autenticar(matricula, senha);

  if (resultado.erro) {
    return res.status(401).json({ erro: resultado.erro });
  }

  return res.status(200).json(resultado);
}

async function usuarios(req, res) {
  return res.status(200).json({ usuarios: [] });
}

async function relatorioDiario(req, res) {
  const { data } = req.query;
  const resumo = await authRelatorioService.resumoDiario(data);
  return res.status(200).json(resumo);
}

async function auditoria(req, res) {
  return res.status(200).json({ registros: [] });
}

module.exports = {
  login,
  usuarios,
  relatorioDiario,
  auditoria
};