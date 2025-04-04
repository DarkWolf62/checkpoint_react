import React, { useState, useEffect } from "react";
import axios from "axios";
import { createTheme, ThemeProvider, CssBaseline, Box, Typography, TextField, Avatar, Button } from "@mui/material";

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

    const handleSearchChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        setSearch(event.target.value);
    };

    useEffect(() => {
        const handleSearch = async () => {
            try {
                const token = localStorage.getItem('authToken');
                if (!token) {
                    throw new Error('No auth token found');
                }

                const searchResponse = await axios.get(`http://localhost:8080/user/search`,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        },
                        params: {
                            pseudo: search,
                        },
                    }
                );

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
                    <TextField
                        label="Rechercher un utilisateur"
                        variant="outlined"
                        fullWidth
                        value={search}
                        onChange={handleSearchChange}
                        sx={{ mt: 2 }}
                    />
                    {users.map((user: any) => (
                        <Box key={user.id} sx={{ display: 'flex', alignItems: 'center', mt: 2, justifyContent: 'space-between' }}>
                            <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                <Avatar alt={user.pseudo} src={user.avatar === 'N/A' ? '/images/avatar-default.webp' : user.avatar} sx={{ width: 50, height: 50, mr: 2 }} />
                                <Typography variant="body1">{user.pseudo}</Typography>
                            </Box>
                            <Button variant="contained" color="primary">Ajouter</Button>
                        </Box>
                    ))}
                </Box>
            </Box>
        </ThemeProvider>
    );
};