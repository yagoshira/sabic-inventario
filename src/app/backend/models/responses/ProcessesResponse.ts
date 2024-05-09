export class ProcessesResponse {
  lacre: String;
  status: String;
  local: String;
  observacao: String;
  data_evento: Date;

  constructor(lacre, status, local, observacao, data_evento) {
    this.lacre = lacre;
    this.status = status;
    this.local = local;
    this.observacao = observacao;
    this.data_evento = data_evento;
  }
}
