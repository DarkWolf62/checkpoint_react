import React from "react";
import { Container, TextField, Button, Typography, Box, Link, ThemeProvider, createTheme, CssBaseline } from "@mui/material";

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
    return (
        <ThemeProvider theme={darkTheme}>
            <CssBaseline />
            <Box sx={{ minHeight: "100vh", display: "flex", justifyContent: "center", alignItems: "center", backgroundColor: "background.default" }}>
                <Box sx={{ width: "100%", maxWidth: 400, padding: 3, boxShadow: 3, borderRadius: 2, backgroundColor: "background.paper" }}>
                    <Typography variant="h5" align="center" gutterBottom sx={{ color: "text.primary" }}>
                        Login
                    </Typography>
                    <TextField fullWidth label="Username" margin="normal" variant="outlined" InputLabelProps={{ style: { color: '#ffffff' } }} sx={{ input: { color: '#ffffff' } }} />
                    <TextField fullWidth label="Password" type="password" margin="normal" variant="outlined" InputLabelProps={{ style: { color: '#ffffff' } }} sx={{ input: { color: '#ffffff' } }} />
                    <Button fullWidth variant="contained" color="primary" sx={{ mt: 2 }}>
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

export default LoginForm;