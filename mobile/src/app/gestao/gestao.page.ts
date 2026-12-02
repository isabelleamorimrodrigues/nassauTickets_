import { Component, inject, signal } from '@angular/core';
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
  lockClosedOutline,
  logInOutline,
  logOutOutline,
  statsChartOutline,
  refreshOutline,
  ticketOutline,
  alertCircleOutline,
  personCircleOutline,
} from 'ionicons/icons';
import { ApiService, RelatorioDiario, UsuarioLogado } from '../services/api.service';

@Component({
  selector: 'app-gestao',
  templateUrl: './gestao.page.html',
  styleUrls: ['./gestao.page.scss'],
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
export class GestaoPage {
  private apiService = inject(ApiService);

  matricula = signal<string>('GES01');
  senha = signal<string>('123');
  dataFiltro = signal<string>('');
  usuario = signal<UsuarioLogado | null>(null);
  relatorio = signal<RelatorioDiario | null>(null);
  erro = signal<string>('');
  carregando = signal<boolean>(false);

  constructor() {
    addIcons({
      lockClosedOutline,
      logInOutline,
      logOutOutline,
      statsChartOutline,
      refreshOutline,
      ticketOutline,
      alertCircleOutline,
      personCircleOutline,
    });
  }

  entrar() {
    const mat = this.matricula().trim();
    const sen = this.senha().trim();

    if (!mat || !sen) {
      this.erro.set('Informe matrícula e senha.');
      return;
    }

    this.erro.set('');
    this.carregando.set(true);

    this.apiService.login(mat, sen).subscribe({
      next: (res) => {
        this.usuario.set(res.usuario);
        this.carregando.set(false);
        this.carregarRelatorio();
      },
      error: (err) => {
        this.erro.set(err?.error?.erro || 'Matrícula ou senha inválida.');
        this.carregando.set(false);
      },
    });
  }

  sair() {
    this.usuario.set(null);
    this.relatorio.set(null);
    this.erro.set('');
  }

  carregarRelatorio() {
    this.erro.set('');
    this.carregando.set(true);

    const data = this.dataFiltro().trim() || undefined;

    this.apiService.obterRelatorioDiario(data).subscribe({
      next: (res) => {
        this.relatorio.set(res);
        this.carregando.set(false);
      },
      error: (err) => {
        this.erro.set(err?.error?.erro || 'Não foi possível carregar o relatório.');
        this.carregando.set(false);
      },
    });
  }
}