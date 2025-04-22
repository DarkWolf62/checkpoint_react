import { useState, useEffect } from "react";
import axios from "axios";
import {
    Card,
    CardHeader,
    CardContent,
    Typography,
    Avatar,
    IconButton,
    Box,
    CircularProgress,
    MenuItem,
    Button,
} from "@mui/material";
import { Post } from "../../../interfaces/Post";
import ThumbUpIcon from "@mui/icons-material/ThumbUp";
import ThumbDownIcon from "@mui/icons-material/ThumbDown";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import { useNotifications } from "@toolpad/core/useNotifications";
import Menu from "@mui/material/Menu";
import AddComment from "../AddComment";
import PostComments from "../PostComments";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogContentText from "@mui/material/DialogContentText";
import DialogTitle from "@mui/material/DialogTitle";

const AllPosts = () => {
    const [posts, setPosts] = useState<Post[]>([]);
    const [authors, setAuthors] = useState<Record<string, string>>({});
    const [likes, setLikes] = useState<Record<string, number>>({});
    const [userId, setUserId] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState<boolean>(true);
    const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
    const [selectedPost, setSelectedPost] = useState<string | null>(null);
    const [editedContent, setEditedContent] = useState<string>("");
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [postToDelete, setPostToDelete] = useState<string | null>(null);
    const notifications = useNotifications();

    useEffect(() => {
        fetchData();
    }, []);

    const getAuthToken = () => {
        const token = localStorage.getItem("authToken");
        if (!token) {
            console.error("Pas de token d'authentification trouvé");
            return null;
        }
        return token;
    };

    const getAuthHeaders = () => {
        const token = getAuthToken();
        return token
            ? {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            }
            : {};
    };

    const fetchData = async () => {
        setIsLoading(true);
        try {
            const token = getAuthToken();
            if (!token) {
                setIsLoading(false);
                return;
            }

            const userResponse = await axios.get(
                "http://localhost:8080/user/me",
                getAuthHeaders()
            );
            const currentUserId = userResponse.data.id;
            setUserId(currentUserId);

            const response = await axios.get(
                "http://localhost:8080/post",
                getAuthHeaders()
            );

            console.log(response.data); // Inspect the API response

            if (Array.isArray(response.data)) {
                const sortedPosts = response.data.sort(
                    (a: Post, b: Post) =>
                        new Date(b.publishedDate).getTime() -
                        new Date(a.publishedDate).getTime()
                );
                setPosts(sortedPosts);

                const userIds = sortedPosts.reduce((acc: string[], post: Post) => {
                    if (!acc.includes(post.author.userId)) {
                        acc.push(post.author.userId);
                    }
                    return acc;
                }, []);
                const usersResponse = await Promise.all(
                    userIds.map((userId: string) =>
                        axios.get(`http://localhost:8080/user/${userId}`, getAuthHeaders())
                    )
                );

                const authorPseudos: Record<string, string> = {};
                usersResponse.forEach((res) => {
                    const user = res.data;
                    authorPseudos[user.userId] = user.pseudo;
                });
                setAuthors(authorPseudos);

                await fetchLikesCount(sortedPosts);
            } else {
                setPosts([]);
            }
        } catch (error) {
            console.error("Erreur lors de la récupération des données", error);
        } finally {
            setIsLoading(false);
        }
    };

    const fetchLikesCount = async (posts: Post[]) => {
        try {
            const likesCountResponses = await Promise.all(
                posts.map((post: Post) =>
                    axios.get(
                        `http://localhost:8080/like/count/${post.postId}`,
                        getAuthHeaders()
                    )
                )
            );

            const updatedLikes: Record<string, number> = {};
            likesCountResponses.forEach((res, index) => {
                updatedLikes[posts[index].postId] = res.data || 0;
            });
            setLikes(updatedLikes);
        } catch (error) {
            console.error("Erreur lors de la récupération du nombre de likes", error);
        }
    };

    const updateLikeCount = async (postId: string) => {
        try {
            const response = await axios.get(
                `http://localhost:8080/like/count/${postId}`,
                getAuthHeaders()
            );
            setLikes((prevLikes) => ({
                ...prevLikes,
                [postId]: response.data || 0,
            }));
        } catch (error) {
            console.error(
                `Erreur lors de la récupération du nombre de likes pour le post ${postId}`,
                error
            );
        }
    };

    const handleLike = async (postId: string) => {
        if (!userId) {
            console.error("Utilisateur non connecté");
            return;
        }

        const token = getAuthToken();
        if (!token) return;

        try {
            await axios.post(
                "http://localhost:8080/like",
                {
                    postId: postId,
                    userId: userId,
                },
                getAuthHeaders()
            );

            notifications.show("Post liké avec succès!", {
                severity: "success",
                autoHideDuration: 3000,
            });

            await updateLikeCount(postId);
        } catch (error: any) {
            if (error.response && error.response.status === 409) {
                notifications.show("Ce post est déjà liké", {
                    severity: "warning",
                    autoHideDuration: 3000,
                });
            } else {
                console.error("Erreur lors du like", error);
            }
        }
    };

    const handleDislike = async (postId: string) => {
        if (!userId) {
            console.error("Utilisateur non connecté");
            return;
        }

        const token = getAuthToken();
        if (!token) return;

        try {
            await axios.delete(
                `http://localhost:8080/like/post/${postId}/user/${userId}`,
                getAuthHeaders()
            );

            notifications.show("Post disliké avec succès!", {
                severity: "success",
                autoHideDuration: 3000,
            });

            await updateLikeCount(postId);
        } catch (error) {
            notifications.show("Ce post n'a pas été liké ou a déjà été disliké", {
                severity: "warning",
                autoHideDuration: 3000,
            });
            return;
        }
    };

    const handleOpenDialog = (postId: string | null) => {
        setPostToDelete(postId);
        setIsDialogOpen(true);
    };

    const handleCloseDialog = () => {
        setIsDialogOpen(false);
        setPostToDelete(null);
    };

    const handleDeletePost = async () => {
        if (!postToDelete) return;

        try {
            await axios.delete(`http://localhost:8080/post/${postToDelete}`, getAuthHeaders());

            notifications.show("Post supprimé avec succès!", {
                severity: "success",
                autoHideDuration: 3000,
            });

            // Re-fetch posts to update UI
            await fetchData();

            // Check if posts array is empty
            if (posts.length === 0) {
                setPosts([]);
            }

            handleMenuClose();
        } catch (error) {
            console.error("Erreur lors de la suppression du post", error);
        }
    };

    const handleMenuOpen = (event: React.MouseEvent<HTMLElement>, postId: string) => {
        setAnchorEl(event.currentTarget);
        setSelectedPost(postId);
        const postToEdit = posts.find((post) => post.postId === postId);
        if (postToEdit) {
            setEditedContent(postToEdit.content);
        }
    };

    const handleMenuClose = () => {
        setAnchorEl(null);
        setSelectedPost(null);
    };

    const handleEditPost = async () => {
        if (!editedContent) return;

        try {
            await axios.put(
                `http://localhost:8080/post/${selectedPost}`,
                { content: editedContent },
                getAuthHeaders()
            );

            notifications.show("Post modifié avec succès!", {
                severity: "success",
                autoHideDuration: 3000,
            });
            setEditedContent(""); // Reset edited content
            fetchData(); // Re-fetch posts to update UI
            handleMenuClose();
        } catch (error) {
            console.error("Erreur lors de la modification du post", error);
        }
    };

    const refreshComments = (postId: string) => {
        // Refresh the post's comments by re-fetching the posts
        fetchData();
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



    return (
        <div style={{ maxWidth: "600px", margin: "20px auto" }}>
            {posts.length === 0 ? (
                <Typography variant="body1" align="center">
                    Aucun post à afficher
                </Typography>
            ) : (
                posts.map((post) => (
                    <Card key={post.postId} sx={{ mb: 2, backgroundColor: "#333333" }}>
                        <CardHeader
                            avatar={<Avatar src={post.author.avatar} alt={authors[post.author.userId] || 'Auteur'} />}
                            action={
                                userId === post.author.userId && (
                                    <IconButton onClick={(event) => handleMenuOpen(event, post.postId)}>
                                        <MoreVertIcon />
                                    </IconButton>
                                )
                            }
                            title={authors[post.author.userId] || 'Auteur'}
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
                                    style={{ width: "100%", marginTop: "10px", borderRadius: "10px" }}
                                />
                            )}
                        </CardContent>
                        <CardContent>
                            <Box display="flex" alignItems="center">
                                <IconButton onClick={() => handleLike(post.postId)} color="primary">
                                    <ThumbUpIcon style={{ color: '#5579e6' }} />
                                </IconButton>
                                <IconButton onClick={() => handleDislike(post.postId)} color="secondary">
                                    <ThumbDownIcon style={{ color: '#f54747' }} />
                                </IconButton>
                                <Typography variant="body2" color="textSecondary">
                                    {likes[post.postId] || 0}
                                </Typography>
                            </Box>
                        </CardContent>
                        <CardContent>
                            {userId && (
                                <AddComment postId={post.postId} writerId={userId} onCommentAdded={() => refreshComments(post.postId)} />
                            )}
                            {userId && (
                                <PostComments postId={post.postId} writerId={userId} onCommentAdded={() => refreshComments(post.postId)} />
                            )}
                        </CardContent>
                    </Card>
                ))
            )}
            <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={handleMenuClose}>
                <MenuItem onClick={handleEditPost}>Modifier le post</MenuItem>
                <MenuItem onClick={() => handleOpenDialog(selectedPost)}>Supprimer le post</MenuItem>
            </Menu>

            <Dialog
                open={isDialogOpen}
                onClose={handleCloseDialog}
                aria-labelledby="alert-dialog-title"
                aria-describedby="alert-dialog-description"
            >
                <DialogTitle id="alert-dialog-title">{"Confirmer la suppression"}</DialogTitle>
                <DialogContent>
                    <DialogContentText id="alert-dialog-description">
                        Êtes-vous sûr de vouloir supprimer ce post ?
                    </DialogContentText>
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleCloseDialog} color="primary">
                        Annuler
                    </Button>
                    <Button
                        onClick={async () => {
                            await handleDeletePost();
                            handleCloseDialog();
                        }}
                        color="primary"
                        autoFocus
                    >
                        Supprimer
                    </Button>
                </DialogActions>
            </Dialog>

        </div>
    );
};

export default AllPosts;
