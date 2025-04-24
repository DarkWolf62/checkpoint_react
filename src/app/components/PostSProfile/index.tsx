import React, { useState, useEffect } from "react";
import axios from "axios";
import { Box, Typography, CircularProgress, Card, CardHeader, CardContent, Avatar, IconButton } from "@mui/material";
import ThumbUpIcon from "@mui/icons-material/ThumbUp";
import ThumbDownIcon from "@mui/icons-material/ThumbDown";
import OnePost from "../Posts/OnePost";
import PostComments from "../Posts/PostComments";
import { Button } from "@mui/material";
import {useNavigate} from "react-router-dom";

interface UserPostsProps {
    userId: string;
}

const PostSProfile: React.FC<UserPostsProps> = ({ userId }) => {
    const [posts, setPosts] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [selectedPost, setSelectedPost] = useState<any | null>(null);
    const [likes, setLikes] = useState<Record<string, number>>({});
    const [currentUserId, setCurrentUserId] = useState<string | null>(null);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchPosts = async () => {
            try {
                const token = localStorage.getItem("authToken");
                if (!token) {
                    throw new Error("No auth token found");
                }

                // Récupérer l'ID de l'utilisateur connecté
                const userResponse = await axios.get("http://localhost:8080/user/me", {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                });
                const loggedInUserId = userResponse.data.id;
                setCurrentUserId(loggedInUserId);

                // Récupérer les posts de l'utilisateur
                const response = await axios.get(
                    `http://localhost:8080/post/author?authorId=${userId}`,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`,
                        },
                    }
                );

                setPosts(response.data);

                // Récupérer le nombre de likes pour chaque post
                const likesCountResponses = await Promise.all(
                    response.data.map((post: any) =>
                        axios.get(`http://localhost:8080/like/count/${post.postId}`, {
                            headers: {
                                Authorization: `Bearer ${token}`,
                            },
                        })
                    )
                );
                const updatedLikes: Record<string, number> = {};
                likesCountResponses.forEach((res, index) => {
                    updatedLikes[response.data[index].postId] = res.data || 0;
                });
                setLikes(updatedLikes);
            } catch (err) {
                console.error("Error fetching posts:", err);
                setError("Erreur lors du chargement des posts.");
            } finally {
                setIsLoading(false);
            }
        };

        fetchPosts();
    }, [userId, navigate]);

    const getAuthHeaders = () => {
        const token = localStorage.getItem("authToken");
        return token
            ? {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            }
            : {};
    };

    const handleLike = async (postId: string, e: React.MouseEvent) => {
        e.stopPropagation();
        if (!currentUserId) return;

        try {
            await axios.post(
                "http://localhost:8080/like",
                { postId, userId: currentUserId },
                getAuthHeaders()
            );
            setLikes((prevLikes) => ({
                ...prevLikes,
                [postId]: (prevLikes[postId] || 0) + 1,
            }));
        } catch (error) {
            console.error("Erreur lors du like", error);
        }
    };

    const handleDislike = async (postId: string, e: React.MouseEvent) => {
        e.stopPropagation();
        if (!currentUserId) return;

        try {
            await axios.delete(
                `http://localhost:8080/like/post/${postId}/user/${currentUserId}`,
                getAuthHeaders()
            );
            setLikes((prevLikes) => ({
                ...prevLikes,
                [postId]: Math.max((prevLikes[postId] || 0) - 1, 0),
            }));
        } catch (error) {
            console.error("Erreur lors du dislike", error);
        }
    };

    if (isLoading) {
        return (
            <Box display="flex" justifyContent="center" alignItems="center" height="200px">
                <CircularProgress />
                <Typography variant="body1" style={{ marginLeft: "10px" }}>
                    Chargement des posts...
                </Typography>
            </Box>
        );
    }

    if (error) {
        return (
            <Typography variant="body1" color="error" align="center">
                {error}
            </Typography>
        );
    }

    if (selectedPost) {
        return (
            <Box display="flex" flexDirection="column" alignItems="center" mt={2}>
                <Button
                    variant="contained"
                    color="primary"
                    onClick={() => setSelectedPost(null)}
                    sx={{ mb: 2 }}
                >
                    Revenir en arrière
                </Button>
                <OnePost authorName={"me"} likes={0} post={selectedPost} />
            </Box>
        );
    }

    return (
        <Box display="flex" flexDirection="column" alignItems="center" mt={0}>
            {posts.length === 0 ? (
                <Typography variant="body1" align="center">
                    Aucun post à afficher
                </Typography>
            ) : (
                posts.map((post: any) => (
                    <Card
                        key={post.postId}
                        sx={{ mb: 4, backgroundColor: "#333333", maxWidth: 600, width: "100%", cursor: "pointer" }}
                        onClick={() => setSelectedPost(post)}
                    >
                        <CardHeader
                            avatar={<Avatar src={post.author.avatar} alt={post.author.pseudo || "Auteur"} />}
                            title={post.author.pseudo || "Auteur"}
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
                                <IconButton onClick={(e) => handleLike(post.postId, e)} color="primary">
                                    <ThumbUpIcon style={{ color: "#5579e6" }} />
                                </IconButton>
                                <IconButton onClick={(e) => handleDislike(post.postId, e)} color="secondary">
                                    <ThumbDownIcon style={{ color: "#f54747" }} />
                                </IconButton>
                                <Typography variant="body2" color="textSecondary">
                                    {likes[post.postId] || 0} {likes[post.postId] === 1 ? "like" : "likes"}
                                </Typography>
                            </Box>
                        </CardContent>
                        <CardContent>
                            {currentUserId && (
                                <PostComments
                                    postId={post.postId}
                                    writerId={currentUserId}
                                    onCommentAdded={() => console.log("Comment added")}
                                    showAllComments={false}
                                    commentLimit={2}
                                />
                            )}
                        </CardContent>
                    </Card>
                ))
            )}
        </Box>
    );
};

export default PostSProfile;