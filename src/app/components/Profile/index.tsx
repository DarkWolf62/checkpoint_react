import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Container, Typography, Box, Avatar, CircularProgress, Button } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import PostSProfile from "../PostSProfile";

const Profile: React.FC = () => {
  const [user, setUser] = useState({userId: '', pseudo: '', email: '', avatar: ''});
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const token = localStorage.getItem('authToken');
        if (!token) {
          throw new Error('No auth token found');
        }

        // Fetch user ID
        const userIdResponse = await axios.get('http://localhost:8080/user/me', {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });
        const userId = userIdResponse.data.id;

        // Fetch user details using the ID
        const userDetailsResponse = await axios.get(`http://localhost:8080/user/${userId}`, {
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
  }, []);

  const avatarSrc = user.avatar === 'N/A' ? '/images/avatar-default.webp' : user.avatar;

  if (loading) {
    return (
        <Container maxWidth="sm"
                   sx={{display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh'}}>
          <CircularProgress/>
        </Container>
    );
  }

  if (!user.userId) {
    return (
        <Container maxWidth="sm"
                   sx={{display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh'}}>
          <Typography variant="body1" color="error">
            Impossible de charger les informations de l'utilisateur.
          </Typography>
        </Container>
    );
  }

  return (
      <>
        <Container maxWidth="sm">
          <Box sx={{display: 'flex', flexDirection: 'column', alignItems: 'center', mt: 4, textAlign: 'center'}}>
            <Avatar alt="User Avatar" src={avatarSrc} sx={{width: 100, height: 100}}/>
            <Typography variant="h4" sx={{mt: 2}}>
              {user.pseudo}
            </Typography>
            <Typography variant="body1" sx={{mt: 1}}>
              {user.email}
            </Typography>
            <Button variant="contained" color="primary" sx={{mt: 3}} onClick={() => navigate('/update-profile')}>
              Modifier mon profil
            </Button>
          </Box>
        </Container>

        {/* Affiche les posts uniquement si userId est défini */}
        {user.userId && <PostSProfile userId={user.userId}/>}
      </>
  );
};

export default Profile;