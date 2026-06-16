using Fructus.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Fructus.Infrastructure.Persistence.Configurations;

public class FieldConfiguration : IEntityTypeConfiguration<Field>
{
    public void Configure(EntityTypeBuilder<Field> b)
    {
        b.HasKey(f => f.Id);
        b.Property(f => f.Name).HasMaxLength(200).IsRequired();

        b.HasMany(f => f.Slots)
            .WithOne()
            .HasForeignKey(s => s.FieldId)
            .OnDelete(DeleteBehavior.Cascade);

        b.Navigation(f => f.Slots).AutoInclude();
        b.Ignore(f => f.DomainEvents);
    }
}
