import { useState, useSyncExternalStore } from 'react';
import { Box, Container, Typography, Grid2 as Grid, Tab, Tabs, Alert, Card, CardContent, Button, Dialog, DialogTitle, DialogContent, DialogActions, TextField, Snackbar } from '@mui/material';
import { Grass, Storefront, Add, Park, MonetizationOn } from '@mui/icons-material';
import GardenerPanel from '@/components/gardener-panel';
import FieldCard from '@/components/field-card';
import AppBar from '@/components/app-bar';
import MarketTab from '@/components/market-tab';
import { useOrchard } from '@/hooks/use-orchard';
import { orchardStore } from '@/lib/orchard-store';

export default function HomePage() {
  const { fields, stats } = useOrchard();
  const isMockMode = useSyncExternalStore(
    orchardStore.subscribe,
    orchardStore.isMockMode,
    orchardStore.isMockMode,
  );
  const isLoading = useSyncExternalStore(
    orchardStore.subscribe,
    orchardStore.isLoading,
    orchardStore.isLoading,
  );
  const [tab, setTab] = useState(0);
  const [buyFieldOpen, setBuyFieldOpen] = useState(false);
  const [newFieldName, setNewFieldName] = useState('');
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({ open: false, message: '', severity: 'success' });
  
  const coins = useSyncExternalStore(orchardStore.subscribe, orchardStore.getCoins, orchardStore.getCoins);
  const fieldPrice = useSyncExternalStore(orchardStore.subscribe, orchardStore.getFieldPrice, orchardStore.getFieldPrice);
  
  const handleBuyField = async () => {
    if (coins < fieldPrice) {
      setSnackbar({ open: true, message: 'Недостатньо монет для покупки поля!', severity: 'error' });
      return;
    }
    if (!newFieldName.trim()) {
      setSnackbar({ open: true, message: 'Введіть назву поля!', severity: 'error' });
      return;
    }
    try {
      await orchardStore.buyField(newFieldName.trim());
      setSnackbar({ open: true, message: `Поле "${newFieldName}" успішно куплено!`, severity: 'success' });
      setBuyFieldOpen(false);
      setNewFieldName('');
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : 'Помилка при купівлі поля';
      setSnackbar({ open: true, message: msg, severity: 'error' });
    }
  };

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
      <AppBar />

      <Container maxWidth="xl" sx={{ py: 4 }}>
        {!isLoading && isMockMode && (
          <Alert severity="info" sx={{ mb: 3, borderRadius: 2 }}>
            Демо-режим: бекенд недоступний. Показуються тестові дані для перегляду інтерфейсу.
          </Alert>
        )}
        <Grid container spacing={4}>
          <Grid size={{ xs: 12, md: 8, lg: 9 }}>
            <Tabs
              value={tab}
              onChange={(_, v) => setTab(v)}
              sx={{
                mb: 3,
                '& .MuiTabs-indicator': { bgcolor: 'primary.main', height: 3, borderRadius: 2 },
              }}
            >
              <Tab
                icon={<Grass />}
                iconPosition="start"
                label="Мої поля"
                sx={{
                  fontWeight: 600,
                  fontSize: '0.95rem',
                  textTransform: 'none',
                  '&.Mui-selected': { color: 'primary.main' },
                }}
              />
              <Tab
                icon={<Storefront />}
                iconPosition="start"
                label="Маркет"
                sx={{
                  fontWeight: 600,
                  fontSize: '0.95rem',
                  textTransform: 'none',
                  '&.Mui-selected': { color: 'primary.main' },
                }}
              />
            </Tabs>

            {tab === 0 && (
              <Grid container spacing={3}>
                {fields.map((field) => (
                  <Grid key={field.id} size={{ xs: 12, sm: 6, lg: 4 }}>
                    <FieldCard field={field} />
                  </Grid>
                ))}
                
                {/* Buy new field card */}
                <Grid size={{ xs: 12, sm: 6, lg: 4 }}>
                  <Card
                    onClick={() => setBuyFieldOpen(true)}
                    sx={{
                      height: '100%',
                      minHeight: 280,
                      cursor: 'pointer',
                      borderRadius: 3,
                      border: '2px dashed',
                      borderColor: 'rgba(143, 188, 143, 0.4)',
                      bgcolor: 'rgba(143, 188, 143, 0.05)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      transition: 'all 0.3s ease',
                      '&:hover': {
                        borderColor: 'primary.main',
                        bgcolor: 'rgba(143, 188, 143, 0.12)',
                        transform: 'translateY(-4px)',
                        boxShadow: '0 8px 24px rgba(143, 188, 143, 0.15)',
                      },
                    }}
                  >
                    <CardContent sx={{ textAlign: 'center' }}>
                      <Box
                        sx={{
                          width: 72,
                          height: 72,
                          borderRadius: '50%',
                          bgcolor: 'rgba(143, 188, 143, 0.15)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          mx: 'auto',
                          mb: 2,
                        }}
                      >
                        <Add sx={{ fontSize: 36, color: 'primary.main' }} />
                      </Box>
                      <Typography variant="h6" fontWeight={700} color="text.primary" gutterBottom>
                        Купити нове поле
                      </Typography>
                      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 0.5 }}>
                        <MonetizationOn sx={{ fontSize: 20, color: '#b8860b' }} />
                        <Typography variant="body1" fontWeight={600} sx={{ color: '#b8860b' }}>
                          {fieldPrice} монет
                        </Typography>
                      </Box>
                      <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1 }}>
                        12 слотів для дерев
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>
              </Grid>
            )}

            {tab === 1 && <MarketTab />}
          </Grid>

          <Grid size={{ xs: 12, md: 4, lg: 3 }}>
            <GardenerPanel stats={stats} />
          </Grid>
        </Grid>
      </Container>
      
      {/* Buy Field Dialog */}
      <Dialog 
        open={buyFieldOpen} 
        onClose={() => setBuyFieldOpen(false)}
        maxWidth="xs"
        fullWidth
        PaperProps={{ sx: { borderRadius: 3 } }}
      >
        <DialogTitle sx={{ 
          bgcolor: 'primary.main', 
          color: 'white',
          display: 'flex',
          alignItems: 'center',
          gap: 1.5,
        }}>
          <Park />
          <Typography variant="h6" component="span" fontWeight={600}>
            Купити нове поле
          </Typography>
        </DialogTitle>
        <DialogContent sx={{ pt: 3 }}>
          <Box sx={{ 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center',
            gap: 1,
            p: 2,
            mb: 3,
            bgcolor: 'rgba(245, 166, 35, 0.1)',
            borderRadius: 2,
            border: '1px solid',
            borderColor: 'rgba(245, 166, 35, 0.3)',
          }}>
            <MonetizationOn sx={{ color: '#b8860b' }} />
            <Typography variant="h5" fontWeight={700} sx={{ color: '#b8860b' }}>
              {fieldPrice} монет
            </Typography>
          </Box>
          
          <Typography variant="body2" color="text.secondary" mb={2}>
            Ваш баланс: <strong>{coins} монет</strong>
            {coins < fieldPrice && (
              <Typography component="span" color="error.main" sx={{ ml: 1 }}>
                (недостатньо)
              </Typography>
            )}
          </Typography>
          
          <TextField
            fullWidth
            label="Назва поля"
            placeholder="Наприклад: Весняний сад"
            value={newFieldName}
            onChange={(e) => setNewFieldName(e.target.value)}
            sx={{ mb: 2 }}
          />
          
          <Box sx={{ bgcolor: 'rgba(143, 188, 143, 0.1)', p: 2, borderRadius: 2 }}>
            <Typography variant="subtitle2" gutterBottom color="text.primary">
              Що ви отримаєте:
            </Typography>
            <Typography variant="body2" color="text.secondary">
              - Нове поле з 12 слотами для дерев
            </Typography>
            <Typography variant="body2" color="text.secondary">
              - Можливість вирощувати більше фруктів
            </Typography>
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setBuyFieldOpen(false)} sx={{ borderRadius: 2 }}>
            Скасувати
          </Button>
          <Button 
            variant="contained" 
            onClick={handleBuyField}
            disabled={coins < fieldPrice}
            sx={{ borderRadius: 2, px: 3 }}
          >
            Купити
          </Button>
        </DialogActions>
      </Dialog>
      
      <Snackbar 
        open={snackbar.open} 
        autoHideDuration={4000} 
        onClose={() => setSnackbar(s => ({ ...s, open: false }))}
      >
        <Alert severity={snackbar.severity} onClose={() => setSnackbar(s => ({ ...s, open: false }))}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}