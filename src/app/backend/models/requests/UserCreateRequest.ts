export class UserCreateRequest {
    username: String
    password: String
    cargo: Number
    nome: String

    constructor(username, password, cargo, nome) {
        this.username = username
        this.password = password
        this.cargo = cargo
        this.nome = nome
    }
}