using Fructus.Domain.Entities;
using Fructus.Shared.Exceptions;

namespace Fructus.Application.Handlers;

public abstract class HarvestValidator
{
    private HarvestValidator? _next;

    public HarvestValidator SetNext(HarvestValidator next)
    {
        _next = next;
        return next;
    }

    public virtual void Validate(Field field, int slotNumber)
    {
        _next?.Validate(field, slotNumber);
    }
}

// ── Link 1: slot exists 
public class SlotExistsValidator : HarvestValidator
{
    public override void Validate(Field field, int slotNumber)
    {
        var slot = field.Slots.FirstOrDefault(s => s.SlotNumber == slotNumber);
        if (slot is null)
            throw new NotFoundException("TreeSlot", slotNumber);
        base.Validate(field, slotNumber);
    }
}

// ── Link 2: slot has a tree 
public class SlotOccupiedValidator : HarvestValidator
{
    public override void Validate(Field field, int slotNumber)
    {
        var slot = field.Slots.First(s => s.SlotNumber == slotNumber);
        if (slot.Tree is null)
            throw new BusinessRuleViolationException($"Slot {slotNumber} has no tree to harvest from.");
        base.Validate(field, slotNumber);
    }
}

// ── Link 3: tree is fruiting 
public class TreeFruitingValidator : HarvestValidator
{
    public override void Validate(Field field, int slotNumber)
    {
        var slot = field.Slots.First(s => s.SlotNumber == slotNumber);
        slot.Tree!.UpdateGrowth();

        if (slot.Tree.GrowthStage != Domain.Enums.TreeGrowthStage.Fruiting)
            throw new FruitNotReadyException(
                $"Дерево ще не готове до збору. Поточна стадія: {slot.Tree.GrowthStage}. Зачекайте, поки воно дозріє!");
        base.Validate(field, slotNumber);
    }
}

// ── Link 4: there are fruits to harvest
public class FruitsAvailableValidator : HarvestValidator
{
    public override void Validate(Field field, int slotNumber)
    {
        var slot = field.Slots.First(s => s.SlotNumber == slotNumber);
        if (slot.Tree!.FruitsProduced == 0)
            throw new FruitNotReadyException("Плоди ще не дозріли — зачекайте трохи більше! 🌱");
        base.Validate(field, slotNumber);
    }
}

// ── Builder for the chain ─────────────────────────────────────────────────────
public static class HarvestValidatorChain
{
    public static HarvestValidator Build()
    {
        var head = new SlotExistsValidator();
        head.SetNext(new SlotOccupiedValidator())
            .SetNext(new TreeFruitingValidator())
            .SetNext(new FruitsAvailableValidator());
        return head;
    }
}
