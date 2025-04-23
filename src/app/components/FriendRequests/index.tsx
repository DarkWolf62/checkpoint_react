import React, { useState, useEffect } from "react";
import axios from "axios";
import { createTheme, ThemeProvider, CssBaseline, Box, Typography, TextField, Avatar, Button, Tabs, Tab, Snackbar, Alert } from "@mui/material";
import { useNotifications } from "@toolpad/core/useNotifications";
import FriendRequestsList from "../FriendRequestsList";
import FriendList from "../FriendList";
import {Recommandations} from "../Recommandations";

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

export const FriendRequests: React.FC = () => {
    const [search, setSearch] = useState('');
    const [users, setUsers] = useState([]);
    const [tabIndex, setTabIndex] = useState(0);
    const [userId, setUserId] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);
    const notification = useNotifications();

    const handleSearchChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        setSearch(event.target.value);
    };

    const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
        setTabIndex(newValue);
    };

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

            // Show success notification
            notification.show("Ami ajouté avec succès", {
                severity: "success",
                autoHideDuration: 3000,
            });

            // Optionally update the state to reflect the new friend request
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
                        <Tab label="Rechercher" />
                        <Tab label="Demandes en cours" />
                        <Tab label="Amis" />
                    </Tabs>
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
                    {tabIndex === 1 && userId &&(
                        <Box sx={{ mt: 2 }}>
                            <FriendRequestsList userId={userId} />
                        </Box>
                    )}
                    {tabIndex === 2 && userId &&(
                        <Box sx={{ mt: 2 }}>
                            <FriendList userId={userId} />
                        </Box>
                    )}
                </Box>
                <Recommandations/>
            </Box>
            <Snackbar open={!!error} autoHideDuration={6000} onClose={() => setError(null)}>
                <Alert onClose={() => setError(null)} severity="error" sx={{ width: '100%' }}>
                    {error}
                </Alert>
            </Snackbar>
        </ThemeProvider>
    );
};