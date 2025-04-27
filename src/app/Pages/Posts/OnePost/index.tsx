import { useState, useEffect, useCallback } from "react";
import { CircularProgress, Box, Typography } from "@mui/material";
import AddComment from "../../../components/Posts/AddComment";
import { OnePostProps } from "./OnePostProps";
import { useNavigate } from "react-router-dom";
import commentService from "../../../services/CommentService";
import { useAtom } from "jotai";
import { userConnected } from "../../../Stores/UserConnectedStore";
import { CommentWithUsername } from "../../../interfaces/CommentWithUsername";
import { PostCard } from "../../../components/Posts/PostCard/PostCard";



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
  const [loadingComments, setLoadingComments] = useState(true);
  // State to store the number of likes for the post
  const [userId, setUserId] = useState<string | null>(null);
  const navigate = useNavigate();
  const [userCon] = useAtom(userConnected);

  /**
     * Fetches the post's data, including comments, likes, and the current user's information.
     */
  const fetchPostData = useCallback(async () => {
    setLoadingComments(true);
    try {
      const [commentsRes, userRes] = await Promise.all([
        commentService.getAllComments(),
        userCon
      ]);
      const filteredComments = commentsRes
        .filter(c => c.postId === post.postId)
        .map(c => ({ ...c, username: "" })); // will fill
      const commentsWithUser = await Promise.all(
        filteredComments.map(async c => ({ ...c, username: userRes?.pseudo ?? "" }))
      );
      setComments([...commentsWithUser].sort((a, b) => new Date(b.publishedDate).getTime() - new Date(a.publishedDate).getTime()));
      setUserId(userRes?.userId ?? null);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingComments(false);
    }
  }, [post.postId, userCon]);
  
  // Fetch post data (comments, likes, and user info) when the post ID changes
  useEffect(() => {
    fetchPostData();
  }, [fetchPostData]);

  

  /**
     * Navigates to the author's profile page when their avatar is clicked.
     */
  const handleAvatarClick = () => navigate(`/user/${post.author.userId}`);

  if (!post) return <Typography>Post introuvable</Typography>;
  

  return (
    <Box>
      <PostCard
        avatarUrl={post.author.avatar}
        authorName={authorName}
        publishedDate={post.publishedDate}
        content={post.content}
        hashtag={post.hashtag}
        image={post.image}
        onAvatarClick={handleAvatarClick}
        postId={post.postId}
      />
      <Box sx={{ maxWidth: 600, margin: "0 auto" }}>
        <AddComment postId={post.postId} writerId={userId!} onCommentAdded={fetchPostData} />
        {loadingComments ? <CircularProgress /> : (
          comments.length ? comments.map(c => <Typography key={c.commentId}><strong>{c.username}</strong>: {c.content}</Typography>)
            : <Typography color="textSecondary">Aucun commentaire</Typography>
        )}
      </Box>
    </Box>
  );
};

export default OnePost;