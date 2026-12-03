# nassauTickets

Sistema completo de gerenciamento de filas e atendimento ao público, desenvolvido com arquitetura cliente-servidor para emissão de senhas, operação de guichês, painel de chamadas em tempo real e relatórios administrativos.

---

## Sumário

- [Pitch do projeto](#pitch-do-projeto)
- [Funcionalidades](#funcionalidades)
- [Tecnologias utilizadas](#tecnologias-utilizadas)
- [Estrutura do projeto](#estrutura-do-projeto)
- [Como executar](#como-executar)
- [Membros](#membros)

---

## Pitch do projeto

Assista à apresentação do projeto: [pitch-nassautickets.mp4.MOV](pitch-nassautickets.mp4.MOV)

> O vídeo está na raiz do repositório. Ao abrir o link no GitHub, o arquivo pode ser reproduzido ou baixado.

---

## Funcionalidades

### Autoatendimento e emissão de senhas (`/home`)

- Emissão de senhas nas categorias **Geral (`SG`)**, **Preferencial (`SP`)** e **Exames / Especial (`SE`)**.
- Geração automática de numeração sequencial por data e tipo.
- Exibição imediata do comprovante e do status de conexão com o servidor.

### Atendimento e painel de chamadas (`/atendimento`)

- Seleção de guichê ativo (`Guichê 01`, `Guichê 02`, `Guichê 03` ou personalizado).
- Chamada automática da próxima senha, respeitando a ordem de chegada e a alternância de prioridade (`SP` alternando com `SE` e `SG`).
- Fluxo completo de estado da senha: **Chamar Próxima**, **Chamar Novamente**, **Iniciar Atendimento** e **Finalizar Atendimento** (com cálculo automático da duração).
- Painel em tempo real exibindo as últimas senhas chamadas e seus respectivos guichês.

### Gestão e relatórios (`/gestao`)

- Autenticação por matrícula e senha para os perfis de **Atendente** e **Gestor**.
- Relatório diário consolidado, com filtro opcional por data (`AAAA-MM-DD`), exibindo:
  - total de senhas emitidas, aguardando, em atendimento e atendidas;
  - não comparecimentos;
  - tempo médio de atendimento;
  - distribuição por categoria (`SP`, `SE`, `SG`).

---

## Tecnologias utilizadas

| Camada | Tecnologias |
| :--- | :--- |
| Mobile / Web | Angular (Standalone Components e Signals), Ionic Framework e TypeScript |
| Interface web | React e Vite |
| Backend (API REST) | Node.js e Express |
| Banco de dados | SQLite (`better-sqlite3`) |

---

## Estrutura do projeto

```text
nassauTickets_/
├── backend/
│   ├── data/                  # Banco SQLite local (gerado automaticamente)
│   └── src/
│       ├── config/            # Configuração e inicialização do banco (db.js)
│       ├── controllers/       # Controladores HTTP (fila, gestão, etc.)
│       ├── routes/            # Definição das rotas da API
│       └── services/          # Regras de negócio da fila e relatórios
├── frontend/                  # Interface web (React + Vite)
├── mobile/
│   └── src/
│       └── app/
│           ├── home/          # Tela de emissão de senhas
│           ├── atendimento/   # Controle de guichê e painel de chamadas
│           ├── gestao/        # Login administrativo e relatório diário
│           └── services/      # Integração HTTP com a API (ApiService)
├── docs/                      # Documentação (requisitos, MER, UML, mockups, identidade visual)
└── pitch-nassautickets.mp4.MOV  # Vídeo de apresentação do projeto
```

---

## Como executar

Pré-requisito: [Node.js](https://nodejs.org/) instalado.

### 1. Backend (API)

```bash
cd backend
npm install
npm start
```

Copie o arquivo `.env.example` para `.env` e ajuste as variáveis, se necessário. O banco SQLite é criado automaticamente na primeira execução.

### 2. Aplicativo mobile (Ionic / Angular)

Em outro terminal:

```bash
cd mobile
npm install
npm start
```

### 3. Interface web (React / Vite)

Em outro terminal:

```bash
cd frontend
npm install
npm run dev
```

---

## Membros

| Nome | Matrícula | Papel |
| :--- | :--- | :--- |
| Isabelle Amorim Rodrigues | 01796342 | Scrum Master, Documentador, Desenvolvedor e Testador |
| Wallacy Ferreira de Oliveira | 01810568 | Testador | Documentador