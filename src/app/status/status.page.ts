import { LocationStrategy } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, NavigationExtras, Router } from '@angular/router';
import { AlertController, PopoverController } from '@ionic/angular';
import { ProcessesResponse } from '../backend/models/responses/ProcessesResponse';
import { UserResponse } from '../backend/models/responses/UserResponse';
import { ControlService } from '../backend/services/control/control.service';
import { SharedDataService } from '../backend/services/shared/shared-data.service';

@Component({
  selector: 'app-status',
  templateUrl: './status.page.html',
  styleUrls: ['./status.page.scss'],
})
export class StatusPage implements OnInit {
  process: ProcessesResponse
  status: String
  user: UserResponse
  observation: String
  unidade: any;

  constructor(
    private activatedRoute: ActivatedRoute,
    private router: Router,
    private location: LocationStrategy,
    private sharedDataService: SharedDataService,
    private controlService: ControlService,
    private alertController: AlertController,
    private popoverController: PopoverController
  ) {
    this.activatedRoute.queryParams.subscribe((params) => {
      if (this.router.getCurrentNavigation().extras.state) {
        this.process = this.router.getCurrentNavigation().extras.state.data;
        this.status = this.process.status
      }
    });

    this.user = this.sharedDataService.getUser()
  }

  ngOnInit() {
    this.unidade = localStorage.getItem('unidade');
    console.log(this.process.lacre)
    console.log(this.user)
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

  async receive() {

    var request = { lacre: this.process.lacre, user: this.user.usuario }

    await this.controlService.receive(this.unidade,request)
    this.sendEmail();
    let navigationExtra: NavigationExtras = {
      replaceUrl: true
    }

    this.process = null

    this.router.navigate(['processos'], navigationExtra)
  }

  async update() {

    if (this.status != 'ERRO') {

      var request = { lacre: this.process.lacre, status: this.status, user: this.user.usuario, observation: this.observation }
        {

        await this.controlService.updateStatus(this.unidade, request)

        this.sendEmail()
        await this.presentAlert('SUCESSO!', 'Status atualizado!')

        let navigationExtra: NavigationExtras = {
          replaceUrl: true
        }

        this.process = null

        this.router.navigate(['processos'], navigationExtra)

      }
    } else if (this.observation == null || this.observation == '') {
      this.presentAlert('AVISO!', 'Obrigatório preencher a observação quando o status for ERRO')

    } else {

      var request = { lacre: this.process.lacre, status: this.status, user: this.user.usuario, observation: this.observation }

      await this.controlService.updateStatus(this.unidade, request)

      this.sendEmail();

      let navigationExtra: NavigationExtras = {
        replaceUrl: true
      }
      this.process = null

      this.router.navigate(['processos'], navigationExtra)
    }
  }

  async sendEmail() {
    if (this.process != null) {
      var response = await this.controlService.sendEmail(this.unidade, this.process.lacre);
      if (response == 'SUCCESS') {
        this.presentAlert('Secesso', 'Email enviado com sucesso.')
      } else {
        this.presentAlert('Erro', 'Não foi possível enviar o(s) emails.')
      }
    }
  }

  async addObs() {
    var request = { lacre: this.process.lacre, status: 'PREVISTO', user: this.user.usuario, observation: this.observation }

    await this.controlService.updateStatus(this.unidade, request)
    this.sendEmail();
    await this.presentAlert('SUCESSO!', 'Observação adicionada com sucesso!')

    this.observation = null

    let navigationExtra: NavigationExtras = {
      replaceUrl: true
    }

    this.process = null

    this.router.navigate(['processos'], navigationExtra)
  }

  async gotoProcessos() {
    this.router.navigate(['processos']);
  }



  async confirmSelection() {
    if (this.status === 'UTILIZADO') {
        const alert = await this.alertController.create({
            header: 'Confirmação:',
            message: 'Deseja realmente UTILIZAR o Lacre?',
            buttons: [
                {
                    text: 'Cancelar',
                    role: 'cancel',
                    handler: () => {
                        console.log('Seleção cancelada');
                        this.status = '';
                    }
                },
                {
                    text: 'OK',
                    handler: () => {
                        console.log('Lacre foi UTILIZADO');
                        // Adicione aqui qualquer lógica adicional que deve ser executada ao confirmar a seleção de UTILIZADO
                    }
                }
            ]
        });
        await alert.present();
    }

    if (this.status === 'INUTILIZADO') {
        const alert = await this.alertController.create({
            header: 'Confirmação:',
            message: 'Deseja realmente INUTILIZAR o Lacre?',
            buttons: [
                {
                    text: 'Cancelar',
                    role: 'cancel',
                    handler: () => {
                        console.log('Seleção cancelada');
                        this.status = '';
                    }
                },
                {
                    text: 'OK',
                    handler: () => {
                        console.log('Lacre foi INUTILIZADO');
                        // Adicione aqui qualquer lógica adicional que deve ser executada ao confirmar a seleção de INUTILIZADO
                    }
                }
            ]
        });
        await alert.present();
    }
}


}
