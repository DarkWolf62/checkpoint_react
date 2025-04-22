import React, { useState, useEffect } from "react";
import axios from "axios";
import { Box, Typography, CircularProgress, Card, CardHeader, CardContent, Avatar } from "@mui/material";
import OnePost from "../Posts/OnePost";
import { Button } from "@mui/material";


interface UserPostsProps {
    userId: string;
}

const UserPosts: React.FC<UserPostsProps> = ({ userId }) => {
    const [posts, setPosts] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [selectedPost, setSelectedPost] = useState<any | null>(null); // État pour le post sélectionné

    useEffect(() => {
        const fetchPosts = async () => {
            try {
                const token = localStorage.getItem("authToken");
                if (!token) {
                    throw new Error("No auth token found");
                }

                const response = await axios.get(`http://localhost:8080/post/author`, {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                    params: {
                        authorId: userId,
                    },
                });

                setPosts(response.data);
            } catch (err) {
                console.error("Error fetching posts:", err);
                setError("Erreur lors du chargement des posts.");
            } finally {
                setIsLoading(false);
            }
        };

        fetchPosts();
    }, [userId]);

    if (isLoading) {
        return (
            <Box display="flex" justifyContent="center" alignItems="center" height="200px">
                <CircularProgress/>
                <Typography variant="body1" style={{marginLeft: "10px"}}>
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

    // Si un post est sélectionné, afficher le composant OnePost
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
                <OnePost authorName={'me'} likes={0} post={selectedPost} />
            </Box>
        );
    }

    return (
        <Box display="flex" flexDirection="column" alignItems="center" mt={10}>
            {posts.length === 0 ? (
                <Typography variant="body1" align="center">
                    Aucun post à afficher
                </Typography>
            ) : (
                posts.map((post: any) => (
                    <Card
                        key={post.postId}
                        sx={{mb: 4, backgroundColor: "#333333", maxWidth: 600, width: "100%", cursor: "pointer"}}
                        onClick={() => setSelectedPost(post)} // Mettre à jour l'état du post sélectionné
                    >
                        <CardHeader
                            avatar={<Avatar src={post.author.avatar} alt={post.author.pseudo || "Auteur"}/>}
                            title={post.author.pseudo || "Auteur"}
                            subheader={new Date(post.publishedDate).toLocaleString()}
                        />
                        <CardContent>
                            <Typography variant="body1">{post.content}</Typography>
                            {post.hashtag && (
                                <Typography variant="body2" color="textSecondary" style={{marginTop: "8px"}}>
                                    {post.hashtag}
                                </Typography>
                            )}
                            {post.image && (
                                <img
                                    src={post.image}
                                    alt="Post"
                                    style={{width: "100%", marginTop: "10px", borderRadius: "10px"}}
                                />
                            )}
                        </CardContent>
                    </Card>
                ))
            )}
        </Box>
    );
}

export default UserPosts;