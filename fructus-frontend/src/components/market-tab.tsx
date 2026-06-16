import { useCallback, useEffect, useRef, useSyncExternalStore, useState } from 'react';
import {
  Box, Button, Card, CardContent, Chip, CircularProgress,
  Dialog, DialogActions, DialogContent, DialogTitle,
  Grid2 as Grid, Snackbar, Alert, TextField, Typography, Divider,
  IconButton, Slider, Stack, ButtonGroup,
} from '@mui/material';
import { ShoppingCart, Sell, SellOutlined, AllInclusive, Remove, Add } from '@mui/icons-material';
import { marketApi, MarketListing } from '@/lib/market-api';
import { orchardStore } from '@/lib/orchard-store';
import { FRUIT_TREES, FRUIT_TYPE_VALUES, FruitType } from '@/types/orchard';

const BUYER_NAME = 'Садівник Петро';

// Mock prices when backend is unavailable (PascalCase keys to match backend)
const MOCK_PRICES: Record<string, number> = {
  Apple: 5,
  Cherry: 8,
  Orange: 6,
  Pear: 7,
  Peach: 9,
  Lemon: 4,
};

export default function MarketTab() {
  // Live warehouse + coins from store
  const warehouse = useSyncExternalStore(orchardStore.subscribe, orchardStore.getWarehouse, orchardStore.getWarehouse);
  const coins     = useSyncExternalStore(orchardStore.subscribe, orchardStore.getCoins,     orchardStore.getCoins);
  const isMockMode = useSyncExternalStore(orchardStore.subscribe, orchardStore.isMockMode,  orchardStore.isMockMode);

  const [listings, setListings] = useState<MarketListing[]>([]);
  const [prices, setPrices]     = useState<Record<string, number>>({});
  const [loading, setLoading]   = useState(true);
  const [backendError, setBackendError] = useState(false);
  const [snack, setSnack]       = useState<{ msg: string; severity: 'success' | 'error' } | null>(null);

  const [buyDialog, setBuyDialog] = useState<{ open: boolean; listing: MarketListing | null }>({ open: false, listing: null });
  const [buyQty, setBuyQty]       = useState(1);
  
  // Sell dialog state
  const [sellDialog, setSellDialog] = useState<{ open: boolean; fruitType: string | null; maxQty: number }>({ open: false, fruitType: null, maxQty: 0 });
  const [sellQty, setSellQty] = useState(1);

  // nextUpdateAt приходить з сервера — просто відображаємо його
  const [nextUpdateAt, setNextUpdateAt] = useState<Date | null>(null);
  const [nextUpdate, setNextUpdate]     = useState<string>('');

  // Ref щоб уникнути паралельних викликів loadMarket
  const isLoadingRef = useRef(false);
  const lastReloadedForRef = useRef<number | null>(null);

  const loadMarket = useCallback(async () => {
    if (isLoadingRef.current) return; // вже завантажується — ігноруємо
    isLoadingRef.current = true;
    // setLoading(true);
    try {
      const [ls, pr] = await Promise.all([marketApi.getListings(), marketApi.getPrices()]);
      setListings(ls);
      setPrices(pr.prices);
      // Зберігаємо серверний nextUpdateAt — від нього відраховуємо таймер
      if (pr.nextUpdateAt) {
        const ts = new Date(pr.nextUpdateAt).getTime(); 
        // Порівнюємо числове значення (timestamp), а не посилання на об'єкт
        setNextUpdateAt(prev => (prev && prev.getTime() === ts ? prev : new Date(ts)));
      }

      setBackendError(false);
    } catch {
      setPrices(MOCK_PRICES);
      setListings([]);
      setBackendError(true);
      // Fallback при помилці: НЕ змінюємо nextUpdateAt щоб таймер не скинувся в 0
      // Якщо nextUpdateAt ще не встановлено — ставимо далеке майбутнє (через 1 год від РЕАЛЬНОГО часу, без offset)
      setNextUpdateAt(prev => {
        if (prev) return prev; // вже є — не чіпаємо
        const now = new Date();
        return new Date(now.getFullYear(), now.getMonth(), now.getDate(), now.getHours() + 1, 0, 0);
      });
    } finally {
      setLoading(false);
      isLoadingRef.current = false;
    }
  }, []);

  useEffect(() => { loadMarket(); }, [loadMarket]);

  // Після прискорення часу — одразу перезавантажуємо ціни і таймер з сервера
  useEffect(() => {
    const handler = () => loadMarket();
    window.addEventListener('time-accelerated', handler);
    window.addEventListener('prices-updated', handler);
    return () => {
      window.removeEventListener('time-accelerated', handler);
      window.removeEventListener('prices-updated', handler);
    };
  }, [loadMarket]);

  // Таймер: відраховує до nextUpdateAt що повертає сервер (вже враховує VirtualClock)
  useEffect(() => {
    if (!nextUpdateAt) return;

    const tick = () => {
      const secsLeft = Math.max(0, Math.floor((nextUpdateAt.getTime() - Date.now()) / 1000));
      const m = Math.floor(secsLeft / 60);
      const s = secsLeft % 60;
      setNextUpdate(`${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`);

      if (secsLeft === 0) {
        const key = nextUpdateAt.getTime();
        if (lastReloadedForRef.current !== key) {
          lastReloadedForRef.current = key;
          loadMarket(); // отримаємо новий nextUpdateAt з сервера
        }
      }
    };

    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [nextUpdateAt, loadMarket]);

  const handleBuy = async () => {
    if (!buyDialog.listing) return;
    try {
      const txn = await marketApi.buy({ listingId: buyDialog.listing.id, quantity: buyQty, buyerName: BUYER_NAME });
      setSnack({ msg: `Куплено ${txn.quantityBought} шт. за ${txn.totalPrice} монет!`, severity: 'success' });
      setBuyDialog({ open: false, listing: null });
      loadMarket();
    } catch (e: unknown) {
      setSnack({ msg: e instanceof Error ? e.message : 'Помилка купівлі', severity: 'error' });
    }
  };

  const fruitInfo = (type: string) =>
    FRUIT_TREES[type as FruitType] ?? { name: type, emoji: '🍑', color: '#999' };

  if (loading) return (
    <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 300 }}>
      <CircularProgress sx={{ color: 'primary.main' }} />
    </Box>
  );

  const warehouseTotal = Object.values(warehouse).reduce((a, b) => a + b, 0);

  // Sell handler with quantity
  const handleSell = async (fruitType: FruitType, quantity: number) => {
    const info = fruitInfo(fruitType);
    try {
      if (!isMockMode && !backendError) {
        // Use sellFruits which updates warehouse + coins + syncs store
        const earned = await orchardStore.sellFruits(fruitType, quantity);
        setSnack({ msg: `Продано ${quantity} шт. ${info.name} за ${earned} монет!`, severity: 'success' });
      } else {
        const price = prices[fruitType] ?? MOCK_PRICES[fruitType] ?? 5;
        const totalEarned = price * quantity;
        setSnack({ msg: `Продано ${quantity} шт. ${info.name} за ${totalEarned} монет! (демо)`, severity: 'success' });
      }
      setSellDialog({ open: false, fruitType: null, maxQty: 0 });
      // Не робимо loadMarket() — warehouse оновлюється оптимістично в store
    } catch (e: unknown) {
      setSnack({ msg: e instanceof Error ? e.message : 'Помилка продажу', severity: 'error' });
    }
  };
  
  // Open sell dialog
  const openSellDialog = (fruitType: FruitType, maxQty: number) => {
    setSellDialog({ open: true, fruitType, maxQty });
    setSellQty(1);
  };
  
  // Sell all fruits of a type
  const handleSellAll = async (fruitType: FruitType, quantity: number) => {
    await handleSell(fruitType, quantity);
  };

  return (
    <Box>
      {/* Header */}
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3} flexWrap="wrap" gap={1}>
        <Box>
          <Typography variant="h6" fontWeight={600}>
            Маркет фруктів
          </Typography>
          <Typography variant="caption" color="text.secondary">
            Ціни змінюються щогодини
          </Typography>
        </Box>
        {!backendError && nextUpdate && (
          <Box textAlign="right">
            <Typography variant="caption" color="text.secondary">Оновлення цін через</Typography>
            <Typography variant="h6" fontWeight={700} color="primary.main" lineHeight={1}>
              {nextUpdate}
            </Typography>
          </Box>
        )}
      </Box>

      {/* Fruit cards grid */}
      <Grid container spacing={2}>
        {FRUIT_TYPE_VALUES.map((fruitType) => {
          const info = FRUIT_TREES[fruitType];
          const price = prices[fruitType] ?? MOCK_PRICES[fruitType] ?? 0;
          const quantity = warehouse[fruitType] ?? 0;
          const totalValue = price * quantity;
          
          return (
            <Grid key={fruitType} size={{ xs: 12, sm: 6, md: 4 }}>
              <Card
                elevation={0}
                sx={{
                  borderRadius: 3,
                  overflow: 'hidden',
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  border: '1px solid',
                  borderColor: quantity > 0 ? `${info.color}40` : 'divider',
                  bgcolor: quantity > 0 ? `${info.color}08` : 'background.paper',
                  transition: 'all 0.25s ease',
                  '&:hover': {
                    borderColor: info.color,
                    boxShadow: `0 8px 24px ${info.color}25`,
                    transform: 'translateY(-2px)',
                  },
                }}
              >
                <CardContent sx={{ p: 0, '&:last-child': { pb: 0 } }}>
                  {/* Header with fruit info */}
                  <Box
                    sx={{
                      background: `linear-gradient(135deg, ${info.color}20 0%, ${info.color}08 100%)`,
                      p: 2,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 2,
                    }}
                  >
                    {/* Fruit icon with background */}
                    <Box
                      sx={{
                        width: 56,
                        height: 56,
                        borderRadius: 3,
                        bgcolor: 'white',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        boxShadow: `0 4px 12px ${info.color}30`,
                        flexShrink: 0,
                      }}
                    >
                      <Typography fontSize={32}>{info.emoji}</Typography>
                    </Box>
                    
                    {/* Name and stats */}
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Typography variant="h6" fontWeight={700} sx={{ color: 'text.primary', lineHeight: 1.2 }}>
                        {info.name}
                      </Typography>
                      <Box sx={{ display: 'flex', gap: 1.5, mt: 0.5, flexWrap: 'wrap' }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                          <Typography variant="caption" color="text.secondary">Ціна:</Typography>
                          <Typography variant="body2" fontWeight={700} sx={{ color: '#b8860b' }}>
                            {price} мон.
                          </Typography>
                          {/* Підказка що ціна динамічна */}
                          {price < (MOCK_PRICES[fruitType] ?? 5) && (
                            <Typography variant="caption" sx={{ color: 'error.main', fontWeight: 700 }}>
                              ↓
                            </Typography>
                          )}
                        </Box>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                          <Typography variant="caption" color="text.secondary">На складі:</Typography>
                          <Typography variant="body2" fontWeight={700} sx={{ color: quantity > 0 ? 'success.main' : 'text.disabled' }}>
                            {quantity} шт.
                          </Typography>
                        </Box>
                      </Box>
                    </Box>
                  </Box>

                  {/* Action buttons */}
                  <Box sx={{ p: 2, pt: 1.5 }}>
                    {/* Завжди показуємо рядок "Загальна вартість" щоб картки мали однакову висоту */}
                    <Box sx={{ 
                      display: 'flex', 
                      alignItems: 'center', 
                      justifyContent: 'space-between',
                      mb: 1.5,
                      px: 1.5,
                      py: 1,
                      bgcolor: 'rgba(245, 166, 35, 0.1)',
                      borderRadius: 2,
                    }}>
                      <Typography variant="caption" color="text.secondary">
                        Загальна вартість:
                      </Typography>
                      <Typography variant="body2" fontWeight={700} sx={{ color: quantity > 0 ? '#b8860b' : 'text.disabled' }}>
                        {totalValue} монет
                      </Typography>
                    </Box>
                    
                    <Stack direction="row" spacing={1}>
                      {/* Sell quantity button */}
                      <Button 
                        fullWidth 
                        variant="outlined"
                        size="medium"
                        startIcon={<SellOutlined />}
                        disabled={quantity === 0}
                        onClick={() => openSellDialog(fruitType, quantity)}
                        sx={{ 
                          borderColor: info.color,
                          color: info.color,
                          borderRadius: 2,
                          textTransform: 'none',
                          fontWeight: 600,
                          py: 1,
                          '&:hover': {
                            borderColor: info.color,
                            bgcolor: `${info.color}15`,
                          },
                          '&:disabled': {
                            borderColor: 'divider',
                            color: 'text.disabled',
                          },
                        }}
                      >
                        Продати
                      </Button>
                      
                      {/* Sell all button */}
                      <Button 
                        fullWidth 
                        variant="contained"
                        size="medium"
                        startIcon={<AllInclusive />}
                        disabled={quantity === 0}
                        onClick={() => handleSellAll(fruitType, quantity)}
                        sx={{ 
                          bgcolor: info.color,
                          borderRadius: 2,
                          textTransform: 'none',
                          fontWeight: 600,
                          py: 1,
                          boxShadow: `0 4px 12px ${info.color}40`,
                          '&:hover': {
                            bgcolor: info.color,
                            filter: 'brightness(0.9)',
                            boxShadow: `0 6px 16px ${info.color}50`,
                          },
                          '&:disabled': {
                            bgcolor: '#e0e0e0',
                            boxShadow: 'none',
                          },
                        }}
                      >
                        Все ({quantity})
                      </Button>
                    </Stack>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          );
        })}
      </Grid>

      {/* Listings section */}
      {listings.length > 0 && (
        <>
          <Divider sx={{ my: 3 }} />
          
          <Typography variant="caption" color="text.secondary" sx={{ textTransform: 'uppercase', letterSpacing: 1 }}>
            Оголошення на маркеті ({listings.length})
          </Typography>

          <Grid container spacing={2} mt={0.5}>
            {listings.map(listing => {
              const info = fruitInfo(listing.fruitType);
              return (
                <Grid key={listing.id} size={{ xs: 12, sm: 6, lg: 4 }}>
                  <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 3, height: '100%' }}>
                    <CardContent>
                      <Box display="flex" alignItems="center" gap={1} mb={1}>
                        <Typography fontSize={28}>{info.emoji}</Typography>
                        <Box flex={1}>
                          <Typography fontWeight={600}>{info.name}</Typography>
                          <Typography variant="body2" color="text.secondary">{listing.sellerName}</Typography>
                        </Box>
                      </Box>
                      <Box display="flex" justifyContent="space-between" mb={2}>
                        <Chip size="small" label={`${listing.quantity} шт.`} sx={{ bgcolor: '#e8f5e9' }} />
                        <Chip size="small" label={`${listing.pricePerUnit} мон./шт.`} sx={{ bgcolor: '#fff8e1', fontWeight: 600 }} />
                      </Box>
                      <Button fullWidth variant="contained" size="small" startIcon={<ShoppingCart />}
                        onClick={() => { setBuyDialog({ open: true, listing }); setBuyQty(1); }}
                        sx={{ bgcolor: 'primary.main', borderRadius: 2 }}>
                        Купити
                      </Button>
                    </CardContent>
                  </Card>
                </Grid>
              );
            })}
          </Grid>
        </>
      )}

      {/* Buy dialog */}
      <Dialog open={buyDialog.open} onClose={() => setBuyDialog({ open: false, listing: null })} maxWidth="xs" fullWidth>
        <DialogTitle>Купити {buyDialog.listing && fruitInfo(buyDialog.listing.fruitType).name}</DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary" mb={2}>
            Доступно: {buyDialog.listing?.quantity} шт. · {buyDialog.listing?.pricePerUnit} мон./шт.
          </Typography>
          <TextField fullWidth type="number" label="Кількість" value={buyQty}
            onChange={e => setBuyQty(Math.max(1, Math.min(buyDialog.listing?.quantity ?? 1, +e.target.value)))}
            inputProps={{ min: 1, max: buyDialog.listing?.quantity }} />
          {buyDialog.listing && (
            <Typography mt={1} fontWeight={600}>
              Разом: {(buyDialog.listing.pricePerUnit * buyQty).toFixed(2)} монет
            </Typography>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setBuyDialog({ open: false, listing: null })}>Скасувати</Button>
          <Button variant="contained" onClick={handleBuy} sx={{ bgcolor: 'primary.main' }}>Купити</Button>
        </DialogActions>
      </Dialog>

      {/* Sell dialog */}
      <Dialog 
        open={sellDialog.open} 
        onClose={() => setSellDialog({ open: false, fruitType: null, maxQty: 0 })} 
        maxWidth="xs" 
        fullWidth
        PaperProps={{
          sx: { borderRadius: 3, overflow: 'hidden' }
        }}
      >
        {sellDialog.fruitType && (() => {
          const info = fruitInfo(sellDialog.fruitType);
          const price = prices[sellDialog.fruitType] ?? MOCK_PRICES[sellDialog.fruitType] ?? 0;
          const totalPrice = price * sellQty;
          
          return (
            <>
              <Box sx={{ 
                background: `linear-gradient(135deg, ${info.color}30 0%, ${info.color}10 100%)`,
                p: 3,
                display: 'flex',
                alignItems: 'center',
                gap: 2,
              }}>
                <Box
                  sx={{
                    width: 64,
                    height: 64,
                    borderRadius: 3,
                    bgcolor: 'white',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: `0 4px 16px ${info.color}40`,
                  }}
                >
                  <Typography fontSize={40}>{info.emoji}</Typography>
                </Box>
                <Box>
                  <Typography variant="h5" fontWeight={700}>
                    Продати {info.name}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Ціна: {price} монет за штуку
                  </Typography>
                </Box>
              </Box>
              
              <DialogContent sx={{ pt: 3 }}>
                <Typography variant="body2" color="text.secondary" mb={2}>
                  На складі: <strong>{sellDialog.maxQty} шт.</strong>
                </Typography>
                
                {/* Quantity selector */}
                <Box sx={{ mb: 3 }}>
                  <Typography variant="subtitle2" gutterBottom>
                    Кількість для продажу:
                  </Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <IconButton 
                      size="small"
                      onClick={() => setSellQty(Math.max(1, sellQty - 1))}
                      disabled={sellQty <= 1}
                      sx={{ 
                        bgcolor: 'action.hover',
                        '&:hover': { bgcolor: 'action.selected' },
                      }}
                    >
                      <Remove />
                    </IconButton>
                    
                    <TextField
                      value={sellQty}
                      onChange={(e) => setSellQty(Math.max(1, Math.min(sellDialog.maxQty, parseInt(e.target.value) || 1)))}
                      type="number"
                      size="small"
                      inputProps={{ 
                        min: 1, 
                        max: sellDialog.maxQty,
                        style: { textAlign: 'center', fontWeight: 700, fontSize: '1.25rem' }
                      }}
                      sx={{ width: 100 }}
                    />
                    
                    <IconButton 
                      size="small"
                      onClick={() => setSellQty(Math.min(sellDialog.maxQty, sellQty + 1))}
                      disabled={sellQty >= sellDialog.maxQty}
                      sx={{ 
                        bgcolor: 'action.hover',
                        '&:hover': { bgcolor: 'action.selected' },
                      }}
                    >
                      <Add />
                    </IconButton>
                  </Box>
                  
                  {/* Slider for quantity */}
                  {sellDialog.maxQty > 1 && (
                    <Slider
                      value={sellQty}
                      onChange={(_, value) => setSellQty(value as number)}
                      min={1}
                      max={sellDialog.maxQty}
                      sx={{ 
                        mt: 2,
                        color: info.color,
                        '& .MuiSlider-thumb': {
                          '&:hover, &.Mui-focusVisible': {
                            boxShadow: `0 0 0 8px ${info.color}30`,
                          },
                        },
                      }}
                    />
                  )}
                  
                  {/* Quick select buttons */}
                  <ButtonGroup size="small" sx={{ mt: 2, display: 'flex', justifyContent: 'center' }}>
                    <Button 
                      onClick={() => setSellQty(1)}
                      variant={sellQty === 1 ? 'contained' : 'outlined'}
                      sx={{ textTransform: 'none' }}
                    >
                      1 шт.
                    </Button>
                    {sellDialog.maxQty >= 5 && (
                      <Button 
                        onClick={() => setSellQty(5)}
                        variant={sellQty === 5 ? 'contained' : 'outlined'}
                        sx={{ textTransform: 'none' }}
                      >
                        5 шт.
                      </Button>
                    )}
                    {sellDialog.maxQty >= 10 && (
                      <Button 
                        onClick={() => setSellQty(10)}
                        variant={sellQty === 10 ? 'contained' : 'outlined'}
                        sx={{ textTransform: 'none' }}
                      >
                        10 шт.
                      </Button>
                    )}
                    <Button 
                      onClick={() => setSellQty(sellDialog.maxQty)}
                      variant={sellQty === sellDialog.maxQty ? 'contained' : 'outlined'}
                      sx={{ textTransform: 'none' }}
                    >
                      Все
                    </Button>
                  </ButtonGroup>
                </Box>
                
                {/* Total price display */}
                <Box sx={{ 
                  p: 2, 
                  bgcolor: 'rgba(245, 166, 35, 0.1)', 
                  borderRadius: 2,
                  border: '1px solid',
                  borderColor: 'rgba(245, 166, 35, 0.3)',
                }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Typography variant="body1" color="text.secondary">
                      Ви отримаєте:
                    </Typography>
                    <Typography variant="h5" fontWeight={700} sx={{ color: '#b8860b' }}>
                      {totalPrice} монет
                    </Typography>
                  </Box>
                </Box>
              </DialogContent>
              
              <DialogActions sx={{ p: 2, pt: 0 }}>
                <Button 
                  onClick={() => setSellDialog({ open: false, fruitType: null, maxQty: 0 })}
                  sx={{ borderRadius: 2 }}
                >
                  Скасувати
                </Button>
                <Button 
                  variant="contained" 
                  onClick={() => handleSell(sellDialog.fruitType as FruitType, sellQty)}
                  startIcon={<Sell />}
                  sx={{ 
                    bgcolor: info.color, 
                    borderRadius: 2,
                    px: 3,
                    '&:hover': {
                      bgcolor: info.color,
                      filter: 'brightness(0.9)',
                    },
                  }}
                >
                  Продати {sellQty} шт.
                </Button>
              </DialogActions>
            </>
          );
        })()}
      </Dialog>

      <Snackbar open={!!snack} autoHideDuration={4000} onClose={() => setSnack(null)}>
        <Alert severity={snack?.severity ?? 'success'} onClose={() => setSnack(null)}>{snack?.msg}</Alert>
      </Snackbar>
    </Box>
  );
}