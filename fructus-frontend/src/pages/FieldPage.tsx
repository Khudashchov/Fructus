import { useState, useSyncExternalStore } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  Box, Container, Typography, Paper, Button,
  Snackbar, Alert, Chip,
} from '@mui/material';
import { ArrowBack, Park, Warehouse } from '@mui/icons-material';
import TreeSlot from '@/components/tree-slot';
import AppBar from '@/components/app-bar';
import { useField } from '@/hooks/use-orchard';
import { orchardStore } from '@/lib/orchard-store';
import { FruitType } from '@/types/orchard';
import { FruitNotReadyError } from '@/lib/game-api';

export default function FieldPage() {
  const { id } = useParams<{ id: string }>();
  const { field, plantTree, removeTree, harvestFruits } = useField(id || '');
  const warehouse = useSyncExternalStore(orchardStore.subscribe, orchardStore.getWarehouse, orchardStore.getWarehouse);

  const [snackbar, setSnackbar] = useState<{
    open: boolean;
    message: string;
    severity: 'success' | 'info' | 'warning' | 'error';
  }>({ open: false, message: '', severity: 'success' });

  const showSnack = (message: string, severity: typeof snackbar.severity = 'success') =>
    setSnackbar({ open: true, message, severity });

  if (!field) {
    return (
      <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
        <AppBar />
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 'calc(100vh - 64px)' }}>
          <Typography variant="h5" color="text.secondary">Поле не знайдено</Typography>
        </Box>
      </Box>
    );
  }

  const treesCount = field.slots.filter(s => s.tree).length;
  const totalWarehouse = Object.values(warehouse).reduce((sum, qty) => sum + qty, 0);

  const handlePlant = async (slotNumber: number, treeType: FruitType, extraCost = 0) => {
    try {
      await plantTree(slotNumber, treeType, extraCost);
      const totalCost = 10 + extraCost;
      showSnack(`Дерево успішно посаджено! −${totalCost} монет`);
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : 'Помилка посадки';
      showSnack(msg, 'error');
    }
  };

  const handleRemove = async (slotNumber: number) => {
    try {
      await removeTree(slotNumber);
      showSnack('Дерево видалено', 'info');
    } catch (e: unknown) {
      showSnack(e instanceof Error ? e.message : 'Помилка видалення', 'error');
    }
  };

  const handleHarvest = async (slotNumber: number): Promise<number> => {
    try {
      const harvested = await harvestFruits(slotNumber);
      if (harvested === 0) {
        showSnack('Плодів ще немає — дерево не достигло', 'warning');
      } else {
        showSnack(`Зібрано ${harvested} плодів на склад! 🍎`);
      }
      return harvested;
    } catch (e: unknown) {
      // FruitNotReadyError — показуємо як попередження, не червону помилку
      if (e instanceof FruitNotReadyError) {
        showSnack(e.message, 'warning');
        return 0;
      }
      showSnack(e instanceof Error ? e.message : 'Помилка збору', 'error');
      return 0;
    }
  };


  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
      <AppBar />

      <Container maxWidth="lg" sx={{ py: 3 }}>
        <Box sx={{ mb: 3 }}>
          <Button component={Link} to="/" startIcon={<ArrowBack />} sx={{ mb: 2, color: 'text.secondary' }}>
            Назад до полів
          </Button>

          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 2 }}>
            <Typography variant="h4" component="h1" sx={{ fontWeight: 700, color: 'text.primary' }}>
              {field.name}
            </Typography>
            <Box sx={{ display: 'flex', gap: 1, alignItems: 'center', flexWrap: 'wrap' }}>
              <Chip icon={<Park />} label={`${treesCount}/12 дерев`} sx={{ bgcolor: 'primary.light', color: 'primary.dark' }} />
              <Chip icon={<Warehouse />} label={`${totalWarehouse} плодів на складі`} sx={{ bgcolor: 'warning.light', color: 'warning.dark' }} />
            </Box>
          </Box>
        </Box>

        <Paper
          elevation={0}
          sx={{
            p: { xs: 0.5, sm: 1, md: 1.5 },
            borderRadius: 4,
            position: 'relative',
            overflow: 'hidden',
            background: 'linear-gradient(180deg, #b8d4a8 0%, #a5c99a 50%, #93bf8c 100%)',
            height: { xs: 'calc(100vh - 200px)', sm: 'calc(100vh - 180px)', md: 'calc(100vh - 160px)' },
            maxHeight: { xs: '500px', sm: '550px', md: '600px' },
            minHeight: '350px',
            '&::before': {
              content: '""', position: 'absolute', inset: 0,
              backgroundImage: `
                repeating-linear-gradient(90deg, transparent, transparent 4px, rgba(255,255,255,0.03) 4px, rgba(255,255,255,0.03) 8px),
                repeating-linear-gradient(0deg,  transparent, transparent 4px, rgba(0,0,0,0.015) 4px, rgba(0,0,0,0.015) 8px)`,
              pointerEvents: 'none',
            },
          }}
        >
          <Box sx={{
            display: 'grid',
            gridTemplateColumns: 'repeat(4, 1fr)',
            gridTemplateRows: 'repeat(3, 1fr)',
            gap: 0,
            width: '100%',
            height: '100%',
          }}>
            {field.slots.map(slot => (
              <TreeSlot
                key={slot.id}
                slot={slot}
                onPlant={(type, extraCost) => handlePlant(slot.slotNumber, type, extraCost)}
                onRemove={() => handleRemove(slot.slotNumber)}
                onHarvest={() => handleHarvest(slot.slotNumber)}
              />
            ))}
          </Box>
        </Paper>
      </Container>

      <Snackbar open={snackbar.open} autoHideDuration={4000}
        onClose={() => setSnackbar(s => ({ ...s, open: false }))}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}>
        <Alert onClose={() => setSnackbar(s => ({ ...s, open: false }))} severity={snackbar.severity} sx={{ width: '100%', borderRadius: 2 }}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}
