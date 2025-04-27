import React, { useState } from 'react';
import { Typography, Menu, MenuItem, Button, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle } from "@mui/material";
import { Post } from '../../../interfaces/Post';
import { PostCard } from '../PostCard/PostCard';
import { useNavigate } from 'react-router-dom';
import { useNotifications } from "@toolpad/core/useNotifications";
import postService from '../../../services/PostService';
import PostComments from '../PostComments';
import { PostListProps } from './PostListProps';

// PostList component definition
const PostList: React.FC<PostListProps> = ({
  posts,
  authors,
  commentsMap,
  userId,
  role,
  hoveredPostId,
  setHoveredPostId,
  onPostClick,
  fetchAllComments,
  setPosts
}) => {
  // State to manage the dialog open/close state
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  // State to store the ID of the post to be deleted
  const [postToDelete, setPostToDelete] = useState<string | null>(null);
  // State to manage the anchor element for the menu
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  // State to store the ID of the post for which the menu is open
  const [menuPostId, setMenuPostId] = useState<string | null>(null);
  // Hook to navigate programmatically
  const navigate = useNavigate();
  // Hook to show notifications
  const notifications = useNotifications();

  // Function to handle opening the menu
  const handleMenuOpen = (e: React.MouseEvent<HTMLElement>, post: Post) => {
    e.stopPropagation();
    setAnchorEl(e.currentTarget);
    setMenuPostId(post.postId);
  };

  // Function to handle closing the menu
  const handleMenuClose = () => {
    setAnchorEl(null);
    setMenuPostId(null);
  };

  // Function to handle editing a post
  const handleEdit = () => {
    if (menuPostId) navigate(`/update-post/${menuPostId}`);
    handleMenuClose();
  };

  // Function to open the confirmation dialog for deleting a post
  const handleOpenDialog = (postId: string) => {
    setPostToDelete(postId);
    setIsDialogOpen(true);
    handleMenuClose();
  };

  // Function to close the confirmation dialog
  const handleCloseDialog = () => {
    setIsDialogOpen(false);
    setPostToDelete(null);
  };

  // Function to handle deleting a post
  const handleDelete = async () => {
    if (!postToDelete) return;
    try {
      await postService.deletePost(postToDelete);
      notifications.show('Post supprimé!', { severity: 'success' });
      const resp = await postService.getAllPosts();
      const sorted = [...resp].sort((a, b) => new Date(b.publishedDate).getTime() - new Date(a.publishedDate).getTime());
      setPosts(sorted);
    } catch (error) {
      notifications.show('Erreur lors de la suppression du post', { severity: 'error' });
      console.error('Error deleting post:', error);
    } finally {
      handleCloseDialog();
    }
  };

  return (
    <>
      {posts.length === 0 ? (
        <Typography align="center">Aucun post</Typography>
      ) : (
        posts.map(post => (
          <div
            key={post.postId}
            onClick={() => onPostClick(post)}
            onMouseEnter={() => setHoveredPostId(post.postId)}
            onMouseLeave={() => setHoveredPostId(null)}
            style={{ 
              marginBottom: '20px',
              cursor: 'pointer',
              transition: 'transform 0.2s ease-in-out' 
            }}
          >
            <PostCard
              avatarUrl={post.author.avatar}
              authorName={authors[post.author.userId] || 'Auteur'}
              publishedDate={post.publishedDate}
              content={post.content}
              hashtag={post.hashtag}
              image={post.image}
              handleMenuOpen={(role === 'ADMIN' || userId === post.author.userId) ? (e) => handleMenuOpen(e, post) : undefined}
              menu={
                (role === 'ADMIN' || userId === post.author.userId) && menuPostId === post.postId && (
                  <Menu
                    anchorEl={anchorEl}
                    open={Boolean(anchorEl)}
                    onClose={handleMenuClose}
                    onClick={(e) => e.stopPropagation()} // Prevent click propagation
                  >
                     {( userId === post.author.userId) && (
                      <MenuItem onClick={handleEdit}>Modifier</MenuItem>
                    )}
                    <MenuItem onClick={() => handleOpenDialog(post.postId)}>Supprimer</MenuItem>
                  </Menu>
                )
              }
              // Pass hoveredPostId to PostCard for hover effect
              isHovered={hoveredPostId === post.postId}
              postId={post.postId}
            >
              <PostComments
                postId={post.postId}
                showAllComments={false}
                commentLimit={2}
                initialComments={commentsMap[post.postId] || []}
                onCommentAdded={fetchAllComments}
                writerId={userId ?? ""}
              />
           </PostCard>
          </div>
        ))
      )}
      
      {/* Dialog is outside the mapping function to ensure it's properly displayed */}
      <Dialog 
        open={isDialogOpen} 
        onClose={handleCloseDialog}
        onClick={(e) => e.stopPropagation()} // Prevent click propagation
      >
        <DialogTitle>Confirmer suppression</DialogTitle>
        <DialogContent>
          <DialogContentText>Voulez-vous supprimer ce post ?</DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>Annuler</Button>
          <Button onClick={handleDelete} color="error">Supprimer</Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default PostList;