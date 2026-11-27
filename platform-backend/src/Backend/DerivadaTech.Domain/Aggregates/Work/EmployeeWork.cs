namespace DerivadaTech.Domain.Aggregates.Work;

public class EmployeeWork
{
    public Guid Id { get; private set; }
    public Guid EmployeeId { get; private set; }
    public decimal EstimatedHours { get; private set; }
    public decimal HourlyRate { get; private set; }

    internal EmployeeWork(Guid employeeId, decimal estimatedHours, decimal hourlyRate)
    {
        Id = Guid.NewGuid();
        EmployeeId = employeeId;
        EstimatedHours = estimatedHours;
        HourlyRate = hourlyRate;
    }

    internal void Update(Guid employeeId, decimal estimatedHours, decimal hourlyRate)
    {
        EmployeeId = employeeId;
        EstimatedHours = estimatedHours;
        HourlyRate = hourlyRate;
    }
}
