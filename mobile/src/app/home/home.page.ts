import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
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
  IonText,
  IonSpinner,
  IonIcon,
  IonBadge,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import {
  ticketOutline,
  checkmarkCircleOutline,
  personOutline,
  accessibilityOutline,
  medkitOutline,
  refreshOutline,
  alertCircleOutline,
} from 'ionicons/icons';
import { ApiService, RespostaSenha, TipoSenha } from '../services/api.service';

interface OpcaoAtendimento {
  valor: TipoSenha;
  titulo: string;
  descricao: string;
  icone: string;
}

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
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
    IonText,
    IonSpinner,
    IonIcon,
    IonBadge,
  ],
})
export class HomePage implements OnInit {
  private apiService = inject(ApiService);

  statusConexao = signal('Verificando conexão...');
  sistemaOnline = signal<boolean>(false);
  tipoSelecionado = signal<TipoSenha>('SG');
  senhaGerada = signal<RespostaSenha | null>(null);
  erroEmissao = signal<string>('');
  carregando = signal<boolean>(false);

  readonly opcoesAtendimento: OpcaoAtendimento[] = [
    {
      valor: 'SG',
      titulo: 'Geral (SG)',
      descricao: 'Atendimento comum e informações',
      icone: 'person-outline',
    },
    {
      valor: 'SP',
      titulo: 'Preferencial (SP)',
      descricao: 'Idosos, gestantes, PCD e lactantes',
      icone: 'accessibility-outline',
    },
    {
      valor: 'SE',
      titulo: 'Exames / Especial (SE)',
      descricao: 'Retirada de exames e procedimentos',
      icone: 'medkit-outline',
    },
  ];

  constructor() {
    addIcons({
      ticketOutline,
      checkmarkCircleOutline,
      personOutline,
      accessibilityOutline,
      medkitOutline,
      refreshOutline,
      alertCircleOutline,
    });
  }

  ngOnInit() {
    this.apiService.checkHealth().subscribe({
      next: (res) => {
        this.sistemaOnline.set(true);
        this.statusConexao.set(`${res.sistema} (${res.status})`);
      },
      error: () => {
        this.sistemaOnline.set(false);
        this.statusConexao.set('Backend offline');
      },
    });
  }

  selecionarTipo(tipo: TipoSenha) {
    this.tipoSelecionado.set(tipo);
    this.erroEmissao.set('');
  }

  retirarSenha() {
    this.erroEmissao.set('');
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

  limparSenha() {
    this.senhaGerada.set(null);
    this.erroEmissao.set('');
  }

  formatarHora(isoString?: string): string {
    if (!isoString) return '';
    return new Date(isoString).toLocaleTimeString('pt-BR', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  }
}