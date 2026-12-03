# nassauTickets 

Sistema completo de gerenciamento de filas e atendimento ao público, desenvolvido com arquitetura cliente-servidor para emissão de senhas, operação de guichês, painel de chamadas em tempo real e relatórios administrativos.

---

## Funcionalidades

* **Autoatendimento / Emissão de Senhas (`/home`):**
  * Emissão de senhas nas categorias **Geral (`SG`)**, **Preferencial (`SP`)** e **Exames / Especial (`SE`)**.
  * Geração automática de numeração sequencial por data e tipo, com exibição imediata do comprovante e status de conexão com o servidor.
* **Atendimento & Painel de Chamadas (`/atendimento`):**
  * Seleção de guichê ativo (`Guichê 01`, `Guichê 02`, `Guichê 03` ou personalizado).
  * Chamada automática da próxima senha respeitando a ordem de chegada e a alternância de prioridade (`SP` alternando com `SE` e `SG`).
  * Fluxo completo de estado da senha: **Chamar Próxima**, **Chamar Novamente**, **Iniciar Atendimento** e **Finalizar Atendimento** (com cálculo automático da duração).
  * Painel em tempo real exibindo as últimas senhas chamadas e seus respectivos guichês.
* **Gestão & Relatórios (`/gestao`):**
  * Autenticação por matrícula e senha para perfis de **Atendente** e **Gestor**.
  * Relatório diário consolidado (com filtro opcional por data `AAAA-MM-DD`) exibindo totais de senhas emitidas, aguardando, em atendimento, atendidas, não comparecimentos, tempo médio de atendimento e distribuição por categoria (`SP`, `SE`, `SG`).

---

## Tecnologias Utilizadas

* **Frontend (Mobile / Web):** Angular (Standalone Components & Signals) + Ionic Framework + TypeScript
* **Backend (API REST):** Node.js + Express
* **Banco de Dados:** SQLite (`better-sqlite3`)

---

## Estrutura do Projeto

```text
nassauTickets_/
├── backend/
│   ├── data/                  # Banco SQLite local (gerado automaticamente)
│   └── src/
│       ├── config/            # Configuração e inicialização do banco (db.js)
│       ├── controllers/       # Controladores HTTP (fila, gestão, etc.)
│       ├── routes/            # Definição das rotas da API
│       └── services/          # Regras de negócio da fila e relatórios
└── mobile/
    └── src/
        └── app/
            ├── home/          # Tela de emissão de senhas
            ├── atendimento/   # Controle de guichê e painel de chamadas
            ├── gestao/        # Login administrativo e relatório diário
            └── services/      # Integração HTTP com a API (ApiService)

## Membros

| Nome | Matrícula | Papel |
| :--- | :--- | :--- |
| Isabelle Amorim Rodrigues | 01796342 | Scrum Master, Documentador, Desenvolvedor e Testador |