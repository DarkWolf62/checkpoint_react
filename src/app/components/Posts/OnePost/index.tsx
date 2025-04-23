import { useState, useEffect } from "react";
import {
    Card, CardHeader, CardContent, Typography,
    Avatar, CircularProgress, Box, IconButton
} from "@mui/material";
import ThumbUpIcon from "@mui/icons-material/ThumbUp";
import ThumbDownIcon from "@mui/icons-material/ThumbDown";
import AddComment from "../AddComment";
import { OnePostProps } from "../../../interfaces/OnePostProps";
import { Comment } from "../../../interfaces/Comment";
import {useNavigate} from "react-router-dom";

interface CommentWithUsername extends Comment {
    username: string;
}

const OnePost: React.FC<OnePostProps> = ({ post, authorName, likes }) => {
    const [likeCount, setLikeCount] = useState<number>(likes);
    const [isLiking, setIsLiking] = useState<boolean>(false);
    const [comments, setComments] = useState<CommentWithUsername[]>([]);
    const [loadingComments, setLoadingComments] = useState<boolean>(true);
    const token = localStorage.getItem("authToken");
    const navigate = useNavigate();

    useEffect(() => {
        fetchComments();
    }, [post.postId]);

    const fetchUsername = async (userId: string): Promise<string> => {
        try {
            const res = await fetch(`http://localhost:8080/user/${userId}`, {
                headers: {
                    "Authorization": `Bearer ${token}`,
                    "Content-Type": "application/json"
                }
            });
            if (!res.ok) throw new Error();
            const user = await res.json();
            return user.username;
        } catch (err) {
            console.error(`Erreur lors de la récupération du username pour l'ID ${userId}`, err);
            return "Utilisateur inconnu";
        }
    };

    const fetchComments = async () => {
        setLoadingComments(true);
        try {
            const res = await fetch(`http://localhost:8080/comment/allComment?postId=${post.postId}`, {
                headers: {
                    "Authorization": `Bearer ${token}`,
                    "Content-Type": "application/json"
                }
            });
            if (!res.ok) throw new Error(`Erreur HTTP : ${res.status}`);
            const data: Comment[] = await res.json();

            const filteredSortedComments = data
                .filter((comment) => comment.postId === post.postId)
                .sort((a, b) => b.publishedDate - a.publishedDate);

            const commentsWithUsernames = await Promise.all(
                filteredSortedComments.map(async (comment) => ({
                    ...comment,
                    username: await fetchUsername(comment.writerId),
                }))
            );

            setComments(commentsWithUsernames);
        } catch (err) {
            console.error("Erreur lors de la récupération des commentaires :", err);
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
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify({ postId: post.postId, userId: post.author.userId }),
            });
            setLikeCount((prev) => prev + 1);
        } catch (err) {
            console.error("Erreur lors du like :", err);
        } finally {
            setIsLiking(false);
        }
    };

    const handleDislike = async () => {
        setIsLiking(true);
        try {
            await fetch(`http://localhost:8080/like/post/${post.postId}/user/${post.author.userId}`, {
                method: "DELETE",
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            });
            setLikeCount((prev) => Math.max(prev - 1, 0));
        } catch (err) {
            console.error("Erreur lors du dislike :", err);
        } finally {
            setIsLiking(false);
        }
    };

    const handleAvatarClick = () => {
        navigate(`/user/${post.author.userId}`);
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
                avatar={
                    <Avatar
                        src={post.author.avatar}
                        alt={authorName}
                        onClick={handleAvatarClick} // Ajout de l'événement onClick
                        style={{ cursor: "pointer" }} // Ajout d'un curseur pour indiquer que c'est cliquable
                    />
                }
                title={authorName}
                subheader={new Date(post.publishedDate).toLocaleString()}
            />
            <CardContent>
                <Typography variant="body1">{post.content}</Typography>
                {post.hashtag && (
                    <Typography variant="body2" color="textSecondary" sx={{ mt: 1 }}>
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
                            <Box key={comment.commentId} sx={{ mt: 1 }}>
                                <Typography variant="body2" color="textPrimary">
                                    <strong>{comment.username}</strong>: {comment.content}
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
