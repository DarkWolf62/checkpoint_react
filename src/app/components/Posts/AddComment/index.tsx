import React, { useState } from "react";
import { TextField, Button, Box } from "@mui/material";
import { AddCommentProps } from "../../../interfaces/AddCommentsProps";

const AddComment: React.FC<AddCommentProps> = ({ postId, onCommentAdded }) => {
    const [comment, setComment] = useState("");
    const [loading, setLoading] = useState(false);
    const [userId, setUserId] = useState<string | null>(null);

    // Récupérer l'utilisateur connecté avec la route /user/me
    const fetchUserData = async () => {
        const token = localStorage.getItem("authToken");
        if (!token) {
            console.error("Token non trouvé");
            return;
        }

        try {
            const response = await fetch("http://localhost:8080/user/me", {
                method: "GET",
                headers: {
                    "Authorization": `Bearer ${token}`,
                },
            });

            if (!response.ok) {
                throw new Error("Erreur lors de la récupération des informations de l'utilisateur");
            }

            const userData = await response.json();
            setUserId(userData.id); // Ou toute autre propriété (comme pseudo) que tu veux récupérer
        } catch (error) {
            console.error(error);
        }
    };

    const handleSubmit = async () => {
        if (!comment.trim() || !userId) return;

        setLoading(true);
        try {
            const token = localStorage.getItem("authToken");
            if (!token) throw new Error("Token non trouvé");

            const response = await fetch("http://localhost:8080/comment/createComment", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    content: comment,
                    postId,
                    writerId: userId, // Utilisation du userId récupéré
                }),
            });

            if (!response.ok) throw new Error("Erreur lors de l'ajout du commentaire");

            setComment(""); // Réinitialiser le champ de texte
            onCommentAdded(); // Rafraîchir la liste des commentaires
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    // Récupérer les infos utilisateur lors du premier rendu
    React.useEffect(() => {
        fetchUserData();
    }, []);

    return (
        <Box display="flex" alignItems="center" mt={1}>
            <TextField
                label="Ajouter un commentaire..."
                variant="outlined"
                size="small"
                fullWidth
                value={comment}
                onChange={(e) => setComment(e.target.value)}
            />
            <Button
                onClick={handleSubmit}
                variant="contained"
                color="primary"
                disabled={loading || !comment.trim()}
                sx={{ ml: 1 }}
            >
                Envoyer
            </Button>
        </Box>
    );
};

export default AddComment;
