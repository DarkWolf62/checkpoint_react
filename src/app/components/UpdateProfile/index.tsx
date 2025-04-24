import * as React from 'react';
import { TextField, Button, Container, Typography, Box } from '@mui/material';
import { useLocation, useNavigate } from 'react-router-dom';
import { useNotifications } from '@toolpad/core/useNotifications';
import axios from 'axios';
import { useAtom } from 'jotai';
import { base64StringsAtom, clearStoreAtom, handleFileChangeAtom } from '../Tools/base64ConvertImg';
import { ChangeEvent } from 'react';

export function UpdateProfile() {
    const [base64Strings] = useAtom(base64StringsAtom);
    const [, handleFileChange] = useAtom(handleFileChangeAtom);
    const navigate = useNavigate();
    const notifications = useNotifications();
    const [, clearStore] = useAtom(clearStoreAtom);

    const location = useLocation();

    React.useEffect(() => {
        return () => {
            clearStore();
        };
    }, [location, clearStore]);

    const [userData, setUserData] = React.useState({
        id: '',
        email: '',
        pseudo: '',
        avatar: '',
        password: '',
        image: '',
    });
    const [emailError, setEmailError] = React.useState<string | null>(null);

    React.useEffect(() => {
        const fetchUserIdAndData = async () => {
            const token = localStorage.getItem('authToken');
            if (!token) {
                navigate('/login');
                return;
            }

            try {
                const userIdResponse = await axios.get('http://localhost:8080/user/me', {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                });

                const idUser = userIdResponse.data.id;
                setUserData((prevData) => ({ ...prevData, id: idUser }));

                const userDataResponse = await axios.get(`http://localhost:8080/user/${idUser}`, {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                });

                const { email, pseudo, avatar } = userDataResponse.data;
                setUserData((prevData) => ({
                    ...prevData,
                    email: email || '',
                    pseudo: pseudo || '',
                    avatar: avatar || '',
                }));

            } catch (error) {
                console.error('Erreur lors de la récupération des données utilisateur :', error);
                navigate('/login');
            }
        };

        fetchUserIdAndData();
    }, [navigate]);

    const handleChangeAvatar = () => {
        const images = [
            '/images/avatarGenere/_2961.png',
        ];

        const randomImage = images[Math.floor(Math.random() * images.length)];
        setUserData((prevData) => ({ ...prevData, avatar: randomImage }));

        notifications.show('Avatar modifié avec succès !', {
            severity: 'success',
            autoHideDuration: 3000,
        });
    };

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
        const token = localStorage.getItem('authToken');
        if (!token) {
            notifications.show('Authentication token is missing. Please log in again.', {
                severity: 'error',
                autoHideDuration: 3000,
            });
            navigate('/login');
            return;
        }
        if (emailError) {
            notifications.show('Please enter a valid email address.', {
                severity: 'error',
                autoHideDuration: 3000,
            });
            return;
        }
        try {
            const updatedAvatar = base64Strings.length > 0 ? base64Strings[0] : userData.avatar;

            const response = await axios.put(`http://localhost:8080/user/updateProfile/${userData.id}`, {
                userId: userData.id,
                email: userData.email,
                pseudo: userData.pseudo,
                avatar: updatedAvatar,
                password: userData.password,
            }, {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });

            localStorage.setItem('userData', JSON.stringify(response.data));

            notifications.show('Profile updated successfully!', {
                severity: 'success',
                autoHideDuration: 3000,
            });

            navigate('/profile');
            window.location.reload();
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
                        id="password"
                        label="password"
                        name="password"
                        autoComplete="password"
                        value={userData.password}
                        onChange={handleChange}
                        type="password"
                    />
                    <Box
                        sx={{
                            border: '1px solid #333333',
                            borderRadius: '8px',
                            padding: '16px',
                            marginTop: '16px',
                            backgroundColor: '#333333',
                        }}
                    >
                        <Typography
                            variant="h6"
                            sx={{ marginBottom: '16px', fontWeight: 'bold', textAlign: 'center' }}
                        >
                            Modification d'avatar
                        </Typography>
                        <input
                            type="file"
                            accept="image/*"
                            onChange={(event: ChangeEvent<HTMLInputElement>) => handleFileChange(event.target.files)}
                            style={{ marginTop: '10px' }}
                        />
                        <Box
                            sx={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                margin: '20px 0',
                                maxWidth: '100%',
                            }}
                        >
                            <Box sx={{ flex: 1, height: '1px', backgroundColor: '#ccc' }} />
                            <Typography
                                variant="body1"
                                sx={{ margin: '0 10px', fontWeight: 'bold', color: '#fff' }}
                            >
                                OU
                            </Typography>
                            <Box sx={{ flex: 1, height: '1px', backgroundColor: '#ccc' }} />
                        </Box>
                        <Button
                            type="button"
                            fullWidth
                            variant="contained"
                            color="primary"
                            sx={{ mt: 2, mb: 1 }}
                            onClick={handleChangeAvatar}
                        >
                            Générer une image
                        </Button>
                    </Box>
                    <Button
                        type="submit"
                        fullWidth
                        variant="contained"
                        color="primary"
                        sx={{ mt: 2, mb: 2 }}
                    >
                        Enregistrer
                    </Button>
                </Box>
            </Box>
        </Container>
    );
}
