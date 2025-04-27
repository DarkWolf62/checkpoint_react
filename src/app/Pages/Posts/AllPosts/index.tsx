import { useState, useEffect } from "react";
import { Typography, Box, CircularProgress, Divider, Button } from "@mui/material";
import { Post } from "../../../interfaces/Post";
import OnePost from "../OnePost";
import postService from "../../../services/PostService";
import userService from "../../../services/UserService";
import authService from "../../../services/AuthService";
import banService from "../../../services/BanService";
import commentService from "../../../services/CommentService";
import { User } from "../../../services/Dtos/User";
import { useAtom } from "jotai";
import PostList from "../../../components/Posts/PostList/PostList";
import PostSearchService from "../../../components/Posts/PostSearchService/PostSearchService";
import { userConnected } from "../../../Stores/UserConnectedStore";
import { Comment } from "../../../services/Dtos/Comment";
import { Ban } from "../../../services/Dtos/Ban";


/**
 * Component to display all posts with search, like/dislike, and interaction functionalities.
 *
 * This component fetches and displays a list of posts, allowing users to:
 * - Search posts by content or hashtags.
 * - Like or dislike posts.
 * - View individual posts.
 * - Manage posts (edit/delete) if the user is an admin or the post's author.
 *
 * @returns {JSX.Element} The rendered AllPosts component.
 */
const AllPosts = () => {
  const [posts, setPosts] = useState<Post[]>([]);
  const [authors, setAuthors] = useState<Record<string, string>>({});
  const [commentsMap, setCommentsMap] = useState<Record<string, Comment[]>>({});
  const [userId, setUserId] = useState<string | null>(null);
  const [role, setRole] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [userCon] = useAtom(userConnected);
  const [commentsFetched, setCommentsFetched] = useState<boolean>(false);

  const [hoveredPostId, setHoveredPostId] = useState<string | null>(null);
  const [selectedPost, setSelectedPost] = useState<Post | null>(null);

  const fetchAllComments = async () => {
    if (commentsFetched) return;
    try {
      const allComments = await commentService.getAllComments();
      const map: Record<string, Comment[]> = {};
      allComments.forEach((c: Comment) => {
        if (!map[c.postId]) map[c.postId] = [];
        map[c.postId].push(c);
      });
      setCommentsMap(map);
      setCommentsFetched(true);
    } catch (error) {
      console.error('Erreur récupération commentaires', error);
    }
  };

  /**
     * Handles the search functionality by fetching posts based on the search input.
     */
  const handleSearchResults = (newPosts: Post[], newAuthors: Record<string, string>, newLikes: Record<string, number>) => {
    setPosts(newPosts);
    setAuthors(prev => ({ ...prev, ...newAuthors }));
  };

  useEffect(() => {
    const init = async () => {
      setIsLoading(true);
      if (!authService.getToken()) return setIsLoading(false);
      const userResp = userCon;
      setUserId(userResp?.userId ?? "");
      setRole(userResp?.role ?? "");

      let bans : Ban[]= await banService.getAllBans();
      bans =  Array.isArray(bans) ? bans : [];

      const blockedIds = bans
        .filter((b: Ban) => b.userSource.userId === userResp?.userId)
        .map((b: Ban) => b.userBan.userId);

      const resp = await postService.getAllPosts();
      const sorted = Array.isArray(resp)
        ? [...resp].sort((a, b) => new Date(b.publishedDate).getTime() - new Date(a.publishedDate).getTime())
        : [];
      const visiblePosts = sorted.filter(p => !blockedIds.includes(p.author.userId));
      setPosts(visiblePosts);

      const ids = Array.from(new Set(visiblePosts.map(p => p.author.userId)));
      const users = await Promise.all(ids.map(id => userService.getUserInfo(id)));
      const authorMap: Record<string, string> = {};
      users.forEach((u: User) => authorMap[u.userId] = u.pseudo);
      setAuthors(authorMap);

      setIsLoading(false);
    };
    init();
  }, [userCon]);

  useEffect(() => {
    fetchAllComments();
  });

  const handlePostClick = (post: Post) => setSelectedPost(post);
  const handleClosePost = () => setSelectedPost(null);

  if (isLoading) return (
    <Box display="flex" justifyContent="center" alignItems="center" height={200}>
      <CircularProgress />
      <Typography style={{ marginLeft: 10 }}>Chargement...</Typography>
    </Box>
  );

  if (!userId && !isLoading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" height={200}>
        <Typography variant="body1">Connectez-vous pour voir les posts.</Typography>
      </Box>
    );
  }

  if (selectedPost) return (
    <Box maxWidth={600} margin="20px auto">
      <Button variant="contained" onClick={handleClosePost}>Retour</Button>
      <OnePost post={selectedPost} authorName={authors[selectedPost.author.userId]} />
    </Box>
  );

  return (
    <Box maxWidth={600} margin="20px auto">
      <PostSearchService
        onSearchResults={handleSearchResults}
        onLoadingChange={setIsLoading}
        fetchComments={fetchAllComments}
        isLoading={isLoading}
      />
      <Divider sx={{ my: 2 }}/>
      <PostList
        posts={posts}
        authors={authors}
        commentsMap={commentsMap}
        userId={userId}
        role={role}
        hoveredPostId={hoveredPostId}
        setHoveredPostId={setHoveredPostId}
        onPostClick={handlePostClick}
        fetchAllComments={fetchAllComments}
        setPosts={setPosts}
      />
    </Box>
  );
};

export default AllPosts;
