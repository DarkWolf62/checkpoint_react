import React, { useState, useEffect } from "react";
import { Box, Typography, CircularProgress, Button } from "@mui/material";
import OnePost from "../Posts/OnePost";
import { useNavigate } from "react-router-dom";
import authService from "../../services/AuthService";
import userService from "../../services/UserService";
import postService from "../../services/PostService";
import { Post } from "../../interfaces/Post";
import commentService from "../../services/CommentService";
import PostList from "../../components/Posts/PostList/PostList";
import { UserPostsProps } from "./UserPostsProps";
import { Comment } from "../../services/Dtos/Comment";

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
  const [posts, setPosts] = useState<Post[]>([]);
  // State to manage the loading state
  const [isLoading, setIsLoading] = useState(true);
  // State to store any error messages
  const [error, setError] = useState<string | null>(null);
  // State to store the currently selected post for detailed view
  const [selectedPost, setSelectedPost] = useState<Post | null>(null);
  // State to store the current logged-in user's ID
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [hoveredPostId, setHoveredPostId] = useState<string | null>(null);
  const [commentsMap, setCommentsMap] = useState<Record<string, Comment[]>>({});

  const navigate = useNavigate();

  /**
     * Fetches the user's posts and their like counts.
     * Also retrieves the current logged-in user's ID.
     */
  useEffect(() => {
    const fetchPosts = async () => {
      try {
        if (!authService.getToken()) {
          throw new Error("No auth token found");
        }

        // Récupérer l'ID de l'utilisateur connecté
        const userResponse = await userService.me();
        const loggedInUserId = userResponse.id;
        setCurrentUserId(loggedInUserId);

        // Récupérer les posts de l'utilisateur
        const response = await postService.getPostsByAuthor(userId);
        const sorted = [...response].sort((a, b) => new Date(b.publishedDate).getTime() - new Date(a.publishedDate).getTime());
        setPosts(sorted);

        await fetchAllComments()        
      } catch (err) {
        console.error("Error fetching posts:", err);
        setError("Erreur lors du chargement des posts.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchPosts();
  }, [userId, navigate]);


  const fetchAllComments = async () => {
    try {
      const allComments = await commentService.getAllComments();
      const map: Record<string, Comment[]> = {};
      allComments.forEach((c: Comment) => {
        if (!map[c.postId]) map[c.postId] = [];
        map[c.postId].push(c);
      });
      setCommentsMap(map);
    } catch (error) {
      console.error('Erreur récupération commentaires', error);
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
        <OnePost authorName={"me"} post={selectedPost}/>
      </Box>
    );
  }

  return (
    <Box display="flex" flexDirection="column" alignItems="center" mt={0}>
      <PostList
        posts={posts}
        authors={{ [userId]: "me" }} // Assuming the author is the user itself
        commentsMap={commentsMap} // Assuming no comments are fetched here
        userId={currentUserId}
        role={null} // Assuming no role is needed here
        hoveredPostId={hoveredPostId} // Assuming no hoveredPostId is needed here
        setHoveredPostId={setHoveredPostId}
        onPostClick={setSelectedPost}
        fetchAllComments={fetchAllComments}
        setPosts={setPosts}
      />
    </Box>
  );
};

export default PostSProfile;
