import { Component, OnDestroy, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import {
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardSubtitle,
  IonCardContent,
  IonButton,
  IonButtons,
  IonIcon,
  IonBadge,
  IonSpinner,
  IonItem,
  IonLabel,
  IonInput,
  IonList,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import {
  megaphoneOutline,
  playOutline,
  checkmarkDoneOutline,
  refreshOutline,
  tvOutline,
  ticketOutline,
  alertCircleOutline,
  volumeHighOutline,
} from 'ionicons/icons';
import { ApiService, RespostaSenha } from '../services/api.service';

@Component({
  selector: 'app-atendimento',
  templateUrl: './atendimento.page.html',
  styleUrls: ['./atendimento.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterLink,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardSubtitle,
    IonCardContent,
    IonButton,
    IonButtons,
    IonIcon,
    IonBadge,
    IonSpinner,
    IonItem,
    IonLabel,
    IonInput,
    IonList,
  ],
})
export class AtendimentoPage implements OnInit, OnDestroy {
  private apiService = inject(ApiService);
  private intervaloPainel: ReturnType<typeof setInterval> | null = null;

  guiche = signal<string>('Guichê 01');
  senhaAtiva = signal<RespostaSenha | null>(null);
  ultimasSenhas = signal<RespostaSenha[]>([]);
  mensagemAudio = signal<string>('');
  mensagemErro = signal<string>('');
  carregando = signal<boolean>(false);

  constructor() {
    addIcons({
      megaphoneOutline,
      playOutline,
      checkmarkDoneOutline,
      refreshOutline,
      tvOutline,
      ticketOutline,
      alertCircleOutline,
      volumeHighOutline,
    });
  }

  ngOnInit() {
    this.carregarPainel();
    this.intervaloPainel = setInterval(() => {
      this.carregarPainel();
    }, 5000);
  }

  ngOnDestroy() {
    if (this.intervaloPainel) {
      clearInterval(this.intervaloPainel);
    }
  }

  carregarPainel() {
    this.apiService.obterPainel().subscribe({
      next: (res) => {
        this.ultimasSenhas.set(res.ultimasSenhas || []);
      },
      error: () => {
        // Mantém a última lista conhecida em falhas transitórias de rede
      },
    });
  }

  chamarProxima() {
    const guicheAtual = this.guiche().trim();
    if (!guicheAtual) {
      this.mensagemErro.set('Informe o nome ou número do guichê.');
      return;
    }

    this.limparFeedback();
    this.carregando.set(true);

    this.apiService.chamarProxima(guicheAtual).subscribe({
      next: (res) => {
        this.senhaAtiva.set(res.senha);
        this.mensagemAudio.set(res.audio || '');
        this.carregando.set(false);
        this.carregarPainel();
      },
      error: (err) => {
        this.mensagemErro.set(err?.error?.erro || 'Não foi possível chamar a próxima senha.');
        this.carregando.set(false);
      },
    });
  }

  chamarNovamente() {
    const atual = this.senhaAtiva();
    if (!atual) return;

    this.limparFeedback();
    this.carregando.set(true);

    this.apiService.chamarNovamente(atual.id).subscribe({
      next: (res) => {
        this.senhaAtiva.set(res.senha);
        this.mensagemAudio.set(res.audio || '');
        this.carregando.set(false);
        this.carregarPainel();
      },
      error: (err) => {
        this.mensagemErro.set(err?.error?.erro || 'Não foi possível chamar novamente.');
        this.carregando.set(false);
      },
    });
  }

  iniciarAtendimento() {
    const atual = this.senhaAtiva();
    if (!atual) return;

    this.limparFeedback();
    this.carregando.set(true);

    this.apiService.iniciarAtendimento(atual.id, this.guiche().trim()).subscribe({
      next: (res) => {
        this.senhaAtiva.set(res.senha);
        this.carregando.set(false);
        this.carregarPainel();
      },
      error: (err) => {
        this.mensagemErro.set(err?.error?.erro || 'Não foi possível iniciar o atendimento.');
        this.carregando.set(false);
      },
    });
  }

  finalizarAtendimento() {
    const atual = this.senhaAtiva();
    if (!atual) return;

    this.limparFeedback();
    this.carregando.set(true);

    this.apiService.finalizarAtendimento(atual.id).subscribe({
      next: (res) => {
        this.senhaAtiva.set(res.senha);
        this.carregando.set(false);
        this.carregarPainel();
      },
      error: (err) => {
        this.mensagemErro.set(err?.error?.erro || 'Não foi possível finalizar o atendimento.');
        this.carregando.set(false);
      },
    });
  }

  private limparFeedback() {
    this.mensagemErro.set('');
    this.mensagemAudio.set('');
  }
}