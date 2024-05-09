import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, NavigationExtras, Router } from '@angular/router';
import { UserCreateRequest } from '../backend/models/requests/UserCreateRequest';
import { UserResponse } from '../backend/models/responses/UserResponse';
import { UserService } from '../backend/services/user/user.service';
@Component({
  selector: 'app-usuario',
  templateUrl: './usuario.page.html',
  styleUrls: ['./usuario.page.scss'],
})
export class UsuarioPage implements OnInit {
  type: String
  user: UserResponse
  name: String
  username: String
  password: String
  cargo: Number
  unidade: any;
  constructor(private activatedRoute: ActivatedRoute, private router: Router, private userService: UserService) {
    this.activatedRoute.queryParams.subscribe((params) => {
      if (this.router.getCurrentNavigation().extras.state) {
        this.user = this.router.getCurrentNavigation().extras.state.usuario;
      }
    });
  }
  ngOnInit() {
    this.unidade = localStorage.getItem('unidade');
    if (this.user.status == 'new') {
      this.type = 'new'
    } else {
      this.type = 'edit'
      this.username = this.user.usuario
      this.name = this.user.nome
      this.cargo = this.user.idCargo
    }
  }
  async addUser() {
    var userRequest = new UserCreateRequest(this.username, this.password, this.cargo, this.name)
    var response = await this.userService.addUser(this.unidade, userRequest)
    if (response == 'ok') {
      let navigationExtras: NavigationExtras = {
        replaceUrl: true
      }
      this.router.navigate(['usuarios'], navigationExtras)
    }
  }
  async updateUser() {
    var userRequest = new UserCreateRequest(this.username, this.password, this.cargo, this.name)
    var response = await this.userService.updateUser(this.unidade, userRequest)
    if (response == 'ok') {
      let navigationExtras: NavigationExtras = {
        replaceUrl: true
      }
      this.router.navigate(['usuarios'], navigationExtras)
    }
  }
}
