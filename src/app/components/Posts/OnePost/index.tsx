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

/**
 * Interface extending the Comment interface to include the username of the comment's author.
 */
interface CommentWithUsername extends Comment {
    username: string;
}

/**
 * Component to display a single post with its details, likes, and comments.
 *
 * This component fetches and displays the post's comments, allows users to like or dislike the post,
 * and provides functionality to add new comments. It also shows the author's avatar and name.
 *
 * @param {OnePostProps} props - The props for the component.
 * @param {Post} props.post - The post object containing details like content, author, and image.
 * @param {string} props.authorName - The name of the post's author.
 * @returns {JSX.Element} The rendered OnePost component.
 */
const OnePost: React.FC<OnePostProps> = ({ post, authorName }) => {
    // State to store the list of comments with usernames
    const [comments, setComments] = useState<CommentWithUsername[]>([]);
    // State to manage the loading state of comments
    const [loadingComments, setLoadingComments] = useState<boolean>(true);
    // State to store the number of likes for the post
    const [likeCount, setLikeCount] = useState<number>(0);
    // State to store the current user's ID
    const [userId, setUserId] = useState<string | null>(null);
    // Retrieve the authentication token from localStorage
    const token = localStorage.getItem("authToken");
    const navigate = useNavigate();
    const notifications = useNotifications();

    // Fetch post data (comments, likes, and user info) when the post ID changes
    useEffect(() => {
        fetchPostData();
    }, [post.postId]);

    /**
     * Returns the authorization headers for API requests.
     *
     * @returns {object} The headers containing the authorization token.
     */
    const getAuthHeaders = () => {
        return token
            ? {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            }
            : {};
    };

    /**
     * Fetches the post's data, including comments, likes, and the current user's information.
     */
    const fetchPostData = async () => {
        setLoadingComments(true);
        try {
            // Fetch all comments for the post
            const commentsResponse = await axios.get(
                `http://localhost:8080/comment/allComment?postId=${post.postId}`,
                getAuthHeaders()
            );
            const data: Comment[] = commentsResponse.data;

            // Filter comments related to the selected post
            const filtered = data.filter(comment => comment.postId === post.postId);

            // Add usernames to the comments
            const commentsWithUsernames = await Promise.all(
                filtered.map(async (comment) => ({
                    ...comment,
                    username: await fetchUsername(comment.writerId),
                }))
            );

            // Sort comments by date (most recent first)
            setComments(
                commentsWithUsernames.sort(
                    (a, b) => new Date(b.publishedDate).getTime() - new Date(a.publishedDate).getTime()
                )
            );

            // Fetch the number of likes for the post
            const likesResponse = await axios.get(
                `http://localhost:8080/like/count/${post.postId}`,
                getAuthHeaders()
            );
            setLikeCount(likesResponse.data || 0);

            // Fetch the current user's information
            const userResponse = await axios.get(
                "http://localhost:8080/user/me",
                getAuthHeaders()
            );
            setUserId(userResponse.data.id);
        } catch (err) {
            console.error("Error fetching post data:", err);
        } finally {
            setLoadingComments(false);
        }
    };

    /**
     * Fetches the username of a user by their ID.
     *
     * @param {string} userId - The ID of the user.
     * @returns {Promise<string>} The username of the user.
     */
    const fetchUsername = async (userId: string): Promise<string> => {
        try {
            const res = await axios.get(`http://localhost:8080/user/${userId}`, getAuthHeaders());
            return res.data.pseudo;
        } catch (err) {
            console.error(`Error fetching username for ID ${userId}`, err);
            return "Unknown user";
        }
    };

    /**
     * Handles the like action for the post.
     *
     * @param {React.MouseEvent} e - The mouse event triggered by the like button.
     */
    const handleLike = async (e: React.MouseEvent) => {
        e.stopPropagation();
        if (!userId) {
            console.error("User not logged in");
            return;
        }

        try {
            await axios.post(
                "http://localhost:8080/like",
                { postId: post.postId, userId },
                getAuthHeaders()
            );

            notifications.show("Post liked successfully!", {
                severity: "success",
                autoHideDuration: 3000,
            });

            setLikeCount((prev) => prev + 1);
        } catch (error: any) {
            if (error.response && error.response.status === 409) {
                notifications.show("This post is already liked", {
                    severity: "warning",
                    autoHideDuration: 3000,
                });
            } else {
                console.error("Error liking post", error);
            }
        }
    };

    /**
     * Handles the dislike action for the post.
     *
     * @param {React.MouseEvent} e - The mouse event triggered by the dislike button.
     */
    const handleDislike = async (e: React.MouseEvent) => {
        e.stopPropagation();
        if (!userId) {
            console.error("User not logged in");
            return;
        }

        try {
            await axios.delete(
                `http://localhost:8080/like/post/${post.postId}/user/${userId}`,
                getAuthHeaders()
            );

            notifications.show("Post disliked successfully!", {
                severity: "success",
                autoHideDuration: 3000,
            });

            setLikeCount((prev) => Math.max(prev - 1, 0));
        } catch (error) {
            notifications.show("This post has not been liked or has already been disliked", {
                severity: "warning",
                autoHideDuration: 3000,
            });
        }
    };

    /**
     * Navigates to the author's profile page when their avatar is clicked.
     */
    const handleAvatarClick = () => {
        navigate(`/user/${post.author.userId}`);
    };

    /**
     * Refreshes the comments by re-fetching the post's data.
     */
    const refreshComments = () => {
        fetchPostData();
    };

    if (!post) {
        return (
            <Typography variant="body1" align="center">
                Post not found.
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
                        <CircularProgress />
                    ) : (
                        comments.map((comment) => (
                            <Box key={comment.commentId} sx={{ mt: 2 }}>
                                <Typography variant="body2" color="textSecondary">
                                    {comment.username}
                                </Typography>
                                <Typography variant="body1">{comment.content}</Typography>
                            </Box>
                        ))
                    )}
                </Box>
            </CardContent>
        </Card>
    );
};

export default OnePost;