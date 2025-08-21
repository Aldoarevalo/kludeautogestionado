import { useState } from 'react';
import '@fontsource/poppins/400.css';
import '@fontsource/poppins/600.css';
import { toast } from 'react-toastify';
import { TextField, Button, Paper, Stack, Typography, Box } from '@mui/material';
import { useNavigate } from 'react-router-dom';

export default function Login() {
  const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:5600/api';
  const APP_TITLE = import.meta.env.VITE_APP_TITLE || 'Editor Kude';
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch(`${API_BASE}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });
      if (res.ok) {
        const { token, perfil, empresa_id, razon_social } = await res.json();
        localStorage.setItem('token', token);
        localStorage.setItem('username', username);
        localStorage.setItem('perfil', perfil);
        localStorage.setItem('empresa_id', empresa_id);
        localStorage.setItem('razon_social', razon_social);
        navigate('/designer');
      } else {
        toast.error('Credenciales inválidas');
      }
    } catch (err) {
      toast.error('Error de red');
    }
  };

  return (
    <Paper sx={{ maxWidth: 360, mx: 'auto', mt: 10, p: 3 }}>

      <Typography variant="h5" align="center" gutterBottom sx={{ fontFamily: 'Poppins, sans-serif', fontWeight: 600 }}>{APP_TITLE}</Typography>
      <Box sx={{ display: 'flex', justifyContent: 'center', mb: 2 }}>
        <img src="/imgs/logo.png" alt="Logo" style={{ maxHeight: 60 }} />
      </Box>
      <Typography variant="h6" gutterBottom sx={{ fontFamily: 'Poppins, sans-serif', fontWeight: 200 }}>Iniciar sesión</Typography>
      <form onSubmit={handleSubmit}>
        <Stack spacing={2}>
          <TextField label="Usuario" size="small" value={username} onChange={e => setUsername(e.target.value)} />
          <TextField label="Contraseña" type="password" size="small" value={password} onChange={e => setPassword(e.target.value)} />
          <Button variant="contained" type="submit">Entrar</Button>
        </Stack>
      </form>
    </Paper>
  );
}
