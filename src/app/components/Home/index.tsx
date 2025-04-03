import React from "react";
import { Fab } from "@mui/material";
import AddIcon from "@mui/icons-material/Add";

export const Home: React.FC = () => {
    return (
        <div>
            <h1>Bienvenue sur la page d'accueil</h1>
            <p>Ceci est un exemple de page d'accueil.</p>

            {/* Bouton fixe en bas à droite */}
            <Fab
                color="primary"
                sx={{
                    position: "fixed",
                    bottom: 16,
                    right: 16,
                    backgroundColor: "#4169E1",
                    "&:hover": { backgroundColor: "#3659A2" }
                }}
            >
                <AddIcon sx={{ color: "white" }} />
            </Fab>
        </div>
    );
};
