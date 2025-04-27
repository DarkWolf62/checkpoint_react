import { useEffect, useState } from "react";
import { Typography, Box, CircularProgress } from "@mui/material";
import { ExtendedAddCommentProps } from "./ExtendedAddCommentProps";
import { Comment } from "../../../services/Dtos/Comment";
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
const PostComments: React.FC<ExtendedAddCommentProps> = ({
  postId,
  showAllComments = false,
  commentLimit = 2,
  initialComments = []
}) => {
  // State to store the list of comments
  const [comments, setComments] = useState<Comment[]>(initialComments);
  // State to track the loading status
  const [loading] = useState<boolean>(false);

  useEffect(() => {
    if (Array.isArray(initialComments) && initialComments.length > 0) {
      // Use the provided comments and adjust slice if needed
      const slice = showAllComments ? initialComments : initialComments.slice(0, commentLimit);
      setComments(slice);
    }
  }, [postId, initialComments, showAllComments, commentLimit]);

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center">
        <CircularProgress size={24} />
      </Box>
    );
  }

  if (comments.length === 0) {
    return (
      <Typography variant="body2" color="textSecondary">
        Aucun commentaire pour l’instant.
      </Typography>
    );
  }

  return (
    <Box>
      {comments.map((comment: Comment) => (
        <Typography key={comment.commentId} variant="body2">
          {comment.content}
        </Typography>
      ))}
    </Box>
  );
};

export default PostComments;
