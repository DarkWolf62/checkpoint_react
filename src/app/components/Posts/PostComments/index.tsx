import { useEffect, useState } from "react";
import { Typography, Box, CircularProgress } from "@mui/material";
import { AddCommentProps } from "../../../interfaces/AddCommentsProps";
import { Comment } from "../../../interfaces/Comment";

/**
 * Component to display comments for a specific post.
 *
 * @param {Object} props - The component props.
 * @param {string} props.postId - The ID of the post for which comments are displayed.
 * @param {boolean} [props.showAllComments=false] - Whether to show all comments or limit the number displayed.
 * @param {number} [props.commentLimit=2] - The maximum number of comments to display (if `showAllComments` is false).
 *
 * @returns {JSX.Element} The rendered component.
 */
const PostComments: React.FC<AddCommentProps> = ({ postId, showAllComments = false, commentLimit = 2 }) => {
    // State to store the list of comments
    const [comments, setComments] = useState<Comment[]>([]);
    // State to track the loading status
    const [loading, setLoading] = useState(true);

    // Fetch comments whenever the postId changes
    useEffect(() => {
        fetchComments();
    }, [postId]);

    /**
     * Fetches comments for the given post from the API.
     * Filters the comments by postId and applies the limit if `showAllComments` is false.
     */
    const fetchComments = () => {
        setLoading(true);
        const token = localStorage.getItem("authToken"); // Retrieve the authentication token from localStorage

        fetch("http://localhost:8080/comment/allComment", {
            headers: {
                "Authorization": `Bearer ${token}`, // Include the token in the Authorization header
                "Content-Type": "application/json"
            }
        })
            .then((res) => {
                if (!res.ok) {
                    throw new Error(`HTTP Error: ${res.status}`); // Handle HTTP errors
                }
                return res.json();
            })
            .then((data) => {
                // Filter comments by postId
                const postComments = data.filter((c: Comment) => c.postId === postId);

                // Set the comments state, applying the limit if necessary
                setComments(showAllComments ? postComments : postComments.slice(0, commentLimit));
            })
            .catch((error) => {
                console.error("Error fetching comments:", error); // Log any errors
            })
            .finally(() => setLoading(false)); // Ensure loading state is updated
    };

    return (
        <Box>
            {loading ? (
                // Show a loading spinner while comments are being fetched
                <CircularProgress size={24} />
            ) : comments.length === 0 ? (
                // Display a message if no comments are available
                <Typography variant="body2" color="textSecondary">
                    Aucun commentaire.
                </Typography>
            ) : (
                // Render the list of comments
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