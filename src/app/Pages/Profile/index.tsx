import React, { useEffect, useState } from 'react';
import { Container, Typography, Box, Avatar, CircularProgress, Button } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import PostSProfile from "../PostSProfile";
import FriendList from "../FriendList";
import BanList from "../BanList";
import authService from '../../services/AuthService';
import { Role } from '../../services/Dtos/EComment';
import { userConnected } from '../../Stores/UserConnectedStore';
import { useAtom } from 'jotai';

/**
 * Profile component to display the user's profile information, posts, friends, and banned users.
 *
 * This component fetches the user's data from the backend, including their profile details,
 * posts, friend list, and ban list. It also provides a button to navigate to the profile update page.
 *
 * @returns {JSX.Element} The rendered Profile component.
 */
const Profile: React.FC = () => {
  // State to store the user's profile information
  const [user, setUser] = useState<any>({userId: '', pseudo: '', email: '', avatar: '', role: Role.VISITEUR});
  // Hook to navigate between routes
  const navigate = useNavigate();
  // State to manage the loading state
  const [loading, setLoading] = useState(true);
  const [userCon] = useAtom(userConnected);
  
/**
   * Fetches the user's profile data on component mount.
   *
   * This function retrieves the user's ID and details from the backend using the authentication token.
   */
  useEffect(() => {
    const fetchUserData = async () => {
      try {
        if (!authService.getToken()) {
          throw new Error('No auth token found');
        }
        setUser(userCon);
      } catch (error) {
        console.error('Error fetching user data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchUserData();
  }, [userCon]);

   

  if(!user)
    return (<>chargement</>)

  const avatarSrc = user.avatar === 'N/A' ? '/images/avatar-default.webp' : user.avatar;

  if (loading) {
    return (
        <Container
                   sx={{display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh'}}>
          <CircularProgress/>
        </Container>
    );
  }

  if (!user.userId) {
    return (
        <Container
                   sx={{display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh'}}>
          <Typography variant="body1" color="error">
            Impossible de charger les informations de l'utilisateur.
          </Typography>
        </Container>
    );
  }

  return (
      <>
        <Container sx={{maxWidth: 'none !important'}}>
          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', mt: 4, textAlign: 'center', maxWidth:"100%" }}>
            <Avatar alt="User Avatar" src={avatarSrc} sx={{ width: 100, height: 100 }} />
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

        {user.userId && (
            <Container  sx={{ mt: 2 ,maxWidth:'none !important' }}>
              <Box sx={{ display: 'flex' }}>
                {/* Left Column (Empty) */}
                <Box sx={{ flex: 1,  px: 2}}>
                  <BanList userId={user.userId} />
                </Box>

                {/* Middle Column (Posts) */}
                <Box sx={{ flex: 1, px: 2 }}>
                  <PostSProfile userId={user.userId} />
                </Box>

                {/* Right Column (Friend List) */}
                <Box sx={{ flex: 1, px: 2 }}>
                  <FriendList userId={user.userId} />
                </Box>
              </Box>
            </Container>
        )}
      </>
  );
};

export default Profile;