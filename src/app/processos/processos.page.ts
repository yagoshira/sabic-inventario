import { Component, OnInit } from '@angular/core';
import { NavigationExtras, Router } from '@angular/router';
import { AlertController, LoadingController } from '@ionic/angular';
import { ProcessesResponse } from '../backend/models/responses/ProcessesResponse';
import { UserResponse } from '../backend/models/responses/UserResponse';
import { ControlService } from '../backend/services/control/control.service';
import { SharedDataService } from '../backend/services/shared/shared-data.service';
import { saveAs } from 'file-saver'
import { ModalController } from '@ionic/angular';
import { ImportModalPage } from '../import-modal/import-modal.page';

@Component({
  selector: 'app-processos',
  templateUrl: './processos.page.html',
  styleUrls: ['./processos.page.scss'],
})
export class ProcessosPage implements OnInit {
  backupProcessesList: Array<ProcessesResponse>;
  processesList: Array<ProcessesResponse>;
  user: UserResponse;
  loading: any = null;
  delete: boolean;
  enviar: boolean;
  isLoading = false;
  unidade: any;
  local: string;
  prioridade: any;
  lacre: any;
  observacao: any;
  data_evento: any;
  constructor(
    private controlService: ControlService,
    private router: Router,
    private sharedDataService: SharedDataService,
    private alertController: AlertController,
    private loadingCtrl: LoadingController,
    private modalController: ModalController
  ) {
    this.user = this.sharedDataService.getUser();
  }

  ngOnInit() { }

  ionViewDidEnter() {
    this.getProcesses();
  }

  ionViewWillEnter() {
    this.unidade = localStorage.getItem('unidade');
    console.log('unidade' , this.unidade)
  }

  async presentAlertConfirm() {
    const alert = await this.alertController.create({
      header: 'Certeza que deseja deletar?',
      buttons: [
        {
          text: 'Ok',
          handler: (data) => {
            this.delete = true;
          }
        }, {
          text: 'Cancelar',
          role: 'cancelar',
          handler: (data) => {
            this.delete = false;
          }
        }
      ]
    });

    await alert.present();
    const { role } = await alert.onDidDismiss();
  }
  async emailAlertConfirm() {
    const alert = await this.alertController.create({
      header: 'Deseja enviar Status de todos os processos?',
      buttons: [
        {
          text: 'Ok',
          handler: (data) => {
            this.enviar = true;
          }
        }, {
          text: 'Cancelar',
          role: 'cancelar',
          handler: (data) => {
            this.enviar = false;
          }
        }
      ]
    });

    await alert.present();
    const { role } = await alert.onDidDismiss();
  }

  async presentLoading() {
    this.loading = await this.loadingCtrl.create({
      message: 'Gerando Etiqueta'
    });
    await this.loading.present();
  }
  async presentLoadingEmail() {
    this.loading = await this.loadingCtrl.create({
      message: 'Enviado Email'
    });
    await this.loading.present();
  }

  async deleteProcess(event, id) {
    event.stopPropagation()
    await this.presentAlertConfirm()

    if (this.delete == true) {
      console.log(id)
      await this.controlService.deleteProcess(this.unidade, id)
      this.getProcesses()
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


  goToStatus(process: ProcessesResponse) {
    if (process.status === 'UTILIZADO' || process.status === 'INUTILIZADO') {
      this.presentAlert('Erro', 'Esse lacre não está mais disponivel!')
    }
    else {
    let navigationExtras: NavigationExtras = {
      state: { data: process },
      replaceUrl: true,
    };

    this.router.navigate(['status'], navigationExtras);
  }
  }

  goToEmail(event, pinf) {
    event.stopPropagation()
    let navigationExtras: NavigationExtras = {
      state: {
        pinf: pinf
      }
    }
    this.router.navigate(['envio-email'], navigationExtras);
  }

  getEmailAll(event, int: number) {
    event.stopPropagation()
    let navigationExtras: NavigationExtras = {
      state: {
        pinf: int
      }
    }
    this.router.navigate(['envio-email'], navigationExtras);
  }
  sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  async sendEmailAll(event) {
    event.stopPropagation()
    await this.emailAlertConfirm()

    if (this.enviar == true) {
      var response = await this.controlService.sendEmail(this.unidade, '');
    }
    if (response == 'SUCCESS') {
      this.presentAlert('Secesso', 'Email enviado!')
    } else if (response == 'ERROR') {
      this.presentAlert('Erro', 'Erro ao enviar!')
    }
  }


  async getLabel(event, pinf) {
    event.stopPropagation()

    await this.presentLoading()
    var response = await this.controlService.getLabel(this.unidade, pinf);
    await this.loading.dismiss()

    saveAs(response, pinf + '.pdf')
  }

  logout() {
    let navigationExtras: NavigationExtras = {
      replaceUrl: true,
    };

    this.router.navigate(['home'], navigationExtras);
  }

  async getProcesses() {
    this.isLoading = true;
    this.processesList = await this.controlService.getProcessos(this.unidade);
    this.backupProcessesList = this.processesList;
    this.isLoading = false;
  }

  filterList(event) {
    this.processesList = this.backupProcessesList;
    const val = event.target.value.toLowerCase();

    if (val && val.trim() !== '') {
      this.processesList = this.processesList.filter((term) => {
        return (
          term.lacre.indexOf(val.trim()) > -1
        );
      });
    }
  }

  goToprocessos_cad() {
    event.stopPropagation()
    let navigationExtras: NavigationExtras = {

    }
    this.router.navigate(['processos-cad'], navigationExtras);
  }

  goToEdit(ev: Object) {
    event.stopPropagation()
    let navigationExtras: NavigationExtras = {
      state: {
        dados: ev
      }
    }
    this.router.navigate(['processos-cad'], navigationExtras);
  }

  async gotoHome() {
    this.router.navigate(['home']);
  }

  async openImportModal() {
    const modal = await this.modalController.create({
      component: ImportModalPage,
      cssClass: 'import-modal'
    });
    return await modal.present();
  }
}
