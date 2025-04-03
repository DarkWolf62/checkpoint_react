import * as React from "react";
import axios from "axios";
import { TextField, Button, Typography, Box, Link, ThemeProvider, createTheme, CssBaseline } from "@mui/material";
import { useNavigate } from "react-router-dom";
import { useNotifications } from "@toolpad/core/useNotifications";

// Thème sombre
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
    const [emailError, setEmailError] = React.useState(false);
    const [emailHelperText, setEmailHelperText] = React.useState("");
    const navigate = useNavigate();
    const notifications = useNotifications();

    // Fonction de validation de l'email
    const validateEmail = (email: string) => {
        const regex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
        return regex.test(email);
    };

    // Gère la perte de focus sur le champ email pour valider
    const handleBlurEmail = () => {
        if (!validateEmail(email)) {
            setEmailError(true);
            setEmailHelperText("L'email n'est pas valide");
        } else {
            setEmailError(false);
            setEmailHelperText("");
        }
    };

    // Fonction de connexion
    const handleLogin = async () => {
        try {
            const response = await axios.post("http://localhost:8080/auth/login", { email, password });
            console.log("Connexion réussie:", response.data);

            // Stockage du token dans le localStorage
            const token = response.data;
            localStorage.setItem("authToken", token);

            // Affichage de la notification de succès
            notifications.show("Connexion réussie!", {
                severity: "success",
                autoHideDuration: 3000,
            });

            navigate("/home");
        } catch (err) {
            notifications.show("Email ou mot de passe invalide", {
                severity: "error",
                autoHideDuration: 3000,
            });
        }
    };

    // Axios global configuration pour inclure le token dans les requêtes futures
    axios.interceptors.request.use(
        (config) => {
            const token = localStorage.getItem("authToken");
            if (token) {
                // Ajouter le token à chaque requête
                config.headers["Authorization"] = `Bearer ${token}`;
            }
            return config;
        },
        (error) => {
            return Promise.reject(error);
        }
    );

    return (
        <ThemeProvider theme={darkTheme}>
            <CssBaseline />
            <Box sx={{ minHeight: "100vh", display: "flex", justifyContent: "center", alignItems: "center", backgroundColor: "background.default" }}>
                <Box sx={{ width: "100%", maxWidth: 400, padding: 3, boxShadow: 3, borderRadius: 2, backgroundColor: "background.paper" }}>
                    <Typography variant="h5" align="center" gutterBottom sx={{ color: "text.primary" }}>
                        Connexion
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
                        onBlur={handleBlurEmail}
                        error={emailError}
                        helperText={emailHelperText}
                    />
                    <TextField
                        fullWidth
                        label="Mot de passe"
                        type="password"
                        margin="normal"
                        variant="outlined"
                        InputLabelProps={{ style: { color: '#ffffff' } }}
                        sx={{ input: { color: '#ffffff' } }}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                    />
                    <Button fullWidth variant="contained" color="primary" sx={{ mt: 2 }} onClick={handleLogin}>
                        Connexion
                    </Button>
                    <Typography variant="body2" align="center" sx={{ mt: 2, color: "text.primary" }}>
                        Vous n'avez pas de compte? <Link href="/register" sx={{ color: "text.primary" }}>Inscrivez-vous</Link>
                    </Typography>
                </Box>
            </Box>
        </ThemeProvider>
    );
};
