import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardContent,
  IonItem,
  IonLabel,
  IonSelect,
  IonSelectOption,
  IonButton,
  IonText,
  IonSpinner,
} from '@ionic/angular';
import { ApiService, RespostaSenha, TipoSenha } from '../services/api.service';

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardContent,
    IonItem,
    IonLabel,
    IonSelect,
    IonSelectOption,
    IonButton,
    IonText,
    IonSpinner,
  ],
})
export class HomePage implements OnInit {
  private apiService = inject(ApiService);

  statusConexao = signal('Verificando conexão...');
  tipoSelecionado = signal<TipoSenha>('SG');
  senhaGerada = signal<RespostaSenha | null>(null);
  erroEmissao = signal<string>('');
  carregando = signal<boolean>(false);

  ngOnInit() {
    this.apiService.checkHealth().subscribe({
      next: (res) => {
        this.statusConexao.set(`Conectado com sucesso: ${res.sistema} (${res.status})`);
      },
      error: () => {
        this.statusConexao.set('Falha ao conectar com o backend');
      },
    });
  }

  retirarSenha() {
    this.erroEmissao.set('');
    this.senhaGerada.set(null);
    this.carregando.set(true);

    this.apiService.emitirSenha({ tipo: this.tipoSelecionado() }).subscribe({
      next: (senha) => {
        this.senhaGerada.set(senha);
        this.carregando.set(false);
      },
      error: (err) => {
        const mensagemBackend = err?.error?.erro;
        this.erroEmissao.set(mensagemBackend || 'Não foi possível emitir a senha.');
        this.carregando.set(false);
      },
    });
  }
}