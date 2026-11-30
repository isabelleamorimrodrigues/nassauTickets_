require("dotenv").config();
const app = require("./app");
const { inicializarBanco } = require("./config/db");

const PORT = process.env.PORT || 3001;

async function iniciarServidor() {
  try {
    await inicializarBanco();
    app.listen(PORT, () => {
      console.log(`Servidor nassauTickets rodando na porta ${PORT}`);
    });
  } catch (erro) {
    console.error("Erro ao iniciar o servidor com SQLite:", erro.message);
    process.exit(1);
  }
}

iniciarServidor();