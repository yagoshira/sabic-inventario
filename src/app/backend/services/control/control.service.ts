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
    var response = await this.http.get<any>('https://cevalogsv.com/sabic/inventario/api/sabic/getProcesses.php').toPromise()

    var array: Array<ProcessesResponse> = [];

    if (response != null) {
      response.forEach(element => {
        array.push(new ProcessesResponse(element.lacre, element.status, element.local, element.observacao, element.data_evento, element.data_inventario))
      });
    }
    return array
  }

  public async getPreviousStatus(unidade: any, request) {
    var response = await this.http.post<any>('https://cevalogsv.com/sabic/inventario/api/sabic/getPreviousStatus.php', request).toPromise()

    return response
  }

  public async updateStatus(unidade: any, request) {
    var response = await this.http.post<any>('https://cevalogsv.com/sabic/inventario/api/sabic/updateStatus.php', request).toPromise()


  }

  public async receive(unidade: any, request) {
    var response = await this.http.post('https://cevalogsv.com/sabic/inventario/api/sabic/updateReceive.php', request).toPromise()
  }

  public async getLabel(unidade: any, request) {
    var response = await this.http.post('https://cevalogsv.com/sabic/inventario/api/sabic/label.php', request, { responseType: 'blob' as 'json' }).toPromise()

    return response
  }

  public async deleteProcess(unidade: any, id) {
    var response = await this.http.post('https://cevalogsv.com/sabic/inventario/api/sabic/deleteProcess.php', id).toPromise()
  }

  public async getEmail(unidade: any, request) {
    var response = await this.http.get<any>('https://cevalogsv.com/sabic/inventario/api/sabic/getEmailList.php?pinf=' + request).toPromise()

    return response
  }
  public async getEmailAll() {
    var response = await this.http.get<any>('https://cevalogsv.com/sabic/inventario/api/sabic/getEmailAll.php').toPromise()

    return response
  }
  public async cadEmail(unidade: any, pinf, email) {
    var response = await this.http.get<any>('https://cevalogsv.com/sabic/inventario/api/sabic/getEmailList.php?pinf=' + pinf + '&email=' + email).toPromise()

    return response
  }
  public async cadEmailAll(unidade: any, email) {
    var response = await this.http.get<any>('https://cevalogsv.com/sabic/inventario/api/sabic/getEmailAll.php?email=' + email).toPromise()

    return response
  }
  public async deleteEmail(unidade: any, id, pinf) {
    var response = await this.http.get<any>('https://cevalogsv.com/sabic/inventario/api/sabic/deleteEmail.php?id=' + id + '&pinf=' + pinf).toPromise()
  }

  public async sendEmail() { {
      var response = await this.http.get<any>('https://cevalogsv.com/sabic/inventario/api/sabic/envio.php').toPromise()
    }
    return response
  }

  public async processosCad(unidade: any, request) {
    var response = await this.http.post('https://cevalogsv.com/sabic/inventario/api/sabic/setProcessosCad.php', request).toPromise()
    return response
  }


  public async setInventory(unidade: any): Promise<string> {
    try {
      // Realiza a chamada POST para a API
      const response = await this.http.post('https://cevalogsv.com/sabic/inventario/api/sabic/setInventory.php', {}).toPromise();
      
      // Retorna a resposta, assumindo que é uma string
      return response as string;
    } catch (error) {
      console.error('Erro ao enviar dados para o inventário:', error);
      throw error;
    }
  }

  // 1. Buscar posições importadas HOJE
  public async getPosicoes() {
    const response = await this.http.get('https://cevalogsv.com/sabic/inventario/api/sabic/getPosicoes.php').toPromise();
    return response;
  }

public async atualizarPosicao(posicaoId: string, status: string, observacao: string | null) {
  const body = {
    codigo_posicao: posicaoId,
    status: status,
    observacao: observacao
  };
  const response = await this.http.post(
    'https://cevalogsv.com/sabic/inventario/api/sabic/setPosicoes.php',
    body
  ).toPromise();
  return response;
}

  
}
