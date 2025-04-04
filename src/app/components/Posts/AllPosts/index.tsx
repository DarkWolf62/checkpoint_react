import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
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
} from "@mui/material";
import { Post } from "../../../interfaces/Post";
import ThumbUpIcon from "@mui/icons-material/ThumbUp";
import ThumbDownIcon from "@mui/icons-material/ThumbDown";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import { useNotifications } from "@toolpad/core/useNotifications";
import Menu from "@mui/material/Menu";

const AllPosts = () => {
    const [posts, setPosts] = useState<Post[]>([]);
    const [authors, setAuthors] = useState<Record<string, string>>({});
    const [likes, setLikes] = useState<Record<string, number>>({});
    const [userId, setUserId] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState<boolean>(true);
    const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
    const [selectedPost, setSelectedPost] = useState<string | null>(null);
    const notifications = useNotifications();
    const navigate = useNavigate();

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
        return token ? {
            headers: {
                Authorization: `Bearer ${token}`,
            }
        } : {};
    };

    const fetchData = async () => {
        setIsLoading(true);
        try {
            const token = getAuthToken();
            if (!token) {
                setIsLoading(false);
                return;
            }

            const userResponse = await axios.get("http://localhost:8080/user/me", getAuthHeaders());
            const currentUserId = userResponse.data.id;
            setUserId(currentUserId);

            const response = await axios.get("http://localhost:8080/post", getAuthHeaders());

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

        } catch (error) {
            console.error("Erreur lors de la récupération des données", error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleMenuOpen = (event: React.MouseEvent<HTMLElement>, postId: string) => {
        setAnchorEl(event.currentTarget);
        setSelectedPost(postId);
    };

    const handleMenuClose = () => {
        setAnchorEl(null);
        setSelectedPost(null);
    };

    const handleEditPost = () => {
        if (selectedPost) {
            navigate(`/update-post/${selectedPost}`);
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
                    </Card>
                ))
            )}
            <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={handleMenuClose}>
                <MenuItem onClick={handleEditPost}>Modifier le post</MenuItem>
            </Menu>
        </div>
    );
};

export default AllPosts;
