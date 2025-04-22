import { useState, useEffect } from "react";
import { Card, CardHeader, CardContent, Typography, Avatar, CircularProgress, Box } from "@mui/material";
import AddComment from "../AddComment";
import { OnePostProps } from "../../../interfaces/OnePostProps";
import { Comment } from "../../../interfaces/Comment";

const OnePost: React.FC<OnePostProps> = ({ post, authorName, likes }) => {
    const [comments, setComments] = useState<Comment[]>([]);
    const [loadingComments, setLoadingComments] = useState(true);

    useEffect(() => {
        fetchComments();
    }, [post.postId]);

    const fetchComments = () => {
        setLoadingComments(true);
        fetch(`http://localhost:8080/comment/allComment?postId=${post.postId}`)
            .then((res) => {
                if (!res.ok) {
                    throw new Error(`Erreur HTTP : ${res.status}`);
                }
                return res.json();
            })
            .then((data) => {
                setComments(
                    data.sort((a: Comment, b: Comment) => b.publishedDate - a.publishedDate) // Tri décroissant
                );
            })
            .catch((error) => {
                console.error("Erreur lors de la récupération des commentaires :", error);
            })
            .finally(() => setLoadingComments(false));
    };

    const refreshComments = () => {
        fetchComments();
    };

    if (!post) {
        return (
            <Typography variant="body1" align="center">
                Post introuvable.
            </Typography>
        );
    }

    return (
        <Card sx={{ maxWidth: "600px", margin: "20px auto", backgroundColor: "#333333" }}>
            <CardHeader
                avatar={<Avatar src={post.author.avatar} alt={authorName} />}
                title={authorName}
                subheader={new Date(post.publishedDate).toLocaleString()}
            />
            <CardContent>
                <Typography variant="body1">{post.content}</Typography>
                {post.hashtag && (
                    <Typography variant="body2" color="textSecondary" style={{ marginTop: "8px" }}>
                        {post.hashtag}
                    </Typography>
                )}
                {post.image && (
                    <img
                        src={post.image}
                        alt="Post"
                        style={{ width: "100%", marginTop: "10px", borderRadius: "10px" }}
                    />
                )}
            </CardContent>
            <CardContent>
                <AddComment postId={post.postId} writerId={post.author.userId} onCommentAdded={refreshComments} />
                <Box>
                    {loadingComments ? (
                        <CircularProgress size={24} />
                    ) : comments.length === 0 ? (
                        <Typography variant="body2" color="textSecondary">
                            Aucun commentaire pour l’instant.
                        </Typography>
                    ) : (
                        comments.map((comment) => (
                            <Typography key={comment.commentId} variant="body2" style={{ marginTop: "8px" }}>
                                {comment.content}
                            </Typography>
                        ))
                    )}
                </Box>
            </CardContent>
        </Card>
    );
};

export default OnePost;