/**
 * UserProfile Component
 *
 * This component displays a user profile page showing user details and posts.
 * It provides functionality to view user information, modify profile (if it's the current user),
 * and block/unblock users.
 *
 * Features:
 * - View user details (pseudonym, email, avatar)
 * - Edit profile (for the logged-in user viewing their own profile)
 * - Block/unblock users (with additional admin capabilities)
 * - View user's posts
 */
import React, { useEffect, useState } from 'react';
import { Container, Typography, Box, Avatar, CircularProgress, Button, Snackbar, Alert, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle } from '@mui/material';
import { useParams, useNavigate } from 'react-router-dom';
import PostSProfile from '../PostSProfile';
import { useAtom } from 'jotai';
import { userConnected } from '../../Stores/UserConnectedStore';
import authService from '../../services/AuthService';
import banService from '../../services/BanService';
import userService from '../../services/UserService';

const UserProfile: React.FC = () => {
    // Extract user ID from URL parameters
    const { id } = useParams<{ id: string }>();
    // State for user profile data
    const [user, setUser] = useState({ userId: '', pseudo: '', email: '', avatar: '' });

    // State for current logged-in user data
    const [currentUserId, setCurrentUserId] = useState<string | null>(null);
    const [currentUserRole, setCurrentUserRole] = useState<string | null>(null); 

    // UI state management
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState<string | null>(null);
    const [dialogOpen, setDialogOpen] = useState(false);
    const [isDefinitive, setIsDefinitive] = useState(false); 

    // State for ban list
    const [bans, setBans] = useState<any[]>([]);

    const navigate = useNavigate();
    const [userCon] = useAtom(userConnected);
    

    /**
     * Effect hook to fetch necessary data when component mounts or when user ID changes
     * - Fetches current user data
     * - Fetches profile user data
     * - Fetches ban list
     */
    useEffect(() => {
        const fetchUserData = async () => {
            try {
                if (!authService.getToken()) {
                    throw new Error('No auth token found');
                }
                setCurrentUserId(userCon?.userId ?? "");
                setCurrentUserRole(userCon?.role ?? "");

                const userInfo = await userService.getUserInfo(id ?? "");
                setUser({userId: userInfo.userId, pseudo: userInfo.pseudo, email: userInfo.email, avatar: userInfo.avatar ?? "N/A"});

                const bansResponse = await banService.getAllBans() 

                // Ensure bans is an array
                setBans(Array.isArray(bansResponse) ? bansResponse : []);
            } catch (error) {
                console.error('Error fetching data:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchUserData();
    }, [id, userCon?.role, userCon?.userId]);

    /**
     * Handles the ban user action
     * - Creates a new ban record in the database
     * - Updates the local ban list
     * - Shows success message
     */
    const handleBanUser = async () => {
        try {
            const token = localStorage.getItem('token');
            if (!token) {
                throw new Error('No auth token found');
            }

            await banService.createBan({ userSourceId: currentUserId ?? "", userBanId: id ?? "", definitive: isDefinitive });
            setSuccess('Utilisateur banni avec succès.');

            const bansResponse = await banService.getAllBans()
            setBans(bansResponse);
        } catch (error) {
            console.error('Error banning user:', error);
            setError('Erreur lors du bannissement de l\'utilisateur.');
        } finally {
            setDialogOpen(false);
        }
    };

    /**
     * Handles the unban user action
     * - Removes ban record from database
     * - Updates the local ban list
     * - Shows success message
     *
     * @param {string} banId - ID of the ban to remove
     */
    const handleUnbanUser = async (banId: string) => {
        try {
            const token = localStorage.getItem('token');
            if (!token) {
                throw new Error('No auth token found');
            }
            await banService.deleteBan(userBan.banId);
            setSuccess('Utilisateur débanni avec succès.');
            setBans(bans.filter(ban => ban.banId !== userBan.banId));
        } catch (error) {
            console.error('Error unbanning user:', error);
            setError('Erreur lors du débannissement de l\'utilisateur.');
        }
    };

    // Determine avatar source - use default if none available
    const avatarSrc = user.avatar === 'N/A' ? '/images/avatar-default.webp' : user.avatar;

    // Find if current user has banned the profile user
    const userBan = bans.find(ban =>
        ban.userSource?.userId === currentUserId &&
        ban.userBan?.userId === id
      );

    // Show loading indicator while data is being fetched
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