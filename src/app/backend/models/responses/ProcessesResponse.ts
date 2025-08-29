export class ProcessesResponse {
  lacre: String;
  status: String;
  local: String;
  observacao: String;
  data_evento: Date;
  data_inventario: Date;

  constructor(lacre, status, local, observacao, data_evento, data_inventario) {
    this.lacre = lacre;
    this.status = status;
    this.local = local;
    this.observacao = observacao;
    this.data_evento = data_evento;
    this.data_inventario = data_inventario;
  }
}
