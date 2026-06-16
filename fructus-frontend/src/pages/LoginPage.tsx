import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box, Container, Typography, TextField, Button, Alert,
  Tabs, Tab, CircularProgress, Paper,
} from '@mui/material';
import { Spa, Person, Lock } from '@mui/icons-material';
import { login, register } from '@/lib/auth-api';

export default function LoginPage() {
  const navigate = useNavigate();
  const [tab, setTab] = useState<0 | 1>(0);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    setError('');
    if (!username.trim() || !password.trim()) {
      setError('Заповніть усі поля');
      return;
    }
    setLoading(true);
    try {
      if (tab === 0) {
        await login(username.trim(), password.trim());
      } else {
        await register(username.trim(), password.trim());
      }
      navigate('/');
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Сталася помилка');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        bgcolor: 'background.default',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(135deg, #f0f7f0 0%, #e8f4e8 50%, #f5f0e8 100%)',
      }}
    >
      <Container maxWidth="xs">
        {/* Logo */}
        <Box sx={{ textAlign: 'center', mb: 4 }}>
          <Box
            sx={{
              width: 72,
              height: 72,
              borderRadius: 3,
              background: 'linear-gradient(135deg, #8fbc8f 0%, #5a8a5a 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              mx: 'auto',
              mb: 2,
              boxShadow: '0 8px 24px rgba(143, 188, 143, 0.4)',
            }}
          >
            <Spa sx={{ color: 'white', fontSize: 40 }} />
          </Box>
          <Typography variant="h4" fontWeight={800} color="primary.dark" letterSpacing="-0.5px">
            Fructus
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Фруктовий Сад 🍎
          </Typography>
        </Box>

        <Paper elevation={0} sx={{ borderRadius: 3, border: '1px solid rgba(143,188,143,0.25)', overflow: 'hidden' }}>
          <Tabs
            value={tab}
            onChange={(_, v) => { setTab(v); setError(''); }}
            variant="fullWidth"
            sx={{
              bgcolor: 'rgba(143,188,143,0.08)',
              '& .MuiTabs-indicator': { bgcolor: 'primary.main', height: 3 },
            }}
          >
            <Tab label="Увійти" sx={{ fontWeight: 600, textTransform: 'none' }} />
            <Tab label="Реєстрація" sx={{ fontWeight: 600, textTransform: 'none' }} />
          </Tabs>

          <Box sx={{ p: 3 }}>
            {error && (
              <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }}>
                {error}
              </Alert>
            )}

            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <TextField
                fullWidth
                label="Нікнейм"
                value={username}
                onChange={e => setUsername(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleSubmit()}
                InputProps={{ startAdornment: <Person sx={{ mr: 1, color: 'text.secondary', fontSize: 20 }} /> }}
                sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
              />
              <TextField
                fullWidth
                label="Пароль"
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleSubmit()}
                InputProps={{ startAdornment: <Lock sx={{ mr: 1, color: 'text.secondary', fontSize: 20 }} /> }}
                sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
              />

              <Button
                fullWidth
                variant="contained"
                size="large"
                onClick={handleSubmit}
                disabled={loading}
                sx={{ borderRadius: 2, py: 1.5, fontWeight: 700, fontSize: '1rem', textTransform: 'none' }}
              >
                {loading ? <CircularProgress size={24} color="inherit" /> : tab === 0 ? 'Увійти' : 'Зареєструватись'}
              </Button>
            </Box>
          </Box>
        </Paper>
      </Container>
    </Box>
  );
}
