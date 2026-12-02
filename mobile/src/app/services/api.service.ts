import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';

export type TipoSenha = 'SG' | 'SP' | 'SE';

export interface DadosNovaSenha {
  tipo: TipoSenha;
}

export interface RespostaSenha {
  id: number;
  numero: string;
  tipo: TipoSenha;
  estado: string;
  guiche?: string | null;
  chamadas?: number;
  emitida_em?: string;
  emitidaEm?: string;
  ultimaChamadaEm?: string | null;
  iniciadoEm?: string | null;
  atendidoEm?: string | null;
  duracaoSegundos?: number | null;
  data_referencia?: string;
  dataReferencia?: string;
  [chave: string]: unknown;
}

export interface RespostaChamada {
  senha: RespostaSenha;
  audio?: string;
}

export interface UsuarioLogado {
  id: number;
  matricula: string;
  nome: string;
  perfil: string;
}

export interface RelatorioDiario {
  dataReferencia: string;
  totalEmitidas: number;
  aguardando: number;
  emAtendimento: number;
  atendidas: number;
  naoCompareceu: number;
  tempoMedioSegundos: number;
  porTipo: {
    SP: number;
    SE: number;
    SG: number;
  };
  senhas: RespostaSenha[];
}

@Injectable({
  providedIn: 'root',
})
export class ApiService {
  private http = inject(HttpClient);
  private readonly baseUrl = 'http://localhost:3001/api';

  checkHealth() {
    return this.http.get<{ status: string; sistema: string }>(`${this.baseUrl}/health`);
  }

  emitirSenha(dados: DadosNovaSenha) {
    return this.http.post<RespostaSenha>(`${this.baseUrl}/senhas`, dados);
  }

  chamarProxima(guiche: string) {
    return this.http.post<RespostaChamada>(`${this.baseUrl}/fila/chamar-proxima`, { guiche });
  }

  chamarNovamente(id: number) {
    return this.http.post<RespostaChamada>(`${this.baseUrl}/fila/senhas/${id}/chamar-novamente`, {});
  }

  iniciarAtendimento(id: number, guiche: string) {
    return this.http.post<{ senha: RespostaSenha }>(`${this.baseUrl}/fila/senhas/${id}/iniciar`, { guiche });
  }

  finalizarAtendimento(id: number) {
    return this.http.post<{ senha: RespostaSenha }>(`${this.baseUrl}/fila/senhas/${id}/finalizar`, {});
  }

  obterPainel() {
    return this.http.get<{ ultimasSenhas: RespostaSenha[] }>(`${this.baseUrl}/painel`);
  }

  login(matricula: string, senha: string) {
    return this.http.post<{ usuario: UsuarioLogado }>(`${this.baseUrl}/auth/login`, {
      matricula,
      senha,
    });
  }

  obterRelatorioDiario(data?: string) {
    const query = data ? `?data=${encodeURIComponent(data)}` : '';
    return this.http.get<RelatorioDiario>(`${this.baseUrl}/gestao/relatorios/diario${query}`);
  }
}