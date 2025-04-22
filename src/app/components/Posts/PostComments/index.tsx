import { useEffect, useState } from "react";
import { Typography, Box, CircularProgress } from "@mui/material";
import { AddCommentProps } from "../../../interfaces/AddCommentsProps";
import { Comment } from "../../../interfaces/Comment";

const PostComments: React.FC<AddCommentProps> = ({ postId, writerId, showAllComments = false, commentLimit = 2 }) => {
    const [comments, setComments] = useState<Comment[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchComments();
    }, [postId]);

    const fetchComments = () => {
        setLoading(true);
        const token = localStorage.getItem("authToken"); // Récupération du token

        fetch("http://localhost:8080/comment/allComment", {
            headers: {
                "Authorization": `Bearer ${token}`,
                "Content-Type": "application/json"
            }
        })
            .then((res) => {
                if (!res.ok) {
                    throw new Error(`Erreur HTTP : ${res.status}`);
                }
                return res.json();
            })
            .then((data) => {
                const postComments = data
                    .filter((c: Comment) => c.postId === postId)
                    .sort((a: Comment, b: Comment) => b.publishedDate - a.publishedDate);

                setComments(showAllComments ? postComments : postComments.slice(0, commentLimit));
            })
            .catch((error) => {
                console.error("Erreur lors de la récupération des commentaires :", error);
            })
            .finally(() => setLoading(false));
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