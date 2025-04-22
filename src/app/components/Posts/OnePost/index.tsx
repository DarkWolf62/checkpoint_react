import { useState, useEffect } from "react";
import { Card, CardHeader, CardContent, Typography, Avatar, CircularProgress, Box, IconButton } from "@mui/material";
import ThumbUpIcon from "@mui/icons-material/ThumbUp";
import ThumbDownIcon from "@mui/icons-material/ThumbDown";
import AddComment from "../AddComment";
import { OnePostProps } from "../../../interfaces/OnePostProps";
import { Comment } from "../../../interfaces/Comment";

const OnePost: React.FC<OnePostProps> = ({ post, authorName, likes }) => {
    const [likeCount, setLikeCount] = useState<number>(likes);
    const [isLiking, setIsLiking] = useState<boolean>(false);
    const [comments, setComments] = useState<Comment[]>([]);
    const [loadingComments, setLoadingComments] = useState<boolean>(true);

    useEffect(() => {
        fetchComments();
    }, [post.postId]);

    const fetchComments = async () => {
        setLoadingComments(true);
        try {
            const response = await fetch(`http://localhost:8080/comment/allComment?postId=${post.postId}`);
            if (!response.ok) {
                throw new Error(`Erreur HTTP : ${response.status}`);
            }
            const data = await response.json();
            setComments(
                data.filter((comment: Comment) => comment.postId === post.postId) // Filtrer par postId
                    .sort((a: Comment, b: Comment) => b.publishedDate - a.publishedDate) // Tri décroissant
            );
        } catch (error) {
            console.error("Erreur lors de la récupération des commentaires :", error);
        } finally {
            setLoadingComments(false);
        }
    };

    const handleLike = async () => {
        setIsLiking(true);
        try {
            await fetch(`http://localhost:8080/like`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ postId: post.postId, userId: post.author.userId }),
            });
            setLikeCount((prev) => prev + 1);
        } catch (error) {
            console.error("Erreur lors du like :", error);
        } finally {
            setIsLiking(false);
        }
    };

    const handleDislike = async () => {
        setIsLiking(true);
        try {
            await fetch(`http://localhost:8080/like/post/${post.postId}/user/${post.author.userId}`, {
                method: "DELETE",
            });
            setLikeCount((prev) => Math.max(prev - 1, 0));
        } catch (error) {
            console.error("Erreur lors du dislike :", error);
        } finally {
            setIsLiking(false);
        }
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
                <Box display="flex" alignItems="center" gap={1}>
                    <IconButton onClick={handleLike} disabled={isLiking} color="primary">
                        <ThumbUpIcon style={{ color: "#5579e6" }} />
                    </IconButton>
                    <IconButton onClick={handleDislike} disabled={isLiking} color="secondary">
                        <ThumbDownIcon style={{ color: "#f54747" }} />
                    </IconButton>
                    <Typography variant="body2" color="textSecondary">
                        {likeCount} {likeCount === 1 ? "like" : "likes"}
                    </Typography>
                </Box>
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
                            <Box key={comment.commentId} style={{ marginTop: "8px" }}>
                                <Typography variant="body2" color="textPrimary">
                                    {comment.content}
                                </Typography>
                            </Box>
                        ))
                    )}
                </Box>
            </CardContent>
        </Card>
    );
};

export default OnePost;