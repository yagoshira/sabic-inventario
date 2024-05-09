import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { ProcessesResponse } from '../../models/responses/ProcessesResponse';
import { SharedDataService } from '../shared/shared-data.service';


@Injectable({
  providedIn: 'root'
})
export class ControlService {
  unit: String
  constructor(
    private http: HttpClient,
    private sharedDataService: SharedDataService
  ) {
    // this.unit = this.sharedDataService.getUnit()
  }

  public async getProcessos(unidade: any) {
    var response = await this.http.get<any>('https://cevalogsv.com/helibras/lacres/api/' + unidade + '/getProcesses.php').toPromise()

    var array: Array<ProcessesResponse> = [];

    if (response != null) {
      response.forEach(element => {
        array.push(new ProcessesResponse(element.lacre, element.status, element.local, element.observacao, element.data_evento))
      });
    }
    return array
  }

  public async getPreviousStatus(unidade: any, request) {
    var response = await this.http.post<any>('https://cevalogsv.com/helibras/lacres/api/' + unidade + '/getPreviousStatus.php', request).toPromise()

    return response
  }

  public async updateStatus(unidade: any, request) {
    var response = await this.http.post<any>('https://cevalogsv.com/helibras/lacres/api/' + unidade + '/updateStatus.php', request).toPromise()


  }

  public async receive(unidade: any, request) {
    var response = await this.http.post('https://cevalogsv.com/helibras/lacres/api/' + unidade + '/updateReceive.php', request).toPromise()
  }

  public async getLabel(unidade: any, request) {
    var response = await this.http.post('https://cevalogsv.com/helibras/lacres/api/' + unidade + '/label.php', request, { responseType: 'blob' as 'json' }).toPromise()

    return response
  }

  public async deleteProcess(unidade: any, id) {
    var response = await this.http.post('https://cevalogsv.com/helibras/lacres/api/' + unidade + '/deleteProcess.php', id).toPromise()
  }

  public async getEmail(unidade: any, request) {
    var response = await this.http.get<any>('https://cevalogsv.com/helibras/lacres/api/' + unidade + '/getEmailList.php?pinf=' + request).toPromise()

    return response
  }
  public async getEmailAll(unidade: any) {
    var response = await this.http.get<any>('https://cevalogsv.com/helibras/lacres/api/' + unidade + '/getEmailAll.php').toPromise()

    return response
  }
  public async cadEmail(unidade: any, pinf, email) {
    var response = await this.http.get<any>('https://cevalogsv.com/helibras/lacres/api/' + unidade + '/getEmailList.php?pinf=' + pinf + '&email=' + email).toPromise()

    return response
  }
  public async cadEmailAll(unidade: any, email) {
    var response = await this.http.get<any>('https://cevalogsv.com/helibras/lacres/api/' + unidade + '/getEmailAll.php?email=' + email).toPromise()

    return response
  }
  public async deleteEmail(unidade: any, id, pinf) {
    var response = await this.http.get<any>('https://cevalogsv.com/helibras/lacres/api/' + unidade + '/deleteEmail.php?id=' + id + '&pinf=' + pinf).toPromise()
  }

  public async sendEmail(unidade: any, id) {
    if (id != '') {
      var response = await this.http.get<any>('https://cevalogsv.com/helibras/lacres/api/' + unidade + '/envio.php?id=' + id).toPromise()
    } else {
      var response = await this.http.get<any>('https://cevalogsv.com/helibras/lacres/api/' + unidade + '/envio.php').toPromise()
    }
    return response
  }

  public async processosCad(unidade: any, request) {
    var response = await this.http.post('https://cevalogsv.com/helibras/lacres/api/' + unidade + '/setProcessosCad.php', request).toPromise()
    return response
  }
}
