import { useState, useEffect, useRef, ChangeEvent, KeyboardEvent } from "react";
import axios from "axios";
import { Card, CardHeader, CardContent, Typography, Avatar, IconButton, Box, CircularProgress, Paper, styled, InputBase, Chip, Divider, Button, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle, Menu, MenuItem } from "@mui/material";
import { Post } from "../../../interfaces/Post";
import ThumbUpIcon from "@mui/icons-material/ThumbUp";
import ThumbDownIcon from '@mui/icons-material/ThumbDown';
import { SearchResult } from "../../../interfaces/SearchResult";
import SearchIcon from '@mui/icons-material/Search';
import { useNotifications } from "@toolpad/core/useNotifications";
import AddComment from "../AddComment";
import PostComments from "../PostComments";
import MoreVertIcon from '@mui/icons-material/MoreVert';
import CloseIcon from '@mui/icons-material/Close';
import OnePost from "../OnePost";
import {useNavigate} from "react-router-dom";

const StyledPaper = styled(Paper)(({ theme }) => ({
    padding: theme.spacing(1),
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: theme.spacing(1),
    border: `1px solid ${theme.palette.divider}`,
    '&:focus-within': {
        borderColor: theme.palette.primary.main,
    }
}));

const StyledCard = styled(Card)(({ theme }) => ({
    marginBottom: theme.spacing(2),
    backgroundColor: "#333333",
    transition: "background-color 0.3s ease",
    cursor: "pointer",
    "&:hover": {
        backgroundColor: "#444444", // Couleur légèrement plus claire au survol
    }
}));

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
    const [likes, setLikes] = useState<Record<string, number>>({});
    const [userId, setUserId] = useState<string | null>(null);
    const [role, setRole] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState<boolean>(true);
    const [processingLikes, setProcessingLikes] = useState<Set<string>>(new Set());
    const navigate = useNavigate();
    const [inputValue, setInputValue] = useState<string>('');
    const [hashtags, setHashtags] = useState<string[]>([]);
    const [searchText, setSearchText] = useState<string>('');
    const [result, setResult] = useState<SearchResult>({ hashtags: '', content: '' });
    const inputRef = useRef<HTMLInputElement>(null);
    const [idUsersBlocked, setIdUsersBlocked] = useState<string[]>([]);

    // Nouveaux états pour gérer le survol et l'affichage d'un post individuel
    const [hoveredPostId, setHoveredPostId] = useState<string | null>(null);
    const [selectedPost, setSelectedPost] = useState<Post | null>(null);

    /**
     * Processes the search input to extract hashtags and plain text.
     *
     * @param {string} value - The search input value.
     */
    const processInput = (value: string): void => {
        const hashtagRegex = /#(\w+)/g;
        const matches = Array.from(value.matchAll(hashtagRegex));
        const extractedHashtags: string[] = matches.map(match => match[0]);
        let searchOnlyText: string = value;
        matches.forEach(match => {
            searchOnlyText = searchOnlyText.replace(match[0], ' ');
        });
        searchOnlyText = searchOnlyText.trim();
        setHashtags(extractedHashtags);
        setSearchText(searchOnlyText);
        setResult({
            hashtags: extractedHashtags.join(" "),
            content: searchOnlyText
        });
    };

    /**
     * Fetches the list of blocked users for the current user.
     *
     * @param {string} currentUserId - The ID of the current user.
     * @returns {Promise<string[]>} A promise resolving to the list of blocked user IDs.
     */
    const fetchBlockedUsers = async (currentUserId: string): Promise<string[]> => {
        try {
            const token = getAuthToken();
            if (!token || !currentUserId) return [];

            const response = await axios.get("http://localhost:8080/ban", getAuthHeaders());
            const bans = response.data;

            if (!Array.isArray(bans) || bans.length === 0) {
                return [];
            }

            const blockedIds = bans
                .filter((ban: { userSource: { userId: string } }) => ban.userSource.userId === currentUserId)
                .map((ban: { userBan: { userId: string } }) => ban.userBan.userId);

            setIdUsersBlocked(blockedIds);
            console.log("Utilisateurs bloqués :", blockedIds);

            return blockedIds;
        } catch (error) {
            console.error("Erreur lors de la récupération des utilisateurs bloqués", error);
            return [];
        }
    };

    const handleInputChange = (e: ChangeEvent<HTMLInputElement>): void => {
        const newValue = e.target.value;
        setInputValue(newValue);
        processInput(newValue);
    };

    const removeHashtag = (tag: string): void => {
        const newValue = inputValue.replace(tag, '').replace(/\s+/g, ' ').trim();
        setInputValue(newValue);
        processInput(newValue);
        inputRef.current?.focus();
    };

    /**
     * Handles the search functionality by fetching posts based on the search input.
     */
    const handleSearch = async () => {
        setIsLoading(true);
        try {
            const token = localStorage.getItem("authToken");

            // Prepare a single hashtag string by extracting hashtag text and joining with spaces
            // Remove the # character from each hashtag
            const hashtagString = hashtags.length > 0
                ? hashtags.map(tag => tag.replace('#', '')).join(' ')
                : "";

            // Create search payload with content and hashtag as string
            const response = await axios.get("http://localhost:8080/post/search", {
                headers: {
                    Authorization: `Bearer ${token}`
                },
                params: {
                    content: searchText,
                    hashtag: hashtagString
                }
            });


            // 1. Récupérer l'ID de l'utilisateur connecté
            const userResponse = await axios.get("http://localhost:8080/user/me", getAuthHeaders());
            const currentUserId = userResponse.data.id;
            setRole(userResponse.data.role)
            setUserId(currentUserId);


            const sortedPosts = response.data.sort(
                (a: Post, b: Post) => new Date(b.publishedDate).getTime() - new Date(a.publishedDate).getTime()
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

            // 4. Récupérer le nombre de likes pour chaque post
            await fetchLikesCount(sortedPosts);

            // 5. Récupérer les posts likés par l'utilisateur
            //await fetchUserLikes(currentUserId);
        } catch (error) {
            console.error("Erreur lors de la recherche des posts", error);
        } finally {
            setIsLoading(false);
        }
    };

    const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
    const [selectedPostMenu, setSelectedPostMenu] = useState<string | null>(null);
    const [selectedPostAuthor, setSelectedPostAuthor] = useState<string | null>(null);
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

    /**
     * Fetches the list of posts and their associated data (authors, likes, etc.).
     */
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
            console.log("userResponse.data.id" + userResponse.data.id)
            console.log("currentUserId" + currentUserId)
            setUserId(currentUserId);
            console.log("userId" + userId);
            setRole(userResponse.data.role);
            const blockedIds = await fetchBlockedUsers(currentUserId);
            console.log("blockedIds" + blockedIds);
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
                const filteredPosts = sortedPosts.filter((post: Post) => !blockedIds.includes(post.author.userId));
                setPosts(filteredPosts);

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

    /**
     * Fetches the like count for each post.
     *
     * @param {Post[]} posts - The list of posts.
     */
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

    useEffect(() => {
        processInput(inputValue);
    }, [inputValue]);

    const focusInput = () => {
        inputRef.current?.focus();
    };

    const handleKeyPress = (e: KeyboardEvent<HTMLInputElement>): void => {
        if (e.key === 'Enter') {
            handleSearch();
        }
    };


    const handleLike = async (postId: string, e: React.MouseEvent) => {
        e.stopPropagation(); // Empêcher la propagation du clic pour ne pas ouvrir le post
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

    const handleDislike = async (postId: string, e: React.MouseEvent) => {
        e.stopPropagation(); // Empêcher la propagation du clic pour ne pas ouvrir le post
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
            notifications.show('Erreur lors de la suppression du post', {
                severity: "error",
                autoHideDuration: 3000,
              });
            console.error("Erreur lors de la suppression du post", error);
        }
    };

    const handleMenuOpen = (event: React.MouseEvent<HTMLElement>, post: Post) => {
        event.stopPropagation(); // Empêcher la propagation du clic pour ne pas ouvrir le post
        setAnchorEl(event.currentTarget);
        setSelectedPostMenu(post.postId);
        setSelectedPostAuthor(post.author.userId);
        const postToEdit = posts.find((post) => post.postId === post.postId);
        if (postToEdit) {
            setEditedContent(postToEdit.content);
        }
    };

    const handleMenuClose = () => {
        setAnchorEl(null);
        setSelectedPostMenu(null);
        setSelectedPostAuthor(null);
    };

    const handleEditPost = async () => {
        if (selectedPostMenu) {
            navigate(`/update-post/${selectedPostMenu}`);
        }
    };

    const refreshComments = (postId: string) => {
        // Refresh the post's comments by re-fetching the posts
        fetchData();
    };

    // Nouvelle fonction pour gérer le clic sur un post
    const handlePostClick = (post: Post) => {
        setSelectedPost(post);
    };

    // Nouvelle fonction pour fermer le post sélectionné
    const handleClosePost = () => {
        setSelectedPost(null);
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

    if (selectedPost) {
        return (
            <div style={{ maxWidth: "600px", margin: "20px auto" }}>
                <Button
                    variant="contained"
                    color="primary"
                    onClick={handleClosePost}
                    style={{ marginBottom: "20px" }}
                >
                    Retour aux posts
                </Button>
                <OnePost
                    post={selectedPost}
                    authorName={authors[selectedPost.author.userId]}
                    likes={likes[selectedPost.postId] || 0}
                />
            </div>
        );
    }

    return (
        <div style={{ maxWidth: "600px", margin: "20px auto" }}>
            <StyledPaper elevation={1} onClick={focusInput}>
                {hashtags.map((tag, index) => (
                    <Chip
                        key={index}
                        label={tag}
                        color="primary"
                        size="small"
                        onDelete={() => removeHashtag(tag)}
                    />
                ))}

                <Box sx={{ display: 'flex', flexGrow: 1, alignItems: 'center' }}>
                    <InputBase
                        inputRef={inputRef}
                        value={inputValue}
                        onChange={handleInputChange}
                        onKeyPress={handleKeyPress}
                        placeholder="Entrez votre recherche (utilisez # pour les hashtags)"
                        fullWidth
                        sx={{ flex: 1 }}
                    />
                    <IconButton
                        size="small"
                        edge="end"
                        aria-label="rechercher"
                        onClick={handleSearch}
                        disabled={isLoading}
                    >
                        {isLoading ? <CircularProgress size={24} /> : <SearchIcon />}
                    </IconButton>
                </Box>
            </StyledPaper>
            <Divider />
            {posts.length === 0 ? (
                <Typography variant="body1" align="center">
                    Aucun post à afficher
                </Typography>
            ) : (
                posts.map((post) => (
                    <StyledCard
                        key={post.postId}
                        onClick={() => handlePostClick(post)}
                        sx={{
                            mb: 2,
                            backgroundColor: hoveredPostId === post.postId ? "#444444" : "#333333",
                        }}
                        onMouseEnter={() => setHoveredPostId(post.postId)}
                        onMouseLeave={() => setHoveredPostId(null)}
                    >
                        <CardHeader
                            avatar={<Avatar src={post.author.avatar} alt={authors[post.author.userId] || 'Auteur'} />}
                            action={
                                (role === "ADMIN" || userId === post.author.userId)&& (
                                    <IconButton onClick={(event) => handleMenuOpen(event, post)}>
                                        <MoreVertIcon />
                                    </IconButton>
                                )
                            }
                            title={authors[post.author.userId] || 'Auteur'}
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
                            <Box display="flex" alignItems="center">
                                <IconButton onClick={(e) => handleLike(post.postId, e)} color="primary">
                                    <ThumbUpIcon style={{ color: '#5579e6' }} />
                                </IconButton>
                                <IconButton onClick={(e) => handleDislike(post.postId, e)} color="secondary">
                                    <ThumbDownIcon style={{ color: '#f54747' }} />
                                </IconButton>
                                <Typography variant="body2" color="textSecondary">
                                    {likes[post.postId] || 0}
                                </Typography>
                            </Box>
                        </CardContent>
                        <CardContent>
                            {userId && (
                                <PostComments
                                    postId={post.postId}
                                    writerId={userId}
                                    onCommentAdded={() => refreshComments(post.postId)}
                                    showAllComments={false} // Limiter les commentaires sur la page d'accueil
                                    commentLimit={2} // Afficher seulement 2 commentaires
                                />
                            )}
                        </CardContent>
                    </StyledCard>
                ))
            )}
            <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={handleMenuClose}>
                {selectedPostAuthor === userId && (
                    <MenuItem onClick={handleEditPost}>Modifier le post</MenuItem>
                )}
                {(role === "ADMIN" || selectedPostAuthor === userId) && (
                    <MenuItem onClick={() => handleOpenDialog(selectedPostMenu)}>Supprimer le post</MenuItem>
                )}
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
                    <Button onClick={handleCloseDialog} color="primary" sx={{ color: "white" }}>
                        Annuler
                    </Button>
                    <Button
                        onClick={async () => {
                            await handleDeletePost();
                            handleCloseDialog();
                        }}
                        color="primary"
                        autoFocus
                        sx={{ color: "red" }}
                    >
                        Supprimer
                    </Button>
                </DialogActions>
            </Dialog>
        </div>
    );
};

export default AllPosts;