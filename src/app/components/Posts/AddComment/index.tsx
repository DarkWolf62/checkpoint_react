import { useState } from "react";
import { TextField, Button, Box } from "@mui/material";
import {AddCommentProps} from "../../../interfaces/AddCommentsProps";

const AddComment: React.FC<AddCommentProps> = ({ postId, writerId, onCommentAdded }) => {
    const [comment, setComment] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async () => {
        if (!comment.trim()) return;

        setLoading(true);
        try {
            const token = localStorage.getItem("authToken");

            const response = await fetch("http://localhost:8080/comment/createComment", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    content: comment,
                    postId,
                    writerId,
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
