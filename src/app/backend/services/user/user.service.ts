import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { UserCreateRequest } from '../../models/requests/UserCreateRequest';
import { UserRequest } from '../../models/requests/UserRequest';
import { UserResponse } from '../../models/responses/UserResponse';
import { SharedDataService } from '../shared/shared-data.service';

@Injectable({
  providedIn: 'root'
})
export class UserService {

  unit: String
  constructor(
    private http: HttpClient,
    private sharedDataService: SharedDataService
  ) {
    // this.unit = this.sharedDataService.getUnit()
  }

  public async getUser(unidade: any, userRequest: UserRequest) {
    var response = await this.http.post('https://cevalogsv.com/helibras/lacres/api/' + unidade + '/getUser.php', userRequest).toPromise()

    var user: UserResponse

    if (response == null) {
      return null

    } else if (response == 'PASSWORD_ERROR') {
      user = new UserResponse('PW_ERROR');

      return user

    } else {
      user = new UserResponse(
        'OK',
        response[0].usuario,
        response[0].trocar_senha,
        response[0].cargo_id,
        response[0].nome
      )
      return user;

    }
  }

  public async updatePassword(unidade: any, userRequest: UserRequest) {
    var response = await this.http.post('https://cevalogsv.com/helibras/lacres/api/' + unidade + '/updatePassword.php', userRequest).toPromise()

    return response;
  }

  public async getUsers(unidade: any) {
    var response = await this.http.get<any>('https://cevalogsv.com/helibras/lacres/api/' + unidade + '/getUsers.php').toPromise()

    var users: Array<UserResponse> = []

    response.forEach(element => {
      users.push(new UserResponse('ok', element.usuario, element.trocar_senha, element.id_cargo, element.nome))
    });

    return users;


  }

  async addUser(unidade:any, request: UserCreateRequest) {
    var response = this.http.post('https://cevalogsv.com/helibras/lacres/api/' + unidade + '/addUser.php', request).toPromise()

    return response;
  }

  async updateUser(unidade: any, request: UserCreateRequest) {
    var response = this.http.post('https://cevalogsv.com/helibras/lacres/api/' + unidade + '/updatePassword.php', request).toPromise()

    return response;
  }

  async deleteUser(unidade: any, user: UserResponse) {
    var response = this.http.post('https://cevalogsv.com/helibras/lacres/api/' + unidade + '/deleteUser.php', user).toPromise()

    return response;
  }
}
