import { Card, CardContent, Typography, Box, Chip, LinearProgress } from '@mui/material';
import { Park, Add } from '@mui/icons-material';
import { Link } from 'react-router-dom';
import { Field } from '@/types/orchard';

interface FieldCardProps {
  field: Field;
}

export default function FieldCard({ field }: FieldCardProps) {
  const treesCount = field.slots.filter(s => s.tree).length;
  const emptySlots = 12 - treesCount;
  const fruitsTotal = field.slots.reduce((sum, s) => sum + (s.tree?.fruitsProduced || 0), 0);
  const progress = (treesCount / 12) * 100;

  return (
    <Link to={`/field/${field.id}`} style={{ textDecoration: 'none' }}>
      <Card
        sx={{
          cursor: 'pointer',
          overflow: 'hidden',
          bgcolor: 'background.paper',
          borderRadius: 3,
          border: '1px solid',
          borderColor: 'rgba(143, 188, 143, 0.2)',
          boxShadow: '0 2px 12px rgba(143, 188, 143, 0.08)',
          transition: 'all 0.3s ease',
          '&:hover': {
            '& .field-image': { transform: 'scale(1.08)' },
            borderColor: 'primary.main',
            boxShadow: '0 8px 32px rgba(143, 188, 143, 0.2)',
            transform: 'translateY(-4px)',
          },
        }}
      >
        <Box sx={{ position: 'relative', overflow: 'hidden', height: 160 }}>
          {/* Красивий зелений градієнт замість зображення */}
          <Box
            className="field-image"
            sx={{
              height: '100%',
              background: (() => {
                const gradients = [
                  'linear-gradient(135deg, #56ab2f 0%, #a8e063 100%)',
                  'linear-gradient(135deg, #11998e 0%, #38ef7d 100%)',
                  'linear-gradient(135deg, #1a6b3c 0%, #4caf50 50%, #8bc34a 100%)',
                  'linear-gradient(135deg, #2d5a27 0%, #52b788 100%)',
                  'linear-gradient(135deg, #3d7a4e 0%, #74c69d 100%)',
                ];
                // Детермінований вибір за id поля
                const idx = field.id.charCodeAt(0) % gradients.length;
                return gradients[idx];
              })(),
              transition: 'transform 0.4s ease',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Typography sx={{ fontSize: '4rem', opacity: 0.25 }}>🌳</Typography>
          </Box>
          <Box
            sx={{
              position: 'absolute',
              inset: 0,
              background: 'linear-gradient(180deg, transparent 40%, rgba(0,0,0,0.65) 100%)',
            }}
          />
          {/* Назва поля поверх картинки */}
          <Box sx={{ position: 'absolute', bottom: 0, left: 0, right: 0, p: 2 }}>
            <Typography variant="h6" sx={{ color: 'white', fontWeight: 700, textShadow: '0 2px 4px rgba(0,0,0,0.3)' }}>
              {field.name}
            </Typography>
          </Box>
          {/* Бейдж з плодами */}
          {fruitsTotal > 0 && (
            <Box
              sx={{
                position: 'absolute',
                top: 12,
                right: 12,
                bgcolor: 'warning.main',
                color: 'warning.contrastText',
                px: 1.5,
                py: 0.5,
                borderRadius: 2,
                fontSize: '0.75rem',
                fontWeight: 700,
                boxShadow: '0 2px 8px rgba(0,0,0,0.2)',
              }}
            >
              🍎 {fruitsTotal} плодів
            </Box>
          )}
        </Box>

        <CardContent sx={{ p: 2 }}>
          <Box sx={{ mb: 2 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
              <Typography variant="caption" color="text.secondary">
                Заповненість поля
              </Typography>
              <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600 }}>
                {treesCount}/12
              </Typography>
            </Box>
            <LinearProgress
              variant="determinate"
              value={progress}
              sx={{
                height: 6,
                borderRadius: 3,
                bgcolor: 'rgba(143, 188, 143, 0.15)',
                '& .MuiLinearProgress-bar': {
                  bgcolor: progress === 100 ? 'success.main' : 'primary.main',
                  borderRadius: 3,
                },
              }}
            />
          </Box>

          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
            <Chip
              size="small"
              icon={<Park fontSize="small" />}
              label={`${treesCount} дерев`}
              sx={{ bgcolor: 'rgba(143, 188, 143, 0.12)', color: 'text.primary', fontWeight: 500, '& .MuiChip-icon': { color: 'primary.main' } }}
            />
            {emptySlots > 0 && (
              <Chip
                size="small"
                icon={<Add fontSize="small" />}
                label={`${emptySlots} вільних`}
                sx={{ bgcolor: 'rgba(168, 213, 162, 0.12)', color: 'text.secondary', fontWeight: 500, '& .MuiChip-icon': { color: 'success.main' } }}
              />
            )}
          </Box>
        </CardContent>
      </Card>
    </Link>
  );
}