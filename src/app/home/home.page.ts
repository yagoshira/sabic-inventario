import { Component, OnInit } from '@angular/core';
import { NavigationExtras, Router } from '@angular/router';
import { AlertController, LoadingController, ToastController } from '@ionic/angular';
import { ProcessesResponse } from '../backend/models/responses/ProcessesResponse';
import { UserResponse } from '../backend/models/responses/UserResponse';
import { ControlService } from '../backend/services/control/control.service';
import { SharedDataService } from '../backend/services/shared/shared-data.service';
import { saveAs } from 'file-saver'
import { ModalController } from '@ionic/angular';
import { ImportModalPage } from '../import-modal/import-modal.page';


interface Position {
  id: string;
  storageBin: string;
  isEmpty: boolean;
  material?: string;
}

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
})
export class HomePage {

   constructor(
              private controlService: ControlService,
              private router: Router,
              private sharedDataService: SharedDataService,
              private alertController: AlertController,
              private loadingCtrl: LoadingController,
              private modalController: ModalController,
              private toastCtrl: ToastController
   ) {}


  posicoes: any[] = [];
  posicaoAtualIndex: number = 0;
  posicaoAtual: any = null;
  observacao: string = '';
  carregando: boolean = true;



 async ngOnInit() {
    await this.carregarPosicoes();
  }

  async carregarPosicoes() {
    this.carregando = true;
    try {
      const resultado: any = await this.controlService.getPosicoes();
      this.posicoes = resultado.filter((p: any) => !p.status); // Exibir apenas as que ainda não foram verificadas
      if (this.posicoes.length > 0) {
        this.posicaoAtualIndex = 0;
        this.posicaoAtual = this.posicoes[this.posicaoAtualIndex];
      } else {
        this.posicaoAtual = null;
      }
    } catch (err) {
      console.error('Erro ao carregar posições', err);
    }
    this.carregando = false;
  }

  async marcar(status: string) {
    let observacaoFinal = this.observacao;

    // Se status for OCUPADA e não houver observação, alertar
    if (status === 'OCUPADA' && !observacaoFinal.trim()) {
      const alert = await this.alertController.create({
        header: 'Observação obrigatória',
        message: 'Por favor, preencha a observação para posições ocupadas.',
        buttons: ['OK']
      });
      await alert.present();
      return;
    }

    const posicaoId = this.posicaoAtual.posicao || this.posicaoAtual;


    try {
      await this.controlService.atualizarPosicao(posicaoId, status, observacaoFinal);
      await this.exibirToast('Posição atualizada com sucesso!');
      this.proximaPosicao();
    } catch (err) {
      console.error('Erro ao atualizar posição', err);
      await this.exibirToast('Erro ao atualizar posição.');
    }
  }

  proximaPosicao() {
    this.observacao = '';
    this.posicaoAtualIndex++;
    if (this.posicaoAtualIndex < this.posicoes.length) {
      this.posicaoAtual = this.posicoes[this.posicaoAtualIndex];
    } else {
      this.posicaoAtual = null;
    }
  }

  async exibirToast(mensagem: string) {
    const toast = await this.toastCtrl.create({
      message: mensagem,
      duration: 2000,
      color: 'success'
    });
    toast.present();
  }

async openImportModal() {
  const modal = await this.modalController.create({
    component: ImportModalPage,
    cssClass: 'import-modal'
  });
  await modal.present();

  // aqui você aguarda o modal ser fechado e pega o resultado
  const { data } = await modal.onDidDismiss();

  // executa sua função após fechar o modal
  await this.carregarPosicoes();

  // opcional: pode usar 'data' para algo, se quiser
}

  goToEmail(event) {
    event.stopPropagation()
    let navigationExtras: NavigationExtras = {
    }
    this.router.navigate(['envio-email'], navigationExtras);
  }

async sendEmailAll(event: Event) {
    event.stopPropagation();
    
    // Verifica o último horário de envio
    const lastSentStr = localStorage.getItem('lastEmailSent');
    const lastSent = lastSentStr ? parseInt(lastSentStr, 10) : null;
    const now = new Date().getTime();
    const tenMinutes = 10 * 60 * 1000; // 10 minutos em milissegundos
    
    // Se já foi enviado há menos de 10 minutos
    if (lastSent && (now - lastSent) < tenMinutes) {
        const remainingTime = Math.ceil((tenMinutes - (now - lastSent)) / (60 * 1000));
        this.presentAlert('Aguarde', `É necessario aguardar ${remainingTime} minutos para enviar outro email. `);
        return;
    }
    
    // Desativa o botão durante o processamento
    const button = event.target as HTMLButtonElement;
    button.disabled = true;
    const originalText = button.textContent;
    button.textContent = 'Enviando...';
    
    try {
        const response = await this.controlService.sendEmail();
        
        if (response == 'SUCCESS') {
            this.presentAlert('Sucesso', 'Email enviado!');
            // Armazena o horário do último envio bem-sucedido
            localStorage.setItem('lastEmailSent', now.toString());
        } else if (response == 'ERROR') {
            this.presentAlert('Erro', 'Erro ao enviar!');
        }
    } catch (error) {
        this.presentAlert('Erro', 'Falha na comunicação com o servidor');
    } finally {
        // Reativa o botão após o processamento
        button.disabled = false;
        if (originalText) {
            button.textContent = originalText;
        }
    }
}
    async presentAlert(title, body) {
    const alert = await this.alertController.create({
      header: title,
      message: body,
      buttons: ['OK'],
    });

    await alert.present();

    const { role } = await alert.onDidDismiss();
  }



}