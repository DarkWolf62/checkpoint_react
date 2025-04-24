import * as React from "react";
import axios from "axios";
import { TextField, Button, Typography, Box, Link } from "@mui/material";
import { useNavigate } from "react-router-dom";
import { useNotifications } from "@toolpad/core/useNotifications";
import {wait} from "@testing-library/user-event/dist/utils";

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
        const regex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z0-9]{2,}$/;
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

    // Fonction de déconnexion
    const logout = () => {
        console.log("Déconnexion de l'utilisateur banni");
        localStorage.removeItem("authToken");
    };

    // Récupérer les informations de l'utilisateur
    const getUserInfoId = async (token: string) => {
        try {
            console.log("Récupération des informations utilisateur");
            const response = await axios.get("http://localhost:8080/user/me", {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });
            console.log("Informations utilisateur récupérées:", response.data);
            return response.data.id;
        } catch (error) {
            console.error("Erreur lors de la récupération des informations utilisateur:", error);
            return null;
        }
    };

    // Vérification du statut de bannissement
    const checkBanStatus = async (userId: string) => {
        try {
            console.log("Vérification du statut de bannissement pour l'utilisateur:", userId);
            const response = await axios.get("http://localhost:8080/ban");
            console.log("Données de bannissement reçues:", response.data);

            // Si les données de bannissement sont dans un tableau, on parcourt le tableau
            if (Array.isArray(response.data)) {
                for (const banData of response.data) {
                    console.log("Vérification de la bannissement:", banData);
                    // Vérifier si l'utilisateur est banni définitivement
                    if (banData.userBan && banData.userBan.userId === userId && banData.definitive === true) {
                        console.log("Utilisateur banni définitivement détecté");
                        return true; // Utilisateur banni
                    }
                }
                return false; // Aucun bannissement définitif trouvé
            } else if (response.data && typeof response.data === 'object') {
                // Si c'est un objet unique
                const banData = response.data;
                const bannedUserId = banData.userBan ? banData.userBan.userId : banData.userBanId;

                console.log("Comparaison:", bannedUserId, userId, banData.definitive);

                // Vérifier si l'utilisateur est banni définitivement
                if (bannedUserId === userId && banData.definitive === true) {
                    console.log("Utilisateur banni définitivement détecté");
                    return true; // Utilisateur banni
                }
            }

            return false; // Utilisateur non banni
        } catch (error) {
            console.error("Erreur lors de la vérification du statut de bannissement:", error);
            return false; // En cas d'erreur, on considère que l'utilisateur n'est pas banni
        }
    };

    // Fonction de connexion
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

        if (!validateEmail(email) || !password) return; // Empêche l'envoi si l'un des champs est invalide

        try {
            console.log("Tentative de connexion...");
            const response = await axios.post("http://localhost:8080/auth/login", { email, password });
            console.log("Connexion réussie:", response.data);

            // Stockage du token dans le localStorage
            const token = typeof response.data === 'string' ? response.data : response.data.token;

            if (!token) {
                console.error("Token invalide ou non trouvé dans la réponse");
                setLoginError("Erreur lors de la récupération du token d'authentification");
                return;
            }

            console.log("Token récupéré et valide:", !!token);

            // Récupérer les informations de l'utilisateur
            const userInfoId = await getUserInfoId(token);

            if (!userInfoId) {
                console.error("Impossible de récupérer les informations de l'utilisateur");
                setLoginError("Erreur lors de la récupération des informations de l'utilisateur");
                return;
            }

            console.log("ID utilisateur récupéré:", userInfoId);

            // Vérifier si l'utilisateur est banni
            const isBanned = await checkBanStatus(userInfoId);
            console.log("Résultat de la vérification de bannissement:", isBanned);

            if (isBanned) {
                console.log("L'utilisateur est banni, déconnexion en cours...");
                // Déconnexion de l'utilisateur
                logout();

                // Afficher la notification de bannissement
                notifications.show("Utilisateur banni définitivement", {
                    severity: "error",
                    autoHideDuration: 5000,
                });

                return;
            }

            // Si l'utilisateur n'est pas banni, continuer avec le flux normal
            console.log("L'utilisateur n'est pas banni, poursuite du processus de connexion");

            // Stocker le token APRÈS toutes les vérifications
            localStorage.setItem("authToken", token);

            notifications.show("Connexion réussie!", {
                severity: "success",
                autoHideDuration: 3000,
            });
            
            navigate("/home");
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