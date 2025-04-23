import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Container, Typography, Box, Avatar, CircularProgress } from '@mui/material';
import { useParams } from 'react-router-dom';
import PostSProfile from '../PostSProfile';

const UserProfile: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const [user, setUser] = useState({ userId: '', pseudo: '', email: '', avatar: '' });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchUserData = async () => {
            try {
                const token = localStorage.getItem('authToken');
                if (!token) {
                    throw new Error('No auth token found');
                }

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
                </Box>
            </Container>

            {/* Utilisation de PostSProfile pour afficher les posts */}
            <PostSProfile userId={id!} />
        </>
    );
};

export default UserProfile;