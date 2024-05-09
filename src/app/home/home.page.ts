import { Component } from '@angular/core';
import { NavigationExtras, Router } from '@angular/router';

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
})
export class HomePage {

  sites = [
    { "modulo": "Lacres", "nome": "Lacres Processos", "id": "processos" },
    { "modulo": "Gerência", "nome": "Gerenciar Usuários", "id": "usuarios" },
  ]

  constructor(
    private router: Router
  ) { }

  goToModulo(acao: any) {
    this.router.navigate([acao])
  }

  goToUsuarios() {
    this.router.navigate(['usuarios'])
  }

  logout() {
    let navigationExtras: NavigationExtras = {
      replaceUrl: true
    }
    this.router.navigate(['login'], navigationExtras)
  }

}
