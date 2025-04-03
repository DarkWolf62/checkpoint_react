import * as React from "react";
import axios from "axios";
import { Container, TextField, Button, Typography, Box, Link, ThemeProvider, createTheme, CssBaseline } from "@mui/material";
import { useNavigate } from "react-router-dom"; // Importation de useNavigate
import { useNotifications, NotificationsProvider } from "@toolpad/core/useNotifications";

const darkTheme = createTheme({
    palette: {
        mode: "dark",
        background: {
            default: "#000000",
            paper: "#000000",
        },
        text: {
            primary: "#ffffff",
        },
    },
});

export const LoginForm: React.FC = () => {
    const [email, setEmail] = React.useState("");
    const [password, setPassword] = React.useState("");
    const navigate = useNavigate(); // Hook de navigation

    const notifications = useNotifications(); // Hook pour les notifications

    const handleLogin = async () => {
        try {
            const response = await axios.post("http://localhost:8080/auth/login", { email, password });
            console.log("Login successful:", response.data);

            // Affichage de la notification de succès
            notifications.show("Login successful!", {
                severity: "success",
                autoHideDuration: 3000,
            });

            navigate("/home"); // Redirige après connexion réussie
        } catch (err) {
            // Affichage de la notification d'erreur
            notifications.show("Invalid email or password", {
                severity: "error",
                autoHideDuration: 3000,
            });
        }
    };

    return (
        <ThemeProvider theme={darkTheme}>
            <CssBaseline />
            <Box sx={{ minHeight: "100vh", display: "flex", justifyContent: "center", alignItems: "center", backgroundColor: "background.default" }}>
                <Box sx={{ width: "100%", maxWidth: 400, padding: 3, boxShadow: 3, borderRadius: 2, backgroundColor: "background.paper" }}>
                    <Typography variant="h5" align="center" gutterBottom sx={{ color: "text.primary" }}>
                        Login
                    </Typography>
                    <TextField
                        fullWidth
                        label="Email"
                        margin="normal"
                        variant="outlined"
                        InputLabelProps={{ style: { color: '#ffffff' } }}
                        sx={{ input: { color: '#ffffff' } }}
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                    />
                    <TextField
                        fullWidth
                        label="Password"
                        type="password"
                        margin="normal"
                        variant="outlined"
                        InputLabelProps={{ style: { color: '#ffffff' } }}
                        sx={{ input: { color: '#ffffff' } }}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                    />
                    <Button fullWidth variant="contained" color="primary" sx={{ mt: 2 }} onClick={handleLogin}>
                        Sign In
                    </Button>
                    <Typography variant="body2" align="center" sx={{ mt: 2, color: "text.primary" }}>
                        Don't have an account? <Link href="/register" sx={{ color: "text.primary" }}>Sign up</Link>
                    </Typography>
                </Box>
            </Box>
        </ThemeProvider>
    );
};
