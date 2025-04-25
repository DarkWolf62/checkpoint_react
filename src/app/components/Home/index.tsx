import React from "react";
import { Fab, Typography, Box } from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import { useNavigate } from "react-router-dom";
import AllPosts from "../Posts/AllPosts";

/**
 * Home component that serves as the main feed page of the application.
 *
 * This component displays a list of posts and includes a floating action button
 * to navigate to the post creation page.
 *
 * @returns {JSX.Element} The rendered Home component.
 */
export const Home: React.FC = () => {
    // Hook to programmatically navigate between routes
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
            {/* Page title */}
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

            {/* Component to display all posts */}
            <AllPosts />

            {/* Floating action button to navigate to the post creation page */}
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