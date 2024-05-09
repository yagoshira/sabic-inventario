import { LocationStrategy } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { NavigationExtras, Router } from '@angular/router';
import { AlertController } from '@ionic/angular';
import { UserRequest } from '../backend/models/requests/UserRequest';
import { SharedDataService } from '../backend/services/shared/shared-data.service';
import { UserService } from '../backend/services/user/user.service';
import { ToastController } from '@ionic/angular';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
})
export class LoginPage implements OnInit {

  username: String
  password: String
  loginStep: String
  newPassword: String
  unidade = 'helibras';
  constructor(
    private userService: UserService,
    private alertController: AlertController,
    private router: Router,
    private sharedDataService: SharedDataService,
    private location: LocationStrategy,
    private toastController: ToastController,
  ) {
    history.pushState(null, null, window.location.href);
    this.location.onPopState(() => {
      history.pushState(null, null, window.location.href);
    });
    this.loginStep = 'Login'
    
  }

  async ngOnInit() {
    await localStorage.setItem('unidade', this.unidade);
    console.log(this.unidade)
  }

  ionViewWillEnter() {
    this.unidade = localStorage.getItem('unidade');
  }

  async tosted() {
    const toast = await this.toastController.create({
      message: 'Você não está logado, realize o login novamente.',
      duration: 3000,
      position: 'bottom'
    });
    toast.present();
    this.gotoUnidade()
  }

  async presentAlert(title, body) {
    const alert = await this.alertController.create({
      header: title,
      message: body,
      buttons: ['OK']
    });

    await alert.present();

    const { role } = await alert.onDidDismiss();
  }

  async login() {
    var userRequest = new UserRequest(this.username, this.password)

    var response = await this.userService.getUser(this.unidade,userRequest)

    if (response == null) {
      await this.presentAlert('AVISO!', 'Usuário não existe.')
      this.username = null
      this.password = null

    } else if (response.status == 'PW_ERROR') {
      await this.presentAlert('ERRO!', 'Senha incorreta!')
      this.password = null

    } else if (response.trocarSenha == true) {
      await this.presentAlert('AVISO!', 'Primeiro acesso, troque sua senha a seguir.')
      this.loginStep = 'Password'
      this.password = null

    } else {
      this.username = null
      this.password = null

      let navigationExtra: NavigationExtras = {
        replaceUrl: true
      }
      console.log('response de login: ', response)
      this.sharedDataService.setUser(response);

      if (response.idCargo == 1) {
        this.router.navigate(['processos'])
        await localStorage.setItem('unidade', this.unidade);
        console.log('Unidade selecionada: ', localStorage.getItem('unidade'))
      } else {
        this.router.navigate(['home'])
        await localStorage.setItem('unidade', this.unidade);
        console.log('Unidade selecionada: ', localStorage.getItem('unidade'))
      }
    }
  }

  async updatePassword() {
    var userRequest = new UserRequest(this.username, this.newPassword)

    var response = await this.userService.updatePassword(this.unidade,userRequest)

    if (response == true) {
      await this.presentAlert('Sucesso!', 'Senha alterada! Acesse com sua nova senha.')

      this.newPassword = null
      this.loginStep = 'Login'

    }
  }
  async gotoUnidade() {
    this.router.navigate(['unidade']);
  }

}
