namespace DerivadaTech.Domain.Exceptions;

public class EmailAlreadyRegisteredException : Exception
{
    public EmailAlreadyRegisteredException() : base("Este e-mail já está cadastrado.") { }
}

public class InvalidCredentialsException : Exception
{
    public InvalidCredentialsException() : base("Usuário ou senha inválidos.") { }
}

public class InvalidRefreshTokenException : Exception
{
    public InvalidRefreshTokenException() : base("Token inválido ou expirado.") { }
}

public class InvalidInviteException : Exception
{
    public InvalidInviteException() : base("Convite inválido ou expirado.") { }
}
