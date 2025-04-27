import React, { useState } from 'react';
import { TextField, Button, Container, Typography, Link } from '@mui/material';
import { useNotifications } from '@toolpad/core/useNotifications';
import {useNavigate} from "react-router-dom";
import authService from '../../services/AuthService';
import { useAtom } from 'jotai/react';
import { userConnected } from '../../Stores/UserConnectedStore';

/**
 * Component for user registration.
 *
 * This component provides a registration form where users can input their username, email, and password.
 * It validates the input fields and sends the registration data to the backend API.
 *
 * @returns {JSX.Element} The rendered Register component.
 */
const Register: React.FC = () => {
  // State to store the username input
  const [username, setUsername] = useState('');
  // State to store the email input
  const [email, setEmail] = useState('');
  // State to store the password input
  const [password, setPassword] = useState('');
  // State to store validation errors for each field
  const [errors, setErrors] = useState({ username: '', email: '', password: '' });
  // Hook to display notifications
  const notifications = useNotifications();
  // Hook to navigate between routes
  const navigate = useNavigate();
  const [userCon] = useAtom(userConnected);
  


  /**
   * Validates a specific input field.
   *
   * @param {string} field - The name of the field to validate ('username', 'email', or 'password').
   * @param {string} value - The value of the field to validate.
   */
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

  /**
     * Handles the form submission for user registration.
     *
     * This function validates the form, sends the registration data to the backend API,
     * and displays a success or error notification based on the response.
     *
     * @param {React.FormEvent} event - The form submission event.
     */
  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!errors.username && !errors.email && !errors.password) {
      try {
        const response = await authService.register({
          userId: userCon?.userId ?? "",
          email:email,
          pseudo: username,
          password:password,
          avatar: 'N/A',
        });

        console.log('Registration successful:', response);

        notifications.show('Inscription réussie!', {
          severity: 'success',
          autoHideDuration: 3000,
        });
        navigate('/login');
      } catch {
        notifications.show('Erreur lors de l\'inscription', {
          severity: 'error',
          autoHideDuration: 3000,
        });
      }
    }
  };

  return (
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
  );
};

export default Register;