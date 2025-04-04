import { useState, useEffect, useRef, ChangeEvent, KeyboardEvent } from "react";
import axios from "axios";
import { Card, CardHeader, CardContent, Typography, Avatar, IconButton, Box, CircularProgress, Paper, styled, InputBase, Chip, Divider } from "@mui/material";
import { Post } from "../../../interfaces/Post";
import ThumbUpIcon from "@mui/icons-material/ThumbUp";
import ThumbUpOutlinedIcon from "@mui/icons-material/ThumbUpOutlined";
import { SearchResult } from "../../../interfaces/SearchResult";
import SearchIcon from '@mui/icons-material/Search';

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

const AllPosts = () => {
    const [posts, setPosts] = useState<Post[]>([]);
    const [authors, setAuthors] = useState<Record<string, string>>({});
    const [likes, setLikes] = useState<Record<string, number>>({});
    const [likedPosts, setLikedPosts] = useState<Set<string>>(new Set());
    const [userId, setUserId] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState<boolean>(true);
    const [processingLikes, setProcessingLikes] = useState<Set<string>>(new Set());
    
    const [inputValue, setInputValue] = useState<string>('');
    const [hashtags, setHashtags] = useState<string[]>([]);
    const [searchText, setSearchText] = useState<string>('');
    const [result, setResult] = useState<SearchResult>({ hashtags: '', content: '' });
    const inputRef = useRef<HTMLInputElement>(null);
    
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
            await fetchUserLikes(currentUserId);
        } catch (error) {
            console.error("Erreur lors de la recherche des posts", error);
        } finally {
            setIsLoading(false);
        }
    };
    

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

            // 1. Récupérer l'ID de l'utilisateur connecté
            const userResponse = await axios.get("http://localhost:8080/user/me", getAuthHeaders());
            const currentUserId = userResponse.data.id;
            setUserId(currentUserId);

            // 2. Récupérer tous les posts
            const response = await axios.get("http://localhost:8080/post", getAuthHeaders());

            const sortedPosts = response.data.sort(
                (a: Post, b: Post) => new Date(b.publishedDate).getTime() - new Date(a.publishedDate).getTime()
            );
            setPosts(sortedPosts);

            // 3. Récupérer les pseudos des auteurs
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
            await fetchUserLikes(currentUserId);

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
                    axios.get(`http://localhost:8080/like/count/${post.postId}`, getAuthHeaders())
                )
            );

            const updatedLikes: Record<string, number> = {};
            likesCountResponses.forEach((res, index) => {
                updatedLikes[posts[index].postId] = res.data.count || 0;
            });
            setLikes(updatedLikes);
        } catch (error) {
            console.error("Erreur lors de la récupération du nombre de likes", error);
        }
    };

    const fetchUserLikes = async (userId: string) => {
        try {
            const response = await axios.get(`http://localhost:8080/like/user/${userId}`, getAuthHeaders());
            const likedPostIds = response.data.map((like: { postId: string }) => like.postId);
            setLikedPosts(new Set(likedPostIds));
        } catch (error) {
            console.error("Erreur lors de la récupération des likes de l'utilisateur", error);
        }
    };

    const updateLikeCount = async (postId: string) => {
        try {
            const response = await axios.get(`http://localhost:8080/like/count/${postId}`, getAuthHeaders());
            setLikes(prevLikes => ({
                ...prevLikes,
                [postId]: response.data.count || 0
            }));
        } catch (error) {
            console.error(`Erreur lors de la récupération du nombre de likes pour le post ${postId}`, error);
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
    

    const handleLike = async (postId: string) => {
        if (!userId) {
            console.error("Utilisateur non connecté");
            return;
        }

        const token = getAuthToken();
        if (!token) return;

        // Éviter les clics multiples sur le même bouton pendant le traitement
        if (processingLikes.has(postId)) return;

        setProcessingLikes(prev => new Set(prev).add(postId));

        try {
            if (likedPosts.has(postId)) {
                // Unlike: supprimer le like
                await axios.delete(
                    `http://localhost:8080/like/post/${postId}/user/${userId}`,
                    getAuthHeaders()
                );

                // Mettre à jour l'état local
                setLikedPosts(prevLikedPosts => {
                    const newLikedPosts = new Set(prevLikedPosts);
                    newLikedPosts.delete(postId);
                    return newLikedPosts;
                });
            } else {
                // Like: ajouter un like
                await axios.post(
                    "http://localhost:8080/like",
                    {
                        postId: postId,
                        userId: userId,
                    },
                    getAuthHeaders()
                );

                // Mettre à jour l'état local
                setLikedPosts(prevLikedPosts => {
                    const newLikedPosts = new Set(prevLikedPosts);
                    newLikedPosts.add(postId);
                    return newLikedPosts;
                });
            }

            // Rafraîchir le compteur de likes après like/unlike
            await updateLikeCount(postId);
        } catch (error: any) {
            // Gestion des erreurs
            if (error.response) {
                // Si erreur 409, cela signifie que le post est déjà liké (conflit)
                if (error.response.status === 409) {
                    console.warn("Ce post est déjà liké par l'utilisateur");

                    // Mettre à jour l'état pour refléter que le post est déjà liké
                    setLikedPosts(prev => new Set(prev).add(postId));
                }
                // Si erreur 404 sur le delete, cela signifie que le like n'existait pas
                else if (error.response.status === 404 && likedPosts.has(postId)) {
                    console.warn("Ce post n'était pas liké par l'utilisateur");

                    // Mettre à jour l'état pour refléter que le post n'est pas liké
                    setLikedPosts(prev => {
                        const newLikedPosts = new Set(prev);
                        newLikedPosts.delete(postId);
                        return newLikedPosts;
                    });
                }

                // Rafraîchir le compteur de likes quoi qu'il arrive
                await updateLikeCount(postId);
            } else {
                console.error("Erreur lors du like/unlike", error);
            }
        } finally {
            setProcessingLikes(prev => {
                const newSet = new Set(prev);
                newSet.delete(postId);
                return newSet;
            });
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
            <Divider/>
            {posts.length === 0 ? (
                <Typography variant="body1" align="center">
                    Aucun post à afficher
                </Typography>
            ) : (
                posts.map((post) => (
                    <Card key={post.postId} sx={{ mb: 2, backgroundColor: "#333333"}}>
                        <CardHeader
                            avatar={<Avatar src={post.author.avatar} alt={authors[post.author.userId] || 'Auteur'} />}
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
                                <IconButton
                                    onClick={() => handleLike(post.postId)}
                                    color={likedPosts.has(post.postId) ? "primary" : "default"}
                                    disabled={processingLikes.has(post.postId)}
                                >
                                    {processingLikes.has(post.postId) ? (
                                        <CircularProgress size={24} />
                                    ) : likedPosts.has(post.postId) ? (
                                        <ThumbUpIcon />
                                    ) : (
                                        <ThumbUpOutlinedIcon />
                                    )}
                                </IconButton>
                                <Typography variant="body2" color="textSecondary">
                                    {likes[post.postId] || 0}
                                </Typography>
                            </Box>
                        </CardContent>
                    </Card>
                ))
            )}
        </div>
    );
};

export default AllPosts;