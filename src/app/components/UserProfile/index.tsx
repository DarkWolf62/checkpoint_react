import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Container, Typography, Box, Avatar, CircularProgress, Button, Snackbar, Alert, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle } from '@mui/material';
import { useParams, useNavigate } from 'react-router-dom';
import PostSProfile from '../PostSProfile';

const UserProfile: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const [user, setUser] = useState({ userId: '', pseudo: '', email: '', avatar: '' });
    const [currentUserId, setCurrentUserId] = useState<string | null>(null);
    const [currentUserRole, setCurrentUserRole] = useState<string | null>(null); // Rôle de l'utilisateur connecté
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState<string | null>(null);
    const [dialogOpen, setDialogOpen] = useState(false);
    const [isDefinitive, setIsDefinitive] = useState(false); // État pour le bannissement définitif

    const [bans, setBans] = useState<any[]>([]); // Liste des bannissements
    const navigate = useNavigate();

    useEffect(() => {
        const fetchUserData = async () => {
            try {
                const token = localStorage.getItem('authToken');
                if (!token) {
                    throw new Error('No auth token found');
                }

                const currentUserResponse = await axios.get('http://localhost:8080/user/me', {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                });
                setCurrentUserId(currentUserResponse.data.id);
                setCurrentUserRole(currentUserResponse.data.role);

                const userDetailsResponse = await axios.get(`http://localhost:8080/user/${id}`, {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                });
                setUser(userDetailsResponse.data);

                const bansResponse = await axios.get('http://localhost:8080/ban', {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                });

                // Ensure bans is an array
                setBans(Array.isArray(bansResponse.data) ? bansResponse.data : []);
            } catch (error) {
                console.error('Error fetching data:', error);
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
                { userSourceId: currentUserId, userBanId: id, definitive: isDefinitive },
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );
            setSuccess('Utilisateur banni avec succès.');

            const bansResponse = await axios.get('http://localhost:8080/ban', {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });
            setBans(bansResponse.data);
        } catch (error) {
            console.error('Error banning user:', error);
            setError('Erreur lors du bannissement de l\'utilisateur.');
        } finally {
            setDialogOpen(false);
        }
    };

    const handleUnbanUser = async (banId: string) => {
        try {
            const token = localStorage.getItem('authToken');
            if (!token) {
                throw new Error('No auth token found');
            }

            await axios.delete(`http://localhost:8080/ban/${userBan.banId}`, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });
            setSuccess('Utilisateur débanni avec succès.');
            setBans(bans.filter(ban => ban.banId !== userBan.banId)); // Met à jour la liste des bannissements
        } catch (error) {
            console.error('Error unbanning user:', error);
            setError('Erreur lors du débannissement de l\'utilisateur.');
        }
    };

    const avatarSrc = user.avatar === 'N/A' ? '/images/avatar-default.webp' : user.avatar;

    const userBan = bans.find(ban => ban.userSource.userId === currentUserId && ban.userBan.userId === id);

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
                    {currentUserId === id && (
                        <Button variant="contained" color="primary" sx={{ mt: 3 }} onClick={() => navigate('/update-profile')}>
                            Modifier mon profil
                        </Button>
                    )}
                    {currentUserId !== id && !userBan && (
                        <Button variant="contained" color="error" sx={{ mt: 3 }} onClick={() => setDialogOpen(true)}>
                            Bloquer
                        </Button>
                    )}
                    {userBan && (
                        <Button variant="contained" color="warning" sx={{ mt: 3 }} onClick={() => handleUnbanUser(userBan.id)}>
                            Débloquer
                        </Button>
                    )}
                </Box>
                {id &&(
                <PostSProfile userId={id}/>
                )}
            </Container>

            <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)}>
                <DialogTitle>Confirmer le bannissement</DialogTitle>
                <DialogContent>
                    <DialogContentText>
                        Êtes-vous sûr de vouloir bloquer cet utilisateur ?
                    </DialogContentText>
                    {currentUserRole === 'ADMIN' && (
                        <Box sx={{ mt: 2 }}>
                            <label>
                                <input
                                    type="checkbox"
                                    checked={isDefinitive}
                                    onChange={(e) => setIsDefinitive(e.target.checked)}
                                />
                                Bannissement définitif
                            </label>
                        </Box>
                    )}
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setDialogOpen(false)} color="primary">
                        Annuler
                    </Button>
                    <Button onClick={handleBanUser} color="error" autoFocus>
                        Confirmer
                    </Button>
                </DialogActions>
            </Dialog>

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