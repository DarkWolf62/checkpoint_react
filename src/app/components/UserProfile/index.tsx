import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Container, Typography, Box, Avatar, CircularProgress, Button, Snackbar, Alert } from '@mui/material';
import { useParams, useNavigate } from 'react-router-dom';
import PostSProfile from '../PostSProfile';

const UserProfile: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const [user, setUser] = useState({ userId: '', pseudo: '', email: '', avatar: '' });
    const [currentUserId, setCurrentUserId] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState<string | null>(null);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchUserData = async () => {
            try {
                const token = localStorage.getItem('authToken');
                if (!token) {
                    throw new Error('No auth token found');
                }

                // Récupère l'ID de l'utilisateur connecté
                const currentUserResponse = await axios.get('http://localhost:8080/user/me', {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                });
                setCurrentUserId(currentUserResponse.data.id);

                // Récupère les détails de l'utilisateur
                const userDetailsResponse = await axios.get(`http://localhost:8080/user/${id}`, {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                });
                setUser(userDetailsResponse.data);
            } catch (error) {
                console.error('Error fetching user data:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchUserData();
    }, [id]);

    const handleBanUser = async () => {
        try {
            const token = localStorage.getItem('authToken');
            if (!token) {
                throw new Error('No auth token found');
            }

            await axios.post(
                `http://localhost:8080/ban`,
                { userSourceId: currentUserId,
                    userBanId:id
                },
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );
            setSuccess('Utilisateur banni avec succès.');
        } catch (error) {
            console.error('Error banning user:', error);
            setError('Erreur lors du bannissement de l\'utilisateur.');
        }
    };

    const avatarSrc = user.avatar === 'N/A' ? '/images/avatar-default.webp' : user.avatar;

    if (loading) {
        return (
            <Container maxWidth="sm" sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
                <CircularProgress />
            </Container>
        );
    }

    return (
        <>
            <Container maxWidth="sm">
                <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', mt: 4, textAlign: 'center' }}>
                    <Avatar alt="User Avatar" src={avatarSrc} sx={{ width: 100, height: 100 }} />
                    <Typography variant="h4" sx={{ mt: 2 }}>
                        {user.pseudo}
                    </Typography>
                    <Typography variant="body1" sx={{ mt: 1 }}>
                        {user.email}
                    </Typography>
                    {/* Affiche le bouton si l'utilisateur connecté est sur sa propre page */}
                    {currentUserId === id && (
                        <Button variant="contained" color="primary" sx={{ mt: 3 }} onClick={() => navigate('/update-profile')}>
                            Modifier mon profil
                        </Button>
                    )}
                    {/* Bouton pour bannir l'utilisateur */}
                    {currentUserId !== id && (
                        <Button variant="contained" color="error" sx={{ mt: 3 }} onClick={handleBanUser}>
                            Bloquer
                        </Button>
                    )}
                </Box>
            </Container>

            {/* Utilisation de PostSProfile pour afficher les posts */}
            <PostSProfile userId={id!} />

            {/* Snackbar pour les messages de succès ou d'erreur */}
            <Snackbar open={!!error} autoHideDuration={6000} onClose={() => setError(null)}>
                <Alert onClose={() => setError(null)} severity="error" sx={{ width: '100%' }}>
                    {error}
                </Alert>
            </Snackbar>
            <Snackbar open={!!success} autoHideDuration={6000} onClose={() => setSuccess(null)}>
                <Alert onClose={() => setSuccess(null)} severity="success" sx={{ width: '100%' }}>
                    {success}
                </Alert>
            </Snackbar>
        </>
    );
};

export default UserProfile;