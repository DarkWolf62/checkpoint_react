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
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { useNotifications } from "@toolpad/core/useNotifications";

interface CommentWithUsername extends Comment {
    username: string;
}

const OnePost: React.FC<OnePostProps> = ({ post, authorName }) => {
    const [comments, setComments] = useState<CommentWithUsername[]>([]);
    const [loadingComments, setLoadingComments] = useState<boolean>(true);
    const [likeCount, setLikeCount] = useState<number>(0);
    const [userId, setUserId] = useState<string | null>(null);
    const token = localStorage.getItem("authToken");
    const navigate = useNavigate();
    const notifications = useNotifications();

    useEffect(() => {
        fetchPostData();
    }, [post.postId]);

    const getAuthHeaders = () => {
        return token
            ? {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            }
            : {};
    };

    const fetchPostData = async () => {
        setLoadingComments(true);
        try {
            // Récupérer tous les commentaires
            const commentsResponse = await axios.get(
                `http://localhost:8080/comment/allComment?postId=${post.postId}`,
                getAuthHeaders()
            );
            const data: Comment[] = commentsResponse.data;

            // Filtrer les commentaires liés au post sélectionné
            const filtered = data.filter(comment => comment.postId === post.postId);

            // Ajouter les pseudos des auteurs
            const commentsWithUsernames = await Promise.all(
                filtered.map(async (comment) => ({
                    ...comment,
                    username: await fetchUsername(comment.writerId),
                }))
            );

            // Trier par date (les plus récents en haut)
            setComments(
                commentsWithUsernames.sort(
                    (a, b) => new Date(b.publishedDate).getTime() - new Date(a.publishedDate).getTime()
                )
            );

            // Récupérer le nombre de likes
            const likesResponse = await axios.get(
                `http://localhost:8080/like/count/${post.postId}`,
                getAuthHeaders()
            );
            setLikeCount(likesResponse.data || 0);

            // Récupérer l'utilisateur connecté
            const userResponse = await axios.get(
                "http://localhost:8080/user/me",
                getAuthHeaders()
            );
            setUserId(userResponse.data.id);
        } catch (err) {
            console.error("Erreur lors de la récupération des données du post :", err);
        } finally {
            setLoadingComments(false);
        }
    };

    const fetchUsername = async (userId: string): Promise<string> => {
        try {
            const res = await axios.get(`http://localhost:8080/user/${userId}`, getAuthHeaders());
            return res.data.pseudo;
        } catch (err) {
            console.error(`Erreur lors de la récupération du pseudo pour l'ID ${userId}`, err);
            return "Utilisateur inconnu";
        }
    };

    const handleLike = async (e: React.MouseEvent) => {
        e.stopPropagation();
        if (!userId) {
            console.error("Utilisateur non connecté");
            return;
        }

        try {
            await axios.post(
                "http://localhost:8080/like",
                { postId: post.postId, userId },
                getAuthHeaders()
            );

            notifications.show("Post liké avec succès!", {
                severity: "success",
                autoHideDuration: 3000,
            });

            setLikeCount((prev) => prev + 1);
        } catch (error: any) {
            if (error.response && error.response.status === 409) {
                notifications.show("Ce post est déjà liké", {
                    severity: "warning",
                    autoHideDuration: 3000,
                });
            } else {
                console.error("Erreur lors du like", error);
            }
        }
    };

    const handleDislike = async (e: React.MouseEvent) => {
        e.stopPropagation();
        if (!userId) {
            console.error("Utilisateur non connecté");
            return;
        }

        try {
            await axios.delete(
                `http://localhost:8080/like/post/${post.postId}/user/${userId}`,
                getAuthHeaders()
            );

            notifications.show("Post disliké avec succès!", {
                severity: "success",
                autoHideDuration: 3000,
            });

            setLikeCount((prev) => Math.max(prev - 1, 0));
        } catch (error) {
            notifications.show("Ce post n'a pas été liké ou a déjà été disliké", {
                severity: "warning",
                autoHideDuration: 3000,
            });
        }
    };

    const handleAvatarClick = () => {
        navigate(`/user/${post.author.userId}`);
    };

    const refreshComments = () => {
        fetchPostData();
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
                        onClick={handleAvatarClick}
                        style={{ cursor: "pointer" }}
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
                        style={{
                            width: "100%",
                            height: "auto",
                            marginTop: "10px",
                            borderRadius: "10px",
                            maxHeight: "300px",
                            objectFit: "contain",
                        }}
                    />
                )}
            </CardContent>
            <CardContent>
                <Box display="flex" alignItems="center" gap={1}>
                    <IconButton onClick={handleLike} color="primary">
                        <ThumbUpIcon style={{ color: "#5579e6" }} />
                    </IconButton>
                    <IconButton onClick={handleDislike} color="secondary">
                        <ThumbDownIcon style={{ color: "#f54747" }} />
                    </IconButton>
                    <Typography variant="body2" color="textSecondary">
                        {likeCount} {likeCount === 1 ? "like" : "likes"}
                    </Typography>
                </Box>
            </CardContent>
            <CardContent>
                <AddComment postId={post.postId} writerId={userId!} onCommentAdded={refreshComments} />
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
