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
    const [passwordError, setPasswordError] = React.useState(false);
    const [loginError, setLoginError] = React.useState("");
    const [emailHelperText, setEmailHelperText] = React.useState("");
    const [passwordHelperText, setPasswordHelperText] = React.useState("");
    const navigate = useNavigate();
    const notifications = useNotifications();

    // Fonction de validation de l'email
    const validateEmail = (email: string) => {
        const regex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA0-9]{2,}$/;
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
        // Vérification des erreurs avant d'envoyer la requête
        if (!validateEmail(email)) {
            setEmailError(true);
            setEmailHelperText("L'email n'est pas valide");
        } else {
            setEmailError(false);
            setEmailHelperText("");
        }

        if (!password) {
            setPasswordError(true);
            setPasswordHelperText("Le mot de passe est requis");
        } else {
            setPasswordError(false);
            setPasswordHelperText("");
        }

        if (!validateEmail(email) || !password) return; // Empêche l'envoi si l'un des champs est invalide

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

            // Redirection vers la page d'accueil
            navigate("/home");
        } catch (err) {
            setLoginError("Email ou mot de passe invalide");
        }
    };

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
                        error={passwordError}
                        helperText={passwordHelperText}
                    />
                    {loginError && (
                        <Typography variant="body2" color="error" align="center" sx={{ mt: 2 }}>
                            {loginError}
                        </Typography>
                    )}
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
