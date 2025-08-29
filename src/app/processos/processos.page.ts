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
  inventarioMensagem: string; 
  private intervalId: any;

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

  ngOnInit() {
    this.startInterval()
   }

   startInterval() {
    // Chama a função em 10 min 
    this.intervalId = setInterval(() => {
      this.getProcesses();
    }, 600000 );
  }

  ngOnDestroy() {
    clearInterval(this.intervalId);
  }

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

  // async sendEmailAll(event) {
  //   event.stopPropagation()
  //   await this.emailAlertConfirm()

  //   if (this.enviar == true) {
  //     var response = await this.controlService.sendEmail(this.unidade, '');
  //   }
  //   if (response == 'SUCCESS') {
  //     this.presentAlert('Secesso', 'Email enviado!')
  //   } else if (response == 'ERROR') {
  //     this.presentAlert('Erro', 'Erro ao enviar!')
  //   }
  // }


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
    await this.checkInventoryDates()
    this.checkInventoryMessages();
  }

  async checkInventoryDates() {
    const now = new Date();

    for (const process of this.processesList) {
      if (process.data_inventario) { // Verifique se a data_inventario existe
        const inventarioDate = new Date(process.data_inventario);
        const diffTime = now.getTime() - inventarioDate.getTime();
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        let message: string;

        if (diffDays > 90) {
          message = "Necessário realizar o inventário";
        } else if (diffDays > 80) {
          message = "10 dias restantes para realizar o inventário";
        } else if (diffDays > 70) {
          message = "20 dias restantes para realizar o inventário";
        }

        if (message) {
          await this.presentAlert('Alerta!', message);
        }
      }
    }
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

  downloadCSV() {
    const table = document.querySelector('.table-wrapper table');
    if (table) {
      const rows = Array.from(table.querySelectorAll('tr'));
  
      let csvContent = 'data:text/csv;charset=utf-8,';
      
      rows.forEach(row => {
        const rowData: string[] = [];
        const cols = Array.from(row.querySelectorAll('td, th'));
        
        cols.forEach((col, index) => {
          // Ignorar as colunas com índices 4 e 5 (colunas "E" e "F")
          if (index !== 4 &&  index!== 2) {
            rowData.push(col.textContent?.trim() || ''); // Garantir que textContent não seja null
          }
        });
  
        csvContent += rowData.join(';') + '\r\n';
      });
  
      const encodedUri = encodeURI(csvContent);
      const link = document.createElement('a');
      link.setAttribute('href', encodedUri);
      link.setAttribute('download', 'lacre-processos.csv');
      document.body.appendChild(link);
  
      link.click();
    }
  }

  async setInventory() {
    try {
      // Chama a função do serviço
      const response = await this.controlService.setInventory(this.unidade);
      
      // Verifica a resposta e exibe o alerta apropriado
      if (response === 'SUCESSO') {
        this.presentAlert('Sucesso', 'Inventário realizado com sucesso.');
      } else {
        this.presentAlert('Erro', 'Erro ao realizar o inventário.');
      }
    } catch (error) {
      // Exibe o alerta com detalhes do erro
      this.presentAlert('Erro', 'Erro ao realizar o inventário. Detalhes: ' + error.message);
    }
  }

  async showConfirmAlertInventory() {
    const alert = await this.alertController.create({
      header: 'Confirmação',
      message: 'Deseja realmente realizar o inventário de todos os lacres disponíveis?',
      buttons: [
        {
          text: 'Cancelar',
          role: 'cancel',
          cssClass: 'secondary',
          handler: () => {
            console.log('Inventário cancelado');
          }
        }, {
          text: 'Confirmar',
          handler: () => {
            this.setInventory(); // Chama a função de inventário se o usuário confirmar
          }
        }
      ]
    });
  
    await alert.present();
  }
  

  async showConfirmAlertPDF() {
    const alert = await this.alertController.create({
      header: 'Confirmação',
      message: 'Deseja baixar o CSV dos lacres disponiveis?',
      buttons: [
        {
          text: 'Cancelar',
          role: 'cancel',
          cssClass: 'secondary',
          handler: () => {
            console.log('download cancelado');
          }
        }, {
          text: 'Confirmar',
          handler: () => {
            this.downloadCSV();
          }
        }
      ]
    });
  
    await alert.present();
  }  

  checkInventoryMessages() {
    const now = new Date();
    now.setHours(0, 0, 0, 0); // Zera a hora para considerar apenas a data
    let mensagem: string = '';
    let oldestInventarioDate: Date | null = null; // Variável para armazenar a data mais antiga

    // Encontre a data mais antiga entre os processos
    for (const process of this.processesList) {
        if (process.data_inventario) {
            const inventarioDate = new Date(process.data_inventario);
            inventarioDate.setHours(0, 0, 0, 0); // Zera a hora da data do inventário

            // Verifique se é a data mais antiga
            if (!oldestInventarioDate || inventarioDate < oldestInventarioDate) {
                oldestInventarioDate = inventarioDate;
            }
        }
    }

    // Se encontramos uma data de inventário mais antiga, faça o cálculo
    if (oldestInventarioDate) {
        const diffTime = now.getTime() - oldestInventarioDate.getTime(); // Diferença em milissegundos
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); // Converte para dias

        if (diffDays > 90) {
            mensagem = "Inventário expirado. Necessário realizar o inventário"; // Se passou mais de 90 dias
        } else if (diffDays >= 0) {
            mensagem = `${90 - diffDays} dias restantes até o proximo inventário`; // Se está dentro do prazo
        } else {
            mensagem = "Erro ao apresentar dados de inventário"; // Isso não deve acontecer com o código atual
        }
    } else {
        mensagem = "O inventário dos lacres cadastrados ainda não foi realizado."; // Caso não haja inventário
    }

    this.inventarioMensagem = mensagem; // Atualiza a mensagem
}



dataFormatada(data: Date): string {
  const dia = String(data.getDate()).padStart(2, '0');
  const mes = String(data.getMonth() + 1).padStart(2, '0'); // Os meses começam em 0
  const ano = data.getFullYear();

  return `${dia}/${mes}/${ano}`;
}

}
