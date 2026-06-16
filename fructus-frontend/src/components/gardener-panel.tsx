import { useSyncExternalStore } from 'react';
import { Box, Paper, Typography, Divider } from '@mui/material';
import { Park, Grass, Inventory, MonetizationOn } from '@mui/icons-material';
import { OrchardStats } from '@/types/orchard';
import { orchardStore } from '@/lib/orchard-store';

interface GardenerPanelProps {
  stats: OrchardStats;
}

interface StatItemProps {
  icon: React.ReactNode;
  label: string;
  value: number | string;
  color: string;
  bgColor: string;
}

function StatItem({ icon, label, value, color, bgColor }: StatItemProps) {
  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 2,
        p: 1.5,
        borderRadius: 2,
        bgcolor: bgColor,
        transition: 'transform 0.2s ease',
        '&:hover': { transform: 'translateX(4px)' },
      }}
    >
      <Box sx={{ width: 40, height: 40, borderRadius: 2, bgcolor: color, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', flexShrink: 0 }}>
        {icon}
      </Box>
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
          {label}
        </Typography>
        <Typography variant="h6" sx={{ fontWeight: 700, color: 'text.primary' }}>
          {value}
        </Typography>
      </Box>
    </Box>
  );
}

export default function GardenerPanel({ stats }: GardenerPanelProps) {
  const coins = useSyncExternalStore(orchardStore.subscribe, orchardStore.getCoins, orchardStore.getCoins);
  const warehouse = useSyncExternalStore(orchardStore.subscribe, orchardStore.getWarehouse, orchardStore.getWarehouse);
  const warehouseTotal = Object.values(warehouse).reduce((sum, qty) => sum + qty, 0);
  const isMock = useSyncExternalStore(orchardStore.subscribe, orchardStore.isMockMode, orchardStore.isMockMode);

  return (
    <Paper
      elevation={0}
      sx={{
        p: 3,
        height: '100%',
        background: 'linear-gradient(180deg, #f5f9f0 0%, #e8f0e0 100%)',
        borderRadius: 4,
        border: '1px solid',
        borderColor: 'rgba(143, 188, 143, 0.2)',
        display: 'flex',
        flexDirection: 'column',
        gap: 2,
      }}
    >
      <Box>
        <Typography
          variant="overline"
          sx={{ color: 'text.secondary', letterSpacing: 1.5, fontWeight: 600, display: 'block' }}
        >
          Статистика саду
        </Typography>
        {isMock && (
          <Typography variant="caption" color="text.secondary">
            демо-режим
          </Typography>
        )}
      </Box>

      <Divider sx={{ borderColor: 'rgba(143, 188, 143, 0.2)' }} />

      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
        <StatItem icon={<Grass fontSize="small" />} label="Полів" value={stats.totalFields} color="#8fbc8f" bgColor="rgba(143, 188, 143, 0.1)" />
        <StatItem icon={<Park fontSize="small" />} label="Дерев посаджено" value={stats.totalTrees} color="#66bb6a" bgColor="rgba(102, 187, 106, 0.1)" />
        <StatItem icon={<Inventory fontSize="small" />} label="Плодів на складі" value={warehouseTotal} color="#d4a574" bgColor="rgba(212, 165, 116, 0.1)" />
        <StatItem icon={<MonetizationOn fontSize="small" />} label="Монет" value={coins} color="#f5a623" bgColor="rgba(245, 166, 35, 0.1)" />
      </Box>
    </Paper>
  );
}
