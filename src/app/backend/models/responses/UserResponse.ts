export class UserResponse {
    usuario: any
    trocarSenha: boolean
    idCargo: Number
    status: String
    nome: String

    constructor(status: String, usuario?, trocarSenha?, idCargo?, nome?) {
        this.status = status
        this.usuario = usuario ?? null
        this.trocarSenha = trocarSenha == "t" ? true : false ?? null
        this.idCargo = idCargo ?? null
        this.nome = nome ?? null
    }
}