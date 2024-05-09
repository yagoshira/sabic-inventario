import { HttpClient } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AlertController } from '@ionic/angular';
import { Email } from '../backend/models/responses/Email';
import { UserResponse } from '../backend/models/responses/UserResponse';
import { ControlService } from '../backend/services/control/control.service';
import { SharedDataService } from '../backend/services/shared/shared-data.service';

@Component({
  selector: 'app-envio-email',
  templateUrl: './envio-email.page.html',
  styleUrls: ['./envio-email.page.scss'],
})
export class EnvioEmailPage implements OnInit {
  data: any
  email: any
  insertEmail: any
  emailBackup: Array<Email>
  user: UserResponse
  unidade: any;
  constructor(
    private alertController: AlertController,
    private sharedDataService: SharedDataService,
    private controlService: ControlService,
    private route: ActivatedRoute,
    private router: Router
  ) {

    this.route.queryParams.subscribe(params => {
      let getNav = this.router.getCurrentNavigation();
      if (getNav.extras.state) {
        this.data = getNav.extras.state.pinf;
      }
    });
    this.user = this.sharedDataService.getUser();
  }

  ngOnInit() { }

  ionViewWillEnter() {
    this.unidade = localStorage.getItem('unidade');
  }

  ionViewDidEnter() {
    if(this.data != 0){
      this.getEmail()
    } else {
      this.getEmailAll()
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

  async getEmail() {
    this.email = await this.controlService.getEmail(this.unidade, this.data);
    this.emailBackup = this.email;
  }
  async getEmailAll() {
    this.email = await this.controlService.getEmailAll(this.unidade);
    this.emailBackup = this.email;
  }

  async cadEmail() {
    if (this.data != 0) {
      if (this.data == '' || this.insertEmail == null) {
        alert('Insira um email válido')
      } else {
        var response = await this.controlService.cadEmail(this.unidade, this.data, this.insertEmail);

        if (response == 'EXIST') {
          this.presentAlert('AVISO!', 'Email já cadastrado!')
        } else {
          this.getEmail();
        }
      }
    } else {
      if (this.insertEmail == null) {
        alert('Insira um email válido')
      } else {
        var response = await this.controlService.cadEmailAll(this.unidade, this.insertEmail);

        if (response == 'EXIST') {
          this.presentAlert('AVISO!', 'Email já cadastrado!')
        } else {
          this.getEmailAll();
        }
      }
    }
  }
  async deleteEmail(id) {
    if (this.data != 0){
      await this.controlService.deleteEmail(this.unidade, id, this.data)
      this.getEmail()
    } else {
      await this.controlService.deleteEmail(this.unidade, id,'')
      this.getEmailAll()
    }
  }
}



