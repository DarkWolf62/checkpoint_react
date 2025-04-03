import React, { useState } from 'react';
import { TextField, Button, Container, Typography, createTheme, ThemeProvider, CssBaseline, Link } from '@mui/material';

const Register: React.FC = () => {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({ username: '', email: '', password: '' });

  const darkTheme = createTheme({
    palette: {
      mode: 'dark',
      background: {
        default: '#000000',
        paper: '#000000',
      },
      text: {
        primary: '#ffffff',
      },
    },
  });

  const validate = (field: string, value: string) => {
    let tempErrors = { ...errors };

    switch (field) {
      case 'username':
        tempErrors.username = value.trim().length < 3 ? 'Le nom d\'utilisateur doit comporter au moins 3 caractères' : '';
        break;
      case 'email':
        tempErrors.email = !/\S+@\S+\.\S+/.test(value) ? 'L\'email n\'est pas valide' : '';
        break;
      case 'password':
        tempErrors.password = value.length < 6 ? 'Le mot de passe doit comporter au moins 6 caractères' : '';
        break;
      default:
        break;
    }

    setErrors(tempErrors);
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!errors.username && !errors.email && !errors.password) {
      // Handle form submission logic here
      console.log('Nom d\'utilisateur:', username);
      console.log('Email:', email);
      console.log('Mot de passe:', password);
    }
  };

  return (
    <ThemeProvider theme={darkTheme}>
      <CssBaseline />
      <Container maxWidth="sm" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '100vh' }}>
        <Typography variant="h4" component="h1" gutterBottom>
          Inscription
        </Typography>
        <form onSubmit={handleSubmit} style={{ width: '100%' }}>
          <TextField
            label="Nom d'utilisateur"
            variant="outlined"
            fullWidth
            margin="normal"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            onBlur={(e) => validate('username', e.target.value)}
            error={!!errors.username}
            helperText={errors.username}
          />
          <TextField
            label="Email"
            variant="outlined"
            fullWidth
            margin="normal"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            onBlur={(e) => validate('email', e.target.value)}
            error={!!errors.email}
            helperText={errors.email}
          />
          <TextField
            label="Mot de passe"
            type="password"
            variant="outlined"
            fullWidth
            margin="normal"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onBlur={(e) => validate('password', e.target.value)}
            error={!!errors.password}
            helperText={errors.password}
          />
          <Button type="submit" variant="contained" color="primary" fullWidth>
            S'inscrire
          </Button>
        </form>
        <Typography variant="body2" align="center" sx={{ mt: 2, color: "text.primary" }}>
          Vous avez déjà un compte? <Link href="/login" sx={{ color: "text.primary" }}>Connexion</Link>
        </Typography>
      </Container>
    </ThemeProvider>
  );
};

export default Register;