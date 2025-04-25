import React, { useState, useEffect } from "react";
import axios from "axios";
import { createTheme, ThemeProvider, CssBaseline, Box, Typography, TextField, Avatar, Button, Tabs, Tab, Snackbar, Alert } from "@mui/material";
import { useNotifications } from "@toolpad/core/useNotifications";
import FriendRequestsList from "../FriendRequestsList";
import FriendList from "../FriendList";
import { Recommandations } from "../Recommandations";

/**
 * Create a dark theme for the application
 * Sets background colors, text colors and overall appearance
 */
const darkTheme = createTheme({
    palette: {
        mode: "dark",
        background: {
            default: "#000000",
            paper: "#333333",
        },
        text: {
            primary: "#ffffff",
        },
    },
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
    const [users, setUsers] = useState([]);
    // State to manage the active tab index
    const [tabIndex, setTabIndex] = useState(0);
    // State to store the current user's ID
    const [userId, setUserId] = useState<string | null>(null);
    // State to manage error messages
    const [error, setError] = useState<string | null>(null);
    // Notifications to display success or error messages
    const notification = useNotifications();

    /**
     * Handles changes to the search input value.
     *
     * @param {React.ChangeEvent<HTMLInputElement>} event - The input change event.
     */
    const handleSearchChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        setSearch(event.target.value);
    };

    /**
     * Handles tab changes.
     *
     * @param {React.SyntheticEvent} event - The tab change event.
     * @param {number} newValue - The index of the newly selected tab.
     */
    const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
        setTabIndex(newValue);
    };

    /**
     * Handles adding a friend.
     * Sends a friend request to the specified user
     *
     * @param {string} userId1 - The ID of the user to add as a friend.
     */
    const handleAddFriend = async (userId1: string) => {
        try {
            const token = localStorage.getItem('authToken');
            if (!token) {
                throw new Error('No auth token found');
            }
            await axios.post(`http://localhost:8080/friends/add`, {
                userId: userId,
                userId1: userId1
            }, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            // Show a success notification
            notification.show("Ami ajouté avec succès", {
                severity: "success",
                autoHideDuration: 3000,
            });

        } catch (error) {
            if (axios.isAxiosError(error) && error.response?.status === 400) {
                setError('Erreur lors de la création de la demande d\'ami');
                notification.show("Erreur lors de la création de la demande d'ami", {
                    severity: "error",
                    autoHideDuration: 3000,
                });
            } else {
                console.error('Error adding friend:', error);
            }
        }
    };

    /**
     * Fetches the current user's ID when the component is mounted.
     * This is necessary to identify the current user for friend operations.
     */
    useEffect(() => {
        const fetchUserId = async () => {
            try {
                const token = localStorage.getItem('authToken');
                if (!token) {
                    throw new Error('No auth token found');
                }

                const userResponse = await axios.get(`http://localhost:8080/user/me`, {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                });

                setUserId(userResponse.data.id);
            } catch (error) {
                console.error('Error fetching user ID:', error);
            }
        };

        fetchUserId();
    }, []);

    /**
     * Performs a search for users based on the search input value.
     * This effect runs whenever the search term changes.
     */
    useEffect(() => {
        const handleSearch = async () => {
            try {
                const token = localStorage.getItem('authToken');
                if (!token) {
                    throw new Error('No auth token found');
                }

                const searchResponse = await axios.get(`http://localhost:8080/user/search`, {
                    headers: {
                        Authorization: `Bearer ${token}`
                    },
                    params: {
                        pseudo: search,
                    },
                });
                console.log('Search response:', searchResponse.data); // Debugging line
                setUsers(searchResponse.data);
            } catch (error) {
                console.error('Error searching users:', error);
            }
        };

        if (search) {
            handleSearch();
        } else {
            setUsers([]);
        }
    }, [search]);

    return (
        <ThemeProvider theme={darkTheme}>
            <CssBaseline />
            <Box
                sx={{
                    minHeight: "100vh",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    padding: 3,
                    backgroundColor: "background.default",
                    color: "text.primary",
                }}
            >
                {/* Header section */}
                <Box
                    sx={{
                        backgroundColor: "background.paper",
                        padding: 3,
                        borderRadius: 2,
                        boxShadow: 3,
                        width: "100%",
                        maxWidth: 500,
                        textAlign: "center",
                    }}
                >
                    <Typography variant="h4">
                        Demandes d'amis
                    </Typography>
                </Box>
                {/* Main content section with tabs */}
                <Box
                    sx={{
                        backgroundColor: "background.paper",
                        padding: 3,
                        borderRadius: 2,
                        boxShadow: 3,
                        width: "100%",
                        maxWidth: 500,
                        textAlign: "center",
                        mt: 4,
                    }}
                >
                    <Tabs value={tabIndex} onChange={handleTabChange} centered>
                        <Tab label="Recherche" />
                        <Tab label="Demandes en attente" />
                        <Tab label="Amis" />
                    </Tabs>
                    {/* Search tab content */}
                    {tabIndex === 0 && (
                        <Box sx={{ mt: 2 }}>
                            <TextField
                                label="Rechercher un utilisateur"
                                variant="outlined"
                                fullWidth
                                value={search}
                                onChange={handleSearchChange}
                                sx={{ mt: 2 }}
                            />
                            {/* Display search results, filtering out the current user */}
                            {users
                                .filter((user: any) => user.userId !== userId)
                                .map((user: any) => (
                                    <Box key={user.id} sx={{ display: 'flex', alignItems: 'center', mt: 2, justifyContent: 'space-between' }}>
                                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                            <Avatar
                                                alt={user.pseudo}
                                                src={user.avatar === 'N/A' ? '/images/avatar-default.webp' : user.avatar}
                                                sx={{ width: 50, height: 50, mr: 2 }}
                                            />
                                            <Typography variant="body1">{user.pseudo}</Typography>
                                        </Box>
                                        <Button
                                            variant="contained"
                                            color="primary"
                                            onClick={() => handleAddFriend(user.userId)}
                                        >
                                            Ajouter
                                        </Button>
                                    </Box>
                                ))}
                        </Box>
                    )}
                    {/* Pending requests tab content */}
                    {tabIndex === 1 && userId &&(
                        <Box sx={{ mt: 2 }}>
                            <FriendRequestsList userId={userId} />
                        </Box>
                    )}
                    {/* Friends list tab content */}
                    {tabIndex === 2 && userId &&(
                        <Box sx={{ mt: 2 }}>
                            <FriendList userId={userId} />
                        </Box>
                    )}
                </Box>
                {/* Recommendations component */}
                <Recommandations/>
            </Box>
            {/* Error notification */}
            <Snackbar open={!!error} autoHideDuration={6000} onClose={() => setError(null)}>
                <Alert onClose={() => setError(null)} severity="error" sx={{ width: '100%' }}>
                    {error}
                </Alert>
            </Snackbar>
        </ThemeProvider>
    );
};