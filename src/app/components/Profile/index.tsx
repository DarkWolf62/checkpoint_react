import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Container, Typography, Box, Avatar, Button } from '@mui/material';
import { useNavigate } from 'react-router-dom';

const Profile: React.FC = () => {
  const [user, setUser] = useState({ pseudo: '', email: '', avatar: '' });
  const navigate = useNavigate();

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
      }
    };

    fetchUserData();
  }, []);

  return (
      <Container maxWidth="sm">
        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', mt: 4, textAlign: 'center' }}>
          <Avatar alt="User Avatar" src={user.avatar || '~/public/images/avatar-default.jpg'} sx={{ width: 100, height: 100 }} />
          <Typography variant="h4" sx={{ mt: 2 }}>
            {user.pseudo}
          </Typography>
          <Typography variant="body1" sx={{ mt: 1 }}>
            {user.email}
          </Typography>
          <Button variant="contained" color="primary" sx={{ mt: 3 }} onClick={() => navigate('/update-profile')}>
            Modifier mon profil
          </Button>
        </Box>
      </Container>
  );
};

export default Profile;