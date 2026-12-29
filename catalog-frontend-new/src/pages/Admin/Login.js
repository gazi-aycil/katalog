import { useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { Alert, Box, Button, IconButton, InputAdornment, Link, Paper, TextField, Typography } from '@mui/material';
import VisibilityIcon from '@mui/icons-material/VisibilityOutlined';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOffOutlined';
import { Logo } from '../../components/Layout/Logo';
import { login } from '../../services/auth';
import usePageTitle from '../../utils/usePageTitle';

export default function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  usePageTitle('Yönetim girişi');

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(username, password);
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  };

  const passwordToggle = (
    <InputAdornment position="end">
      <IconButton edge="end" aria-label={showPassword ? 'Şifreyi gizle' : 'Şifreyi göster'} onClick={() => setShowPassword(!showPassword)}>
        {showPassword ? <VisibilityOffIcon /> : <VisibilityIcon />}
      </IconButton>
    </InputAdornment>
  );

  return (
    <Box component="main" sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 3, p: 2 }}>
      <Logo height={76} />
      <Paper component="form" variant="outlined" onSubmit={handleSubmit} sx={{ p: { xs: 3, sm: 4 }, width: '100%', maxWidth: 400 }}>
        <Typography variant="h5" component="h1" gutterBottom>Yönetim paneli</Typography>
        {error && <Alert severity="error" sx={{ mb: 1 }}>{error}</Alert>}
        <TextField
          label="Kullanıcı adı"
          autoComplete="username"
          value={username}
          onChange={(event) => setUsername(event.target.value)}
          margin="normal"
          fullWidth
          autoFocus
          required
        />
        <TextField
          label="Şifre"
          type={showPassword ? 'text' : 'password'}
          autoComplete="current-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          margin="normal"
          fullWidth
          required
          slotProps={{ input: { endAdornment: passwordToggle } }}
        />
        <Button type="submit" variant="contained" size="large" fullWidth loading={loading} sx={{ mt: 2 }}>Giriş yap</Button>
      </Paper>
      <Link component={RouterLink} to="/" color="text.secondary">Siteye dön</Link>
    </Box>
  );
}
