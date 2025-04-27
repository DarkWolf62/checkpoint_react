import * as React from "react";
import { TextField, Button, Typography, Box, Link } from "@mui/material";
import { useNavigate } from "react-router-dom";
import { useNotifications } from "@toolpad/core/useNotifications";
import authService from "../../services/AuthService";
import banService from "../../services/BanService";
import userService from "../../services/UserService";

// Define the LoginForm component
export const LoginForm: React.FC<{ onLogin: () => void }> = ({ onLogin }) => {
    // State variables for email, password, and error handling
    const [email, setEmail] = React.useState("");
    const [password, setPassword] = React.useState("");
    const [emailError, setEmailError] = React.useState(false);
    const [passwordError, setPasswordError] = React.useState(false);
    const [loginError, setLoginError] = React.useState("");
    const [emailHelperText, setEmailHelperText] = React.useState("");
    const [passwordHelperText, setPasswordHelperText] = React.useState("");

    // Hooks for navigation and notifications
    const navigate = useNavigate();
    const notifications = useNotifications();
    
    // Function to validate email format
    const validateEmail = (email: string) => {
        const regex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z0-9]{2,}$/;
        return regex.test(email);
    };

    // Handle email input blur event to validate email
    const handleBlurEmail = () => {
        if (!validateEmail(email)) {
            setEmailError(true);
            setEmailHelperText("L'email n'est pas valide");
        } else {
            setEmailError(false);
            setEmailHelperText("");
        }
    };

    // Function to log out the user
    const logout = () => {
       authService.logout()
    };

    // Function to get the user's ID
    const getUserInfoId = async () => {
            return (await userService.me()).id              
    };

    // Function to check if the user is banned
    const checkBanStatus = async (userId: string) => {
        try {
            const response = await banService.getAllBans();
            if (Array.isArray(response)) {
                return response.some(
                    (banData) => banData.userBan.userId === userId && banData.definitive
                );
            }
            return false;
        } catch (error) {
            console.error("Erreur lors de la vérification du statut de bannissement:", error);
            return false;
        }
    };

    // Handle login button click event
    const handleLogin = async () => {
        // Validate email and password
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

        if (!validateEmail(email) || !password) return;

        try {
            // Attempt to log in the user
            const response = await authService.login({ email, password });
            const token = response;
            if (!token) {
                setLoginError("Erreur lors de la récupération du token d'authentification");
                return;
            }

            // Get user information
            const userInfoId = await  getUserInfoId();
            console.log(userInfoId)
            if (!userInfoId) {
                setLoginError("Erreur lors de la récupération des informations de l'utilisateur");
                return;
            }

            // Check if the user is banned
            const isBanned = await checkBanStatus(userInfoId);

            if (isBanned) {
                logout();
                notifications.show("Utilisateur banni définitivement", {
                    severity: "error",
                    autoHideDuration: 5000,
                });
                return;
            }

            // Show success notification and navigate to home
            notifications.show("Connexion réussie!", {
                severity: "success",
                autoHideDuration: 3000,
            });
            onLogin();
            navigate("/home");
            window.location.reload()
        } catch (err) {
            console.error("Erreur de connexion:", err);
            setLoginError("Email ou mot de passe invalide");
        }
    };

    // Render the login form
    return (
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
    );
};