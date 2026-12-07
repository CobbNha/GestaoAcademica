export class DomainError extends Error {}

export class AuthenticationError extends Error {
  constructor() {
    super('Inicie sessão para continuar.')
  }
}

export class PermissionDeniedError extends Error {
  constructor() {
    super('Não tem permissão para executar esta operação.')
  }
}
