import { UserResponse } from '../backend/models/responses/UserResponse';
import { Component, OnInit, ViewChild } from '@angular/core';
import { NgForm } from '@angular/forms';
import { ControlService } from '../backend/services/control/control.service';
import { AlertController } from '@ionic/angular';
import { SharedDataService } from '../backend/services/shared/shared-data.service';
import { NavigationExtras, ActivatedRoute, Router } from '@angular/router';
import { ToastController } from '@ionic/angular';


@Component({
  selector: 'app-processos-cad',
  templateUrl: './processos-cad.page.html',
  styleUrls: ['./processos-cad.page.scss'],
})
export class ProcessosCadPage implements OnInit {
  @ViewChild('form') form: NgForm; // Referência ao formulário
  data: any
  tipo: string;
  pi_nf: string;
  lugar: string;
  fornecedor: string;
  volume: number;
  awb: string;
  nfe: number;
  prioridade: string;
  atender: string;
  linhas: number;
  value_button: string;
  json;
  readonly_pi: boolean;
  local: string;
  lacre: string;
  processesListEdit;
  user: UserResponse;
  // unidade: any;
  unidade = localStorage.getItem('unidade');
  constructor(
    private controlService: ControlService,
    private alertController: AlertController,
    private sharedDataService: SharedDataService,
    private router: Router,
    private route: ActivatedRoute,
    private toastController: ToastController,
  ) {
    console.log('constructor unidade: ', this.unidade)
    this.value_button = 'CADASTRAR'
    this.readonly_pi = false
    this.route.queryParams.subscribe(params => {
      let getNav = this.router.getCurrentNavigation();
      if (getNav.extras.state) {
        this.data = getNav.extras.state.dados;
        this.pi_nf = this.data['piNf']
        this.value_button = 'ATUALIZAR'
        this.readonly_pi = true
        this.load_dados(this.pi_nf)
      }
    });
    this.user = this.sharedDataService.getUser()
  }
  async ngOnInit() {
    console.log('ngOnInit unidade: ', this.unidade)
    console.log(this.user)
  }

  ionViewWillEnter() {
    console.log('ionViewWillEnter unidade: ', this.unidade)
    this.unidade = localStorage.getItem('unidade');
  }

  async tosted() {
    const toast = await this.toastController.create({
      message: 'Você não está logado, realize o login novamente.',
      duration: 3000,
      position: 'bottom'
    });
    toast.present();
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
  async save_data() {
    // var nomeUser = {nome: this.user.nome}
    if (this.unidade == undefined) {
      this.tosted();
      return;
    }
    if (this.value_button === 'CADASTRAR') {
      this.json = {
          insert: true,
          usuario: this.user.nome, // Usa o encadeamento opcional para lidar com casos em que `user` pode ser `null` ou `undefined`.
          local: this.local.toUpperCase(),
          lacre: this.lacre.toLocaleUpperCase()
      }
    } else {
      this.json = {
        update: 'true',
        usuario: this.sharedDataService.getUser()['nome'],
        local: this.local.toUpperCase(),
      }
    }
    if (this.json != null) {
      this.sendDados(this.json)
      console.log("dados para", this.json)
    }
  }

  async sendDados(json) {
    var response = await this.controlService.processosCad(this.unidade, json);
    if (response == 'SUCCESS') {
      this.presentAlert('Secesso', 'Cadastro efetuado com sucesso.')
      this.goBack()
    } else {
      this.presentAlert('Erro', 'Erro ao cadastrar processo.' + response)
    }
  }
  goBack() {
    let navigationExtra: NavigationExtras = {
      replaceUrl: true
    }
    this.router.navigate(['processos'], navigationExtra)
  }

  updateValue(event: any, variableName: string) {
    const inputValue = event.target.value.toUpperCase();
    this[variableName] = inputValue;
  }
  async load_dados(dados) {
    console.log('this.unidade', this.unidade)
    this.processesListEdit = await this.controlService.processosCad(this.unidade, { "lacre": dados, "busca": true });
    if (this.processesListEdit != null) {
      console.log(this.processesListEdit)
      this.tipo = this.processesListEdit[0]['tipo'],
        this.pi_nf = this.data['piNf'],
        this.lugar = this.processesListEdit[0]['lugar'],
        this.fornecedor = this.processesListEdit[0]['fornecedor'],
        this.volume = this.processesListEdit[0]['volumes'],
        this.awb = this.processesListEdit[0]['awb'],
        this.nfe = this.processesListEdit[0]['nfe'],
        this.prioridade = this.processesListEdit[0]['prioridade'],
        this.atender = this.processesListEdit[0]['atender'],
        this.linhas = this.processesListEdit[0]['linhas'],
        this.local = this.processesListEdit[0]['local']
    }
  }
}
