using Fructus.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Fructus.Infrastructure.Persistence.Configurations;

public class TreeSlotConfiguration : IEntityTypeConfiguration<TreeSlot>
{
    public void Configure(EntityTypeBuilder<TreeSlot> b)
    {
        b.HasKey(s => s.Id);
        b.Property(s => s.Id).ValueGeneratedOnAdd();

        b.HasOne(s => s.Tree)
            .WithOne()
            .HasForeignKey<TreeSlot>(s => s.TreeId)
            .OnDelete(DeleteBehavior.SetNull)
            .IsRequired(false);

        b.Navigation(s => s.Tree).AutoInclude();
    }
}
