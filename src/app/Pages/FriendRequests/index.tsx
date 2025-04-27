// components/FriendRequests.tsx
import React, { useState, useEffect } from 'react';
import { createTheme, ThemeProvider, CssBaseline, Box, Typography, TextField, Avatar, Button, Tabs, Tab, Snackbar, Alert } from '@mui/material';
import { useNotifications } from '@toolpad/core/useNotifications';
import FriendList from '../FriendList';
import FriendRequestsList from '../FriendRequestsList';
import { Recommandations } from '../Recommandations';
import userService from '../../services/UserService';
import { friendService } from '../../services/FriendService';
import { useAtom } from 'jotai';
import { userConnected } from '../../Stores/UserConnectedStore';


/**
 * Create a dark theme for the application
 * Sets background colors, text colors and overall appearance
 */
const darkTheme = createTheme({
  palette: { mode: 'dark', background: { default: '#000', paper: '#333' }, text: { primary: '#fff' } }
});

/**
 * Main component to manage friend requests.
 *
 * This component allows users to search for other users, manage pending friend requests,
 * and display the list of existing friends.
 *
 * @returns {JSX.Element} The rendered FriendRequests component.
 */
export const FriendRequests: React.FC = () => {
  // State to manage the search input value
  const [search, setSearch] = useState('');
  // State to store the list of found users
  const [users, setUsers] = useState<any[]>([]);
  // State to manage the active tab index
  const [tab, setTab] = useState(0);
  // State to store the current user's ID
  const [userId, setUserId] = useState<string | null>(null);
  // State to manage error messages
  const [error, setError] = useState<string | null>(null);
  // Notifications to display success or error messages
  const notify = useNotifications();
  const [userCon] = useAtom(userConnected);
  

  /**
     * Fetches the current user's ID when the component is mounted.
     * This is necessary to identify the current user for friend operations.
     */
  useEffect(() => {
    const loadMe = () => {
        if(userCon)
            setUserId(userCon?.userId);
    };
    loadMe();
  }, [userCon]);

  /**
     * Performs a search for users based on the search input value.
     * This effect runs whenever the search term changes.
     */
  useEffect(() => {
    const searchUsers = async () => {
      const data  = await userService.searchUser(search);
      setUsers(data);
    };
    search ? searchUsers() : setUsers([]);
  }, [search]);


  /**
     * Handles adding a friend.
     * Sends a friend request to the specified user
     *
     * @param {string} id - The ID of the user to add as a friend.
     */
  const handleAdd = (id: string) => async () => {
    try {
      await friendService.addFriend({ userId: userId ?? "", userId1: id })
      notify.show('Demande envoyée', { severity: 'success' });
    } catch {
      setError('Erreur');
      notify.show("Erreur lors de l'envoi", { severity: 'error' });
    }
  };

  return (
    <ThemeProvider theme={darkTheme}>
      <CssBaseline />
      <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', p: 3, bgcolor: 'background.default', color: 'text.primary' }}>
        <Box sx={{ bgcolor: 'background.paper', p: 3, borderRadius: 2, boxShadow: 3, width: '100%', maxWidth: 500, textAlign: 'center' }}>
          <Typography variant="h4">Demandes d'amis</Typography>
        </Box>
        <Box sx={{ bgcolor: 'background.paper', p: 3, borderRadius: 2, boxShadow: 3, width: '100%', maxWidth: 500, textAlign: 'center', mt: 4 }}>
          <Tabs value={tab} onChange={(e, v) => setTab(v)} centered>
            <Tab label="Rechercher" />
            <Tab label="Demandes en cours" />
            <Tab label="Amis" />
          </Tabs>

          {tab === 0 && (
            <Box sx={{ mt: 2 }}>
              <TextField label="Rechercher un utilisateur" variant="outlined" fullWidth value={search} onChange={e => setSearch(e.target.value)} sx={{ mt: 2 }} />
              {users.filter(u => u.userId !== userId).map(u => (
                <Box key={u.id} sx={{ display: 'flex', alignItems: 'center', mt: 2, justifyContent: 'space-between' }}>
                  <Avatar src={u.avatar === 'N/A' ? '/images/avatar-default.webp' : u.avatar} alt={u.pseudo} sx={{ width: 50, height: 50, mr: 2 }} />
                  <Typography>{u.pseudo}</Typography>
                  <Button variant="contained" color="primary" onClick={handleAdd(u.userId)}>Ajouter</Button>
                </Box>
              ))}
            </Box>
          )}

          {tab === 1 && userId && <FriendRequestsList userId={userId} />}
          {tab === 2 && userId && <FriendList userId={userId} />}
        </Box>
        <Recommandations />
      </Box>
      <Snackbar open={!!error} autoHideDuration={6000} onClose={() => setError(null)}>
        <Alert onClose={() => setError(null)} severity="error">{error}</Alert>
      </Snackbar>
    </ThemeProvider>
  );
};
