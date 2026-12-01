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
  emitida_em: string;
  data_referencia?: string;
  [chave: string]: unknown;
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
}