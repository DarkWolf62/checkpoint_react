import * as React from "react";
import axios from "axios";
import { TextField, Button, Typography, Box, Link } from "@mui/material";
import { useNavigate } from "react-router-dom";
import { useNotifications } from "@toolpad/core/useNotifications";

/**
 * LoginForm component for user authentication.
 *
 * This component provides a login form where users can enter their email and password
 * to authenticate. It includes validation for email and password fields, error handling,
 * and integration with the backend for authentication.
 *
 * @param {Object} props - The component props.
 * @param {() => void} props.onLogin - Callback function to execute after a successful login.
 * @returns {JSX.Element} The rendered LoginForm component.
 */
export const LoginForm: React.FC<{ onLogin: () => void }> = ({ onLogin }) => {
    // State variables for form inputs and error handling
    const [email, setEmail] = React.useState("");
    const [password, setPassword] = React.useState("");
    const [emailError, setEmailError] = React.useState(false);
    const [passwordError, setPasswordError] = React.useState(false);
    const [loginError, setLoginError] = React.useState("");
    const [emailHelperText, setEmailHelperText] = React.useState("");
    const [passwordHelperText, setPasswordHelperText] = React.useState("");
    const navigate = useNavigate();
    const notifications = useNotifications();

    /**
     * Validates the email format.
     *
     * @param {string} email - The email to validate.
     * @returns {boolean} True if the email is valid, false otherwise.
     */
    const validateEmail = (email: string) => {
        const regex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z0-9]{2,}$/;
        return regex.test(email);
    };

    /**
     * Handles the blur event for the email input field.
     * Validates the email and sets error states if invalid.
     */
    const handleBlurEmail = () => {
        if (!validateEmail(email)) {
            setEmailError(true);
            setEmailHelperText("L'email n'est pas valide");
        } else {
            setEmailError(false);
            setEmailHelperText("");
        }
    };

    /**
     * Logs out the user by clearing the authentication token from localStorage.
     */
    const logout = () => {
        localStorage.removeItem("authToken");
    };

    /**
     * Fetches user information from the backend using the provided token.
     *
     * @param {string} token - The authentication token.
     * @returns {Promise<Object|null>} The user information or null if an error occurs.
     */
    const getUserInfo = async (token: string) => {
        try {
            const response = await axios.get("http://localhost:8080/user/me", {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });
            return response.data;
        } catch (error) {
            console.error("Error fetching user information:", error);
            return null;
        }
    };

    /**
     * Checks if the user is banned.
     *
     * @param {string} userId - The ID of the user to check.
     * @returns {Promise<boolean>} True if the user is banned, false otherwise.
     */
    const checkBanStatus = async (userId: string) => {
        try {
            const response = await axios.get("http://localhost:8080/ban");
            if (Array.isArray(response.data)) {
                return response.data.some(
                    (banData) => banData.userBan.userId === userId && banData.definitive
                );
            }
            return false;
        } catch (error) {
            console.error("Error checking ban status:", error);
            return false;
        }
    };

    /**
     * Handles the login process.
     * Validates inputs, authenticates the user, and handles errors or success.
     */
    const handleLogin = async () => {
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
            const response = await axios.post("http://localhost:8080/auth/login", { email, password });
            const token = response.data;

            if (!token) {
                setLoginError("Erreur lors de la récupération du token d'authentification");
                return;
            }

            const userInfo = await getUserInfo(token);

            if (!userInfo?.id) {
                setLoginError("Erreur lors de la récupération des informations de l'utilisateur");
                return;
            }

            const isBanned = await checkBanStatus(userInfo.id);

            if (isBanned) {
                logout();
                notifications.show("Utilisateur banni définitivement", {
                    severity: "error",
                    autoHideDuration: 5000,
                });
                return;
            }

            localStorage.setItem("authToken", token);
            localStorage.setItem("userData", JSON.stringify({
                id: userInfo.id,
                avatar: userInfo.avatar,
                email: userInfo.email,
                pseudo: userInfo.pseudo,
                role: userInfo.role
            }));

            notifications.show("Connexion réussie!", {
                severity: "success",
                autoHideDuration: 3000,
            });

            onLogin();
            navigate("/home");
            window.location.reload();
        } catch (err) {
            console.error("Erreur de connexion:", err);
            setLoginError("Email ou mot de passe invalide");
        }
    };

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