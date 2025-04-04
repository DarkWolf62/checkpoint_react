import { useEffect, useState } from "react";
import { Typography, Box, CircularProgress } from "@mui/material";
import AddComment from "./../AddComment";
import { AddCommentProps } from "../../../interfaces/AddCommentsProps";
import { Comment } from "../../../interfaces/Comment";

const PostComments: React.FC<AddCommentProps> = ({ postId, writerId }) => {
    const [comments, setComments] = useState<Comment[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchComments();
    }, [postId]);

    const fetchComments = () => {
        setLoading(true);
        fetch("/comments/allComment")
            .then((res) => res.json())
            .then((data) => {
                console.log("Données récupérées :", data);
                const postComments = data.filter((c: Comment) => c.postId === postId);
                console.log("Commentaires filtrés :", postComments);
                postComments.sort((a: Comment, b: Comment) => new Date(b.publishedDate).getTime() - new Date(a.publishedDate).getTime());
                setComments(postComments.slice(0, 2)); // Récupère les 2 derniers
            })
            .catch((error) => console.error("Erreur lors de la récupération des commentaires :", error))
            .finally(() => setLoading(false));
    };

    const refreshComments = () => {
        fetchComments();
    };

    return (
        <Box>
            {loading ? (
                <CircularProgress size={24} />
            ) : comments.length === 0 ? (
                <Typography variant="body2" color="textSecondary">
                    Aucun commentaire pour l’instant.
                </Typography>
            ) : (
                comments.map((comment: Comment) => (
                    <Typography key={comment.commentId} variant="body2">
                        {comment.content}
                    </Typography>
                ))
            )}
        </Box>
    );
};

export default PostComments;