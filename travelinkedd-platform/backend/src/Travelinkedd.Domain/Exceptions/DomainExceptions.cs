namespace Travelinkedd.Domain.Exceptions;

public class DomainException(string message) : Exception(message);

public class NotFoundException(string entityName, object key)
    : DomainException($"{entityName} ({key}) was not found.");

public class ConflictException(string message) : DomainException(message);

public class ForbiddenException(string message) : DomainException(message);

public class UnauthorizedDomainException(string message) : DomainException(message);
