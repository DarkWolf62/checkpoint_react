import React, { useState } from "react";
import axios from "axios";
import { Container, TextField, Button, Typography, Box, Link, ThemeProvider, createTheme, CssBaseline, Snackbar, Alert } from "@mui/material";
import { useNavigate } from "react-router-dom"; // Importation de useNavigate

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

const LoginForm: React.FC = () => {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [openSnackbar, setOpenSnackbar] = useState(false); // Etat pour la Snackbar
    const [snackbarMessage, setSnackbarMessage] = useState(""); // Message à afficher dans la Snackbar
    const [snackbarSeverity, setSnackbarSeverity] = useState<"success" | "error">("success"); // Sévérité de la Snackbar
    const navigate = useNavigate(); // Hook de navigation

    const handleLogin = async () => {
        try {
            const response = await axios.post("http://localhost:8080/auth/login", { email, password });
            console.log("Login successful:", response.data);
            setSnackbarMessage("Login successful!"); // Message de succès
            setSnackbarSeverity("success"); // Sévérité en succès
            setOpenSnackbar(true); // Ouvre la Snackbar
            navigate("/home"); // Redirige après connexion réussie
        } catch (err) {
            setSnackbarMessage("Invalid email or password"); // Message d'erreur
            setSnackbarSeverity("error"); // Sévérité en erreur
            setOpenSnackbar(true); // Ouvre la Snackbar
        }
    };

    const handleCloseSnackbar = () => {
        setOpenSnackbar(false); // Ferme la Snackbar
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

            <Snackbar
                open={openSnackbar}
                autoHideDuration={6000}
                onClose={handleCloseSnackbar}
            >
                <Alert
                    onClose={handleCloseSnackbar}
                    severity={snackbarSeverity}
                    variant="filled"
                    sx={{ width: '100%' }}
                >
                    {snackbarMessage}
                </Alert>
            </Snackbar>
        </ThemeProvider>
    );
};

export default LoginForm;
