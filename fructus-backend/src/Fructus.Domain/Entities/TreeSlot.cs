using Fructus.Domain.Enums;
using Fructus.Shared.Exceptions;

namespace Fructus.Domain.Entities;

public class TreeSlot
{
    public int Id { get; private set; }
    public Guid FieldId { get; private set; }
    public int SlotNumber { get; private set; }
    public Guid? TreeId { get; private set; }
    public FruitTree? Tree { get; private set; }

    private TreeSlot() { }

    public static TreeSlot Create(int slotNumber, Guid fieldId)
    {
        return new TreeSlot
        {
            FieldId = fieldId,
            SlotNumber = slotNumber,
            TreeId = null,
            Tree = null
        };
    }

    public FruitTree PlantTree(FruitType fruitType)
    {
        if (Tree is not null)
            throw new BusinessRuleViolationException($"Slot {SlotNumber} is already occupied.");

        var tree = FruitTree.Create(fruitType);
        Tree = tree;
        TreeId = tree.Id;
        return tree;
    }

    public FruitTree RemoveTree()
    {
        if (Tree is null)
            throw new BusinessRuleViolationException($"Slot {SlotNumber} is empty.");

        var tree = Tree;
        Tree = null;
        TreeId = null;
        return tree;
    }

    public void AttachTree(FruitTree tree)
    {
        Tree = tree;
        TreeId = tree.Id;
    }
}
