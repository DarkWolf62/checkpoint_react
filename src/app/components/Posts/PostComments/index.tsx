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
        fetch("http://localhost:8080/comment/allComment")
            .then((res) => {
                if (!res.ok) {
                    throw new Error(`Erreur HTTP : ${res.status}`);
                }
                return res.json();
            })
            .then((data) => {
                const postComments = data
                    .filter((c: Comment) => c.postId === postId)
                    .sort((a: Comment, b: Comment) => b.publishedDate - a.publishedDate) // Tri décroissant
                    .slice(0, 2); // Limite à 2 commentaires

                console.log("Dates des commentaires triés :", postComments.map((c: { publishedDate: any; }) => c.publishedDate));
                setComments(postComments);
            })
            .catch((error) => {
                console.error("Erreur lors de la récupération des commentaires :", error);
            })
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