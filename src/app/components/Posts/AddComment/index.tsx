import React, { useState } from "react";
import { TextField, Button, Box } from "@mui/material";
import { AddCommentProps } from "./AddCommentsProps";
import commentService from "../../../services/CommentService";
import authService from "../../../services/AuthService";
import { useAtom } from "jotai";
import { userConnected } from "../../../Stores/UserConnectedStore";


/**
 * Component for adding a comment to a post.
 *
 * This component allows users to write and submit comments for a specific post.
 * It fetches the current user's information and sends the comment to the backend.
 *
 * @param {AddCommentProps} props - The props for the component.
 * @param {string} props.postId - The ID of the post to which the comment is being added.
 * @param {() => void} props.onCommentAdded - Callback function to refresh the comment list after a comment is added.
 * @returns {JSX.Element} The rendered AddComment component.
 */
const AddComment: React.FC<AddCommentProps> = ({ postId, onCommentAdded }) => {
    // State to manage the comment input value
    const [comment, setComment] = useState("");
    // State to manage the loading state of the submit button
    const [loading, setLoading] = useState(false);
    // State to store the current user's ID
    const [userId, setUserId] = useState<string | null>(null);
    const [userCon] = useAtom(userConnected);
    

    /**
     * Fetches the current user's data from the backend.
     *
     * This function retrieves the user's information using the store useAtom(userConnected)
     * and sets the user ID in the state.
     */
    const fetchUserData = async () => {
        if (!authService.getToken()) {
            console.error("Token non trouvé");
            return;
        }

        try {
            const userData = userCon;
            if(userData)
                setUserId(userData?.userId);
        } catch {
            throw new Error("Erreur lors de la récupération des informations de l'utilisateur");
        }
    };

    /**
     * Handles the submission of a new comment.
     *
     * This function sends the comment to the backend and triggers the `onCommentAdded` callback
     * to refresh the comment list.
     */
    const handleSubmit = async () => {
        if (!comment.trim() || !userId) return;

        setLoading(true);
        try {
            const token = localStorage.getItem("token");
            if (!token) throw new Error("Token non trouvé");

            await commentService.createComment(
                {
                    content: comment,
                    postId,
                    writerId: userId, 
                },);

            setComment("");
            onCommentAdded();
        } catch {
            throw new Error("Erreur lors de l'ajout du commentaire");
        } finally {
            setLoading(false);
        }
    };

    // Fetch user data when the component is mounted
    React.useEffect(() => {
        fetchUserData();
    });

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
