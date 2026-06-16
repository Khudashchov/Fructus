using Fructus.Domain.Enums;
using Fructus.Domain.Events;
using Fructus.Shared.Exceptions;

namespace Fructus.Domain.Entities;
public class Field : AggregateRoot
{
    private const int MaxSlots = 12;

    public Guid Id { get; private set; }
    public Guid OrchardId { get; private set; }
    public string Name { get; private set; } = default!;
    public DateTime CreatedAt { get; private set; }

    private readonly List<TreeSlot> _slots = [];
    public IReadOnlyCollection<TreeSlot> Slots => _slots.AsReadOnly();

    private Field() { }

    public static Field Create(Guid orchardId, string name)
    {
        var field = new Field
        {
            Id = Guid.NewGuid(),
            OrchardId = orchardId,
            Name = name,
            CreatedAt = DateTime.UtcNow
        };

        for (int i = 1; i <= MaxSlots; i++)
            field._slots.Add(TreeSlot.Create(i, field.Id));

        return field;
    }

    public TreeSlot GetSlot(int slotNumber)
    {
        var slot = _slots.FirstOrDefault(s => s.SlotNumber == slotNumber)
            ?? throw new NotFoundException("TreeSlot", slotNumber);
        return slot;
    }

    public void PlantTree(int slotNumber, FruitType fruitType)
    {
        var slot = GetSlot(slotNumber);
        var tree = slot.PlantTree(fruitType);

        AddDomainEvent(new TreePlantedEvent
        {
            FieldId = Id,
            SlotId = slotNumber,
            FruitType = fruitType.ToString(),
            TreeId = tree.Id
        });
    }

    public FruitTree RemoveTree(int slotNumber)
    {
        var slot = GetSlot(slotNumber);
        var tree = slot.RemoveTree();

        AddDomainEvent(new TreeRemovedEvent
        {
            FieldId = Id,
            SlotId = slotNumber,
            TreeId = tree.Id
        });

        return tree;
    }

    public (int Amount, string FruitType) Harvest(int slotNumber)
    {
        var slot = GetSlot(slotNumber);
        if (slot.Tree is null)
            throw new BusinessRuleViolationException($"Slot {slotNumber} has no tree.");

        slot.Tree.UpdateGrowth();
        var amount = slot.Tree.Harvest();
        var fruitType = slot.Tree.FruitType.ToString();

        if (amount > 0)
        {
            AddDomainEvent(new FruitHarvestedEvent
            {
                FieldId = Id,
                SlotId = slotNumber,
                TreeId = slot.Tree.Id,
                FruitType = fruitType,
                Amount = amount
            });
        }

        return (amount, fruitType);
    }

    public void UpdateAllTreeGrowth()
    {
        foreach (var slot in _slots.Where(s => s.Tree is not null))
            slot.Tree!.UpdateGrowth();
    }
}