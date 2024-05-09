import { Component, OnInit } from '@angular/core';
import { NavigationExtras, Router } from '@angular/router';
import { AlertController } from '@ionic/angular';
import { UserResponse } from '../backend/models/responses/UserResponse';
import { UserService } from '../backend/services/user/user.service';

@Component({
  selector: 'app-usuarios',
  templateUrl: './usuarios.page.html',
  styleUrls: ['./usuarios.page.scss'],
})
export class UsuariosPage implements OnInit {

  users: Array<UserResponse>
  userBackup: Array<UserResponse>
  delete: boolean;
  isLoading = false;
  unidade: any;
  constructor(
    private userService: UserService,
    private router: Router,
    private alertController: AlertController
  ) {

  }

  ngOnInit() {
    // this.users = null
    // this.getUsers()
  }

  ionViewDidEnter() {
  }

  ionViewWillEnter() {
    this.unidade = localStorage.getItem('unidade');
    this.users = null
    this.getUsers();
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

  async getUsers() {
    this.isLoading = true;
    this.users = null;

    var response = await this.userService.getUsers(this.unidade);
    this.users = response;

    console.log("this.users", this.users)
    this.userBackup = this.users;
    this.isLoading = false;
  }

  filterList(ev: Event) {
    this.users = this.userBackup
    const val = (<CustomEvent>ev).detail.value

    if (val && val.trim() !== '') {
      this.users = this.users.filter((term) => {
        return term.nome.toLowerCase().indexOf(val.trim().toLowerCase()) > -1;
      });
    }
  }

  editUser(user: UserResponse) {
    let navigationExtras: NavigationExtras = {
      state: { usuario: user }
    }

    this.router.navigate(['usuario'], navigationExtras)
  }

  async deleteUser(user) {
    await this.presentAlertConfirm()

    if (this.delete == true) {
      await this.userService.deleteUser(this.unidade, user)

      this.getUsers();
    }
  }

  addUser() {
    let navigationExtras: NavigationExtras = {
      state: { usuario: new UserResponse('new') }
    }

    this.router.navigate(['usuario'], navigationExtras)
  }

  async gotoHome() {
    this.router.navigate(['home']);
  }
}