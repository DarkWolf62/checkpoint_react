import React from "react";
import { Fab, Typography, Box } from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import { useNavigate } from "react-router-dom";
import AllPosts from "../Posts/AllPosts";

export const Home: React.FC = () => {
    const navigate = useNavigate();

    return (
        <Box
            sx={{
                padding: 3,
                backgroundColor: "#000",
                minHeight: "100vh",
                color: "#fff"
            }}
        >
            <Typography
                variant="h4"
                align="center"
                gutterBottom
                sx={{
                    fontWeight: "bold",
                    marginBottom: 4,
                }}
            >
                Fil d'actualité
            </Typography>

            <AllPosts />

            {/* Bouton fixe en bas à droite */}
            <Fab
                color="primary"
                sx={{
                    position: "fixed",
                    bottom: 16,
                    right: 16,
                    backgroundColor: "#4169E1",
                    "&:hover": { backgroundColor: "#3659A2" },
                }}
                onClick={() => navigate("/create-post")}
            >
                <AddIcon sx={{ color: "white" }} />
            </Fab>
        </Box>
    );
};