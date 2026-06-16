import {
  AppBar as MuiAppBar, Toolbar, Typography, Box, Container,
  Chip, Button, Tooltip, Avatar, CircularProgress,
  Dialog, DialogTitle, DialogContent, DialogActions,
  Slider,
} from '@mui/material';
import { Spa, Logout, FastForward } from '@mui/icons-material';
import { Link, useNavigate } from 'react-router-dom';
import { useSyncExternalStore, useState } from 'react';
import { orchardStore } from '@/lib/orchard-store';
import { clearAuth, getStoredUsername } from '@/lib/auth-api';

function formatMinutes(m: number) {
  if (m < 60) return `${m} хв`;
  const h = Math.floor(m / 60);
  const rem = m % 60;
  return rem === 0 ? `${h} год` : `${h} год ${rem} хв`;
}

export default function AppBar() {
  const coins    = useSyncExternalStore(orchardStore.subscribe, orchardStore.getCoins, orchardStore.getCoins);
  const navigate = useNavigate();
  const username = getStoredUsername() || 'Гість';
  const initials = username.replace(/[^a-zA-Zа-яА-ЯёЁіІїЇєЄ]/g, '').slice(0, 2).toUpperCase() || '?';
const isDemo = username === 'admin'; // Тільки адмін має доступ до демо-фіч

  const [dialogOpen, setDialogOpen]     = useState(false);
  const [minutes, setMinutes]           = useState(60);
  const [accelerating, setAccelerating] = useState(false);

  const handleAccelerate = async () => {
    setAccelerating(true);
    try {
      await orchardStore.accelerateAllFields(minutes);
      window.dispatchEvent(new CustomEvent('time-accelerated', { detail: { minutes } }));
    } finally {
      setAccelerating(false);
      setDialogOpen(false);
    }
  };

  const handleLogout = () => {
    clearAuth();
    navigate('/login');
  };

  const chipSx = {
    height: 36,
    borderRadius: '18px',
    fontWeight: 700,
    fontSize: '0.875rem',
    px: 0.5,
    border: '1px solid',
    '& .MuiChip-label': { px: 1.5 },
  };

  // Мітки ползунка
  const sliderMarks = [
    { value: 30,   label: '30 хв' },
    { value: 120,  label: '2 год' },
    { value: 360,  label: '6 год' },
    { value: 720,  label: '12 год' },
    { value: 1440, label: '24 год' },
  ];

  return (
    <>
      <MuiAppBar
        position="sticky"
        elevation={0}
        sx={{
          bgcolor: 'rgba(255,255,255,0.95)',
          backdropFilter: 'blur(12px)',
          borderBottom: '1px solid',
          borderColor: 'rgba(143,188,143,0.25)',
        }}
      >
        <Container maxWidth="xl">
          <Toolbar disableGutters sx={{ minHeight: { xs: 56, sm: 64 }, justifyContent: 'space-between' }}>

            {/* Logo */}
            <Box
              component={Link} to="/"
              sx={{
                display: 'flex', alignItems: 'center', gap: 1.5,
                textDecoration: 'none', color: 'inherit',
                transition: 'transform 0.2s ease',
                '&:hover': { transform: 'scale(1.02)' },
              }}
            >
              <Box sx={{
                width: 40, height: 40, borderRadius: 2.5,
                background: 'linear-gradient(135deg, #8fbc8f 0%, #5a8a5a 100%)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                boxShadow: '0 2px 8px rgba(143,188,143,0.4)',
              }}>
                <Spa sx={{ color: 'white', fontSize: 24 }} />
              </Box>
              <Box>
                <Typography variant="h5" component="span"
                  sx={{ fontWeight: 800, color: 'primary.dark', letterSpacing: '-0.5px', display: 'block', lineHeight: 1.1 }}>
                  Fructus
                </Typography>
                <Typography variant="caption"
                  sx={{ color: 'text.secondary', fontSize: '0.65rem', textTransform: 'uppercase', letterSpacing: 1 }}>
                  Фруктовий Сад
                </Typography>
              </Box>
            </Box>

            {/* Right */}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>

              {/* Додана умова на початку */}
              {isDemo && <Tooltip title="Прискорити ріст дерев і час до оновлення цін">
                <Button
                  onClick={() => setDialogOpen(true)}
                  size="small"
                  startIcon={<FastForward fontSize="small" />}
                  sx={{
                    minWidth: 0, px: 1.5, py: 0.75, borderRadius: 2,
                    fontSize: '0.75rem', fontWeight: 600, textTransform: 'none',
                    color: '#5a8a5a',
                    bgcolor: 'rgba(143,188,143,0.12)',
                    border: '1px solid rgba(143,188,143,0.35)',
                    '&:hover': { bgcolor: 'rgba(143,188,143,0.22)' },
                  }}
                >
                  +Час
                </Button>
              </Tooltip>} {/* Оця фігурна дужка додалася скриптом через new_end */}

              {/* Coins */}
              <Chip
                icon={<Box component="span" sx={{ fontSize: '1rem', ml: 0.5 }}>🪙</Box>}
                label={`${coins} монет`}
                sx={{ ...chipSx, bgcolor: 'rgba(245,166,35,0.1)', borderColor: 'rgba(245,166,35,0.35)', color: '#b8860b' }}
              />

              {/* User */}
              <Chip
                avatar={
                  <Avatar sx={{ width: 26, height: 26, fontSize: '0.65rem', fontWeight: 700, bgcolor: 'primary.main', color: 'white', ml: '2px !important' }}>
                    {initials}
                  </Avatar>
                }
                label={username}
                sx={{
                  ...chipSx,
                  bgcolor: 'rgba(143,188,143,0.1)', borderColor: 'rgba(143,188,143,0.35)', color: 'primary.dark',
                  maxWidth: 160,
                  '& .MuiChip-label': { px: 1.5, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
                }}
              />

              {/* Logout */}
              <Tooltip title="Вийти з акаунту">
                <Button
                  onClick={handleLogout}
                  size="small"
                  sx={{ minWidth: 0, p: 1, borderRadius: 2, color: 'text.secondary', '&:hover': { bgcolor: 'rgba(239,68,68,0.08)', color: 'error.main' } }}
                >
                  <Logout fontSize="small" />
                </Button>
              </Tooltip>
            </Box>
          </Toolbar>
        </Container>
      </MuiAppBar>

      {/* ── Діалог прискорення часу ─────────────────────────────────────────── */}
      <Dialog
        open={dialogOpen}
        onClose={() => !accelerating && setDialogOpen(false)}
        maxWidth="sm"
        fullWidth
        PaperProps={{ sx: { borderRadius: 3 } }}
      >
        <DialogTitle sx={{ pb: 0, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 1 }}>
          <FastForward color="primary" /> Прискорити час
        </DialogTitle>

        <DialogContent sx={{ pt: 2 }}>
          <Typography variant="body2" color="text.secondary" mb={3}>
            Перемотує PlantedAt дерев і таймер маркету назад. Якщо додана кількість
            перетне наступну годину — ціни оновляться автоматично.
          </Typography>

          {/* Ползунок */}
          <Typography variant="subtitle2" gutterBottom>
            Додати: <strong style={{ color: '#5a8a5a' }}>{formatMinutes(minutes)}</strong>
          </Typography>

          <Box sx={{ px: 1, pb: 1 }}>
            <Slider
              value={minutes}
              onChange={(_, v) => setMinutes(v as number)}
              min={10}
              max={1440}
              step={10}
              marks={sliderMarks}
              valueLabelDisplay="auto"
              valueLabelFormat={formatMinutes}
              sx={{
                color: 'primary.main',
                '& .MuiSlider-markLabel': { fontSize: '0.7rem' },
                '& .MuiSlider-thumb:hover, & .MuiSlider-thumb.Mui-focusVisible': {
                  boxShadow: '0 0 0 8px rgba(143,188,143,0.25)',
                },
              }}
            />
          </Box>

          {/* Підсумок */}
          <Box sx={{ mt: 1, p: 1.5, bgcolor: 'rgba(143,188,143,0.1)', borderRadius: 2, display: 'flex', gap: 3 }}>
            <Box>
              <Typography variant="caption" color="text.secondary">Ріст дерев</Typography>
              <Typography variant="body2" fontWeight={700} color="primary.dark">
                +{formatMinutes(minutes)}
              </Typography>
            </Box>
            <Box>
              <Typography variant="caption" color="text.secondary">Таймер маркету</Typography>
              <Typography variant="body2" fontWeight={700} color="primary.dark">
                -{formatMinutes(minutes)}
              </Typography>
            </Box>
          </Box>
        </DialogContent>

        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setDialogOpen(false)} disabled={accelerating} sx={{ borderRadius: 2 }}>
            Скасувати
          </Button>
          <Button
            variant="contained"
            onClick={handleAccelerate}
            disabled={accelerating}
            startIcon={accelerating ? <CircularProgress size={16} color="inherit" /> : <FastForward />}
            sx={{ borderRadius: 2, px: 3 }}
          >
            {accelerating ? 'Застосовуємо...' : 'Застосувати'}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
