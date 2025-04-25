import React, { useState, useEffect } from "react";
import axios from "axios";
import { Box, Typography, CircularProgress, Card, CardHeader, CardContent, Avatar, IconButton } from "@mui/material";
import ThumbUpIcon from "@mui/icons-material/ThumbUp";
import ThumbDownIcon from "@mui/icons-material/ThumbDown";
import OnePost from "../Posts/OnePost";
import PostComments from "../Posts/PostComments";
import { Button } from "@mui/material";
import { useNavigate } from "react-router-dom";

/**
 * Props interface for the PostSProfile component.
 * @interface UserPostsProps
 * @property {string} userId - The ID of the user whose posts are displayed.
 */
interface UserPostsProps {
    userId: string;
}

/**
 * Component to display a user's profile posts.
 *
 * This component fetches and displays all posts created by a specific user.
 * It allows users to like, dislike, and view individual posts in detail.
 *
 * @param {UserPostsProps} props - The props for the component.
 * @returns {JSX.Element} The rendered PostSProfile component.
 */
const PostSProfile: React.FC<UserPostsProps> = ({ userId }) => {
    // State to store the list of posts
    const [posts, setPosts] = useState([]);
    // State to manage the loading state
    const [isLoading, setIsLoading] = useState(true);
    // State to store any error messages
    const [error, setError] = useState<string | null>(null);
    // State to store the currently selected post for detailed view
    const [selectedPost, setSelectedPost] = useState<any | null>(null);
    // State to store the number of likes for each post
    const [likes, setLikes] = useState<Record<string, number>>({});
    // State to store the current logged-in user's ID
    const [currentUserId, setCurrentUserId] = useState<string | null>(null);
    const navigate = useNavigate();

    /**
     * Fetches the user's posts and their like counts.
     * Also retrieves the current logged-in user's ID.
     */
    useEffect(() => {
        const fetchPosts = async () => {
            try {
                const token = localStorage.getItem("authToken");
                if (!token) {
                    throw new Error("No auth token found");
                }

                // Fetch the logged-in user's ID
                const userResponse = await axios.get("http://localhost:8080/user/me", {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                });
                const loggedInUserId = userResponse.data.id;
                setCurrentUserId(loggedInUserId);

                // Fetch the posts created by the specified user
                const response = await axios.get(
                    `http://localhost:8080/post/author?authorId=${userId}`,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`,
                        },
                    }
                );

                setPosts(response.data);

                // Fetch the like counts for each post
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

    /**
     * Returns the authorization headers for API requests.
     *
     * @returns {object} The headers containing the authorization token.
     */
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

    /**
     * Handles the like action for a post.
     *
     * @param {string} postId - The ID of the post to like.
     * @param {React.MouseEvent} e - The mouse event triggered by the like button.
     */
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

    /**
     * Handles the dislike action for a post.
     *
     * @param {string} postId - The ID of the post to dislike.
     * @param {React.MouseEvent} e - The mouse event triggered by the dislike button.
     */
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
                                    onCommentAdded={() => {}}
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