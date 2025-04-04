import React from "react";
import { createTheme, ThemeProvider, CssBaseline, Box, Typography } from "@mui/material";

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
            </Box>
        </ThemeProvider>
    );
};
