import * as React from 'react';
import { TextField, Button, Container, Typography, Box } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { useNotifications } from '@toolpad/core/useNotifications';
import axios from 'axios';

export function UpdateProfile() {
    const navigate = useNavigate();
    const notifications = useNotifications();
    const [userData, setUserData] = React.useState({
        id: '',
        pseudo: '',
        email: '',
        avatar: '',
        password: '',
        role: '',
    });
    const [emailError, setEmailError] = React.useState<string | null>(null);

    React.useEffect(() => {
        const fetchUserId = async () => {
            const token = localStorage.getItem('authToken');
            if (!token) {
                navigate('/login');
                return;
            }
            try {
                const userIdResponse = await axios.get('http://localhost:8080/user/me', {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                });
                const idUser = userIdResponse.data.id;
                setUserData((prevData) => ({ ...prevData, id: idUser }));
            } catch (error) {
                console.error('Failed to fetch user ID:', error);
                navigate('/login');
            }
        };

        fetchUserId();
    }, [navigate]);

    React.useEffect(() => {
        const storedUserData = JSON.parse(localStorage.getItem('userData') || '{}');
        setUserData((prevData) => ({ ...prevData, ...storedUserData }));
    }, []);

    const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = event.target;
        if (name === 'email') {
            const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailPattern.test(value)) {
                setEmailError('Adresse mail invalide');
            } else {
                setEmailError(null);
            }
        }
        setUserData((prevData) => ({ ...prevData, [name]: value }));
    };

    const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (emailError) {
            notifications.show('Veuillez entrer une adresse email valide', {
                severity: 'error',
                autoHideDuration: 3000,
            });
            return;
        }
        try {
            const response = await axios.put(`http://localhost:8080/user/updateProfile/${userData.id}`, {
                pseudo: userData.pseudo,
                email: userData.email,
                avatar: userData.avatar,
                password: userData.password,
                role: userData.role,
            });
            console.log('Profile updated successfully:', response.data);

            localStorage.setItem('userData', JSON.stringify(response.data));

            notifications.show('Profile updated successfully!', {
                severity: 'success',
                autoHideDuration: 3000,
            });

            navigate('/home');
        } catch (err) {
            notifications.show('Failed to update profile. Please try again.', {
                severity: 'error',
                autoHideDuration: 3000,
            });
        }
    };

    return (
        <Container component="main" maxWidth="xs">
            <Box
                sx={{
                    marginTop: 8,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                }}
            >
                <Typography component="h1" variant="h5">
                    Modification du profil
                </Typography>
                <Box component="form" onSubmit={handleSubmit} sx={{ mt: 3 }}>
                    <TextField
                        variant="outlined"
                        margin="normal"
                        required
                        fullWidth
                        id="pseudo"
                        label="Pseudo"
                        name="pseudo"
                        autoComplete="pseudo"
                        autoFocus
                        value={userData.pseudo}
                        onChange={handleChange}
                    />
                    <TextField
                        variant="outlined"
                        margin="normal"
                        required
                        fullWidth
                        id="email"
                        label="Email Address"
                        name="email"
                        autoComplete="email"
                        value={userData.email}
                        onChange={handleChange}
                        error={!!emailError}
                        helperText={emailError}
                    />
                    <TextField
                        variant="outlined"
                        margin="normal"
                        required
                        fullWidth
                        id="avatar"
                        label="Avatar"
                        name="avatar"
                        autoComplete="avatar"
                        value={userData.avatar}
                        onChange={handleChange}
                    />
                    <TextField
                        variant="outlined"
                        margin="normal"
                        required
                        fullWidth
                        id="password"
                        label="password"
                        name="password"
                        autoComplete="password"
                        value={userData.password}
                        onChange={handleChange}
                    />
                    <TextField
                        variant="outlined"
                        margin="normal"
                        required
                        fullWidth
                        id="role"
                        label="role"
                        name="role"
                        autoComplete="role"
                        value={userData.role}
                        onChange={handleChange}
                    />
                    <Button
                        type="submit"
                        fullWidth
                        variant="contained"
                        color="primary"
                        sx={{ mt: 3, mb: 2 }}
                    >
                        Enregistrer
                    </Button>
                </Box>
            </Box>
        </Container>
    );
}