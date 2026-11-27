namespace DerivadaTech.Domain.Aggregates.Services;

public class ServiceWork
{
    private ServiceWork() { } // Necessário para o EF Core

    internal ServiceWork(Guid workId, int order)
    {
        Id = Guid.NewGuid();
        WorkId = workId;
        Order = order;
    }

    public Guid Id { get; private set; }
    public Guid WorkId { get; private set; } // Referência para a raiz do Agregado 'Work'
    public int Order { get; private set; }

    // Método para atualizar a ordem, caso o serviço seja reordenado
    internal void UpdateOrder(int newOrder)
    {
        Order = newOrder;
    }

    internal bool MatchesWork(Guid workId)
    {
        return WorkId == workId;
    }
}
