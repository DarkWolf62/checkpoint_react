import * as React from "react";
import axios from "axios";
import { TextField, Button, Typography, Box, Link } from "@mui/material";
import { useNavigate } from "react-router-dom";
import { useNotifications } from "@toolpad/core/useNotifications";
import {wait} from "@testing-library/user-event/dist/utils";

export const LoginForm: React.FC<{ onLogin: () => void }> = ({ onLogin }) => {
    const [email, setEmail] = React.useState("");
    const [password, setPassword] = React.useState("");
    const [emailError, setEmailError] = React.useState(false);
    const [passwordError, setPasswordError] = React.useState(false);
    const [loginError, setLoginError] = React.useState("");
    const [emailHelperText, setEmailHelperText] = React.useState("");
    const [passwordHelperText, setPasswordHelperText] = React.useState("");
    const navigate = useNavigate();
    const notifications = useNotifications();

    const validateEmail = (email: string) => {
        const regex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z0-9]{2,}$/;
        return regex.test(email);
    };

    const handleBlurEmail = () => {
        if (!validateEmail(email)) {
            setEmailError(true);
            setEmailHelperText("L'email n'est pas valide");
        } else {
            setEmailError(false);
            setEmailHelperText("");
        }
    };

    const logout = () => {
        localStorage.removeItem("authToken");
    };

    const getUserInfo = async (token: string) => {
        try {
            const response = await axios.get("http://localhost:8080/user/me", {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });
            return response.data; // Retourne toutes les infos utilisateur, pas juste l'ID
        } catch (error) {
            console.error("Erreur lors de la récupération des informations utilisateur:", error);
            return null;
        }
    };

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
            console.error("Erreur lors de la vérification du statut de bannissement:", error);
            return false;
        }
    };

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

            const userInfo = await getUserInfo(token); // Maintenant on récupère toutes les infos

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