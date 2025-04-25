import React, { useState, useEffect, ChangeEvent } from "react";
import axios from "axios";
import {
    createTheme,
    ThemeProvider,
    CssBaseline,
    Box,
    Typography,
    TextField,
    Button,
    Chip
} from "@mui/material";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { Post } from "../../../interfaces/Post";
import { useNotifications } from "@toolpad/core/useNotifications";
import { useAtom } from "jotai";
import { imagesAtom, base64StringsAtom, handleFileChangeAtom, clearStoreAtom } from "../../Tools/base64ConvertImg";

/**
 * Component for updating an existing post.
 *
 * This component allows users to edit the content, hashtags, and image of an existing post.
 * It fetches the post data on mount, provides a form for editing, and submits the updated post to the backend.
 *
 * @returns {JSX.Element} The rendered UpdatePost component.
 */
export const UpdatePost: React.FC = () => {
    const [images] = useAtom(imagesAtom);
    const [base64Strings] = useAtom(base64StringsAtom);
    const [, handleFileChange] = useAtom(handleFileChangeAtom);
    const { id } = useParams();
    const [post, setPost] = useState<Post | null>(null);
    const [descriptionError, setDescriptionError] = useState(false);
    const [descriptionHelperText, setDescriptionHelperText] = useState("");
    const [description, setDescription] = useState("");
    const [hashtags, setHashtags] = useState<string[]>([]);
    const [hashtagInput, setHashtagInput] = useState("");
    const [generatedImage, setGeneratedImage] = useState<string | null>(null);
    const navigate = useNavigate();
    const notifications = useNotifications();

    const [, clearStore] = useAtom(clearStoreAtom);

    const location = useLocation();

    useEffect(() => {
        return () => {
        clearStore();
        };
    }, [location, clearStore]);

    // Fetch existing post
    useEffect(() => {
        const fetchPostData = async () => {
            try {
                const token = localStorage.getItem("authToken");
                const response = await axios.get<Post>(`http://localhost:8080/post/${id}`, {
                    headers: { Authorization: `Bearer ${token}` },
                });
                setPost(response.data);
                setDescription(response.data.content);
                setHashtags(response.data.hashtag.split(" ").map(tag => tag.replace("#", "")));
                setGeneratedImage(response.data.image || null);
            } catch (error) {
                console.error("Erreur lors de la récupération du post", error);
            }
        };
        fetchPostData();
    }, [id]);

    const darkTheme = createTheme({
        palette: {
            mode: "dark",
            background: { default: "#000000", paper: "#333333" },
            text: { primary: "#ffffff" },
        },
    });

    useEffect(()=>{
        setGeneratedImage(base64Strings[0]);
    }, [base64Strings])


    /**
     * Handles the generation of a random image.
     *
     * This function selects a random image from a predefined list and sets it as the generated image.
     * It also displays a success or error notification.
     */
    const handleGenerateImage = () => {
        try {
            const images = [
                "/images/imageGenere/animal_crossing.png",
                "/images/imageGenere/image2.png",
                "/images/imageGenere/image3.png",
            ];
            const randomImage = images[Math.floor(Math.random() * images.length)];
            setGeneratedImage(randomImage);

            notifications.show("Image générée avec succès !", {
                severity: "success",
                autoHideDuration: 3000,
            });
        } catch (error) {
            console.error("Erreur lors de la génération de l'image", error);
            notifications.show("Erreur lors de la génération de l'image.", {
                severity: "error",
                autoHideDuration: 3000,
            });
        }
    };

    /**
     * Handles changes to the hashtag input field.
     *
     * @param {React.ChangeEvent<HTMLInputElement>} event - The input change event.
     */
    const handleHashtagInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        setHashtagInput(event.target.value);
    };

    /**
     * Adds a new hashtag to the list.
     *
     * This function trims the input, checks for duplicates, and updates the hashtag list.
     */
    const handleAddHashtag = () => {
        const trimmed = hashtagInput.trim();
        if (trimmed && !hashtags.includes(trimmed)) {
            setHashtags([...hashtags, trimmed]);
            setHashtagInput("");
        }
    };

    /**
     * Deletes a hashtag from the list.
     *
     * @param {string} hashtagToDelete - The hashtag to delete.
     */
    const handleDeleteHashtag = (hashtagToDelete: string) => {
        setHashtags(hashtags.filter((hashtag) => hashtag !== hashtagToDelete));
    };

    /**
     * Handles the form submission to update the post.
     *
     * This function validates the input, prepares the updated post data, and sends it to the backend.
     *
     * @param {React.FormEvent} event - The form submission event.
     */
    const handleSubmit = async (event: React.FormEvent) => {
        event.preventDefault();
        if (!post) return;

        if (description.trim() === "") {
            setDescriptionError(true);
            setDescriptionHelperText("La description ne peut pas être vide.");
            return;
        }

        const token = localStorage.getItem("authToken");
        if (!token) {
            console.error("Utilisateur non authentifié");
            return;
        }

        const updatedPost: Post = {
            ...post,
            content: description,
            hashtag: hashtags.map(tag => `#${tag}`).join(" "),
            image: base64Strings[0] ?? generatedImage,
            authorId: post.author.userId
        };

        try {
            await axios.put(`http://localhost:8080/post/${id}`, updatedPost, {
                headers: { Authorization: `Bearer ${token}` },
            });

            notifications.show("Post mis à jour avec succès !", {
                severity: "success",
                autoHideDuration: 3000,
            });

            navigate("/home");
        } catch (error) {
            console.error("Erreur lors de la mise à jour du post", error);
            notifications.show("Erreur lors de la mise à jour du post.", {
                severity: "error",
                autoHideDuration: 3000,
            });
        }
    };

    if (!post) {
        return (
            <ThemeProvider theme={darkTheme}>
                <CssBaseline />
                <Box sx={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff" }}>
                    <Typography variant="h6">Chargement du post...</Typography>
                </Box>
            </ThemeProvider>
        );
    }

    return (
        <ThemeProvider theme={darkTheme}>
            <CssBaseline />
            <Box
                sx={{
                    minHeight: "100vh",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    padding: 3,
                    backgroundColor: "background.default",
                    color: "text.primary",
                }}
            >
                <Box
                    sx={{
                        backgroundColor: "background.paper",
                        padding: 3,
                        borderRadius: 2,
                        boxShadow: 3,
                        width: "100%",
                        maxWidth: 500,
                    }}
                >
                    <Typography variant="h4" gutterBottom>
                        Modifier le post
                    </Typography>
                    <Box component="form" onSubmit={handleSubmit} sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
                        <TextField
                            label="Description"
                            variant="outlined"
                            multiline
                            fullWidth
                            maxRows={10}
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            error={descriptionError}
                            helperText={descriptionHelperText}
                            sx={{ backgroundColor: "#222", borderRadius: 1 }}
                            InputLabelProps={{ style: { color: "#ffffff" } }}
                            InputProps={{ style: { color: "#ffffff" } }}
                        />
                        <Box sx={{ display: "flex", alignItems: "center", flexDirection: "column", gap: "12px" }}>
                            <TextField
                                label="Ajouter un hashtag"
                                variant="outlined"
                                fullWidth
                                value={hashtagInput}
                                onChange={handleHashtagInputChange}
                                onKeyDown={(e) => {
                                    if (e.key === "Enter") {
                                        e.preventDefault();
                                        handleAddHashtag();
                                    }
                                }}
                                sx={{ backgroundColor: "#222", borderRadius: 1 }}
                                InputLabelProps={{ style: { color: "#ffffff" } }}
                                InputProps={{ style: { color: "#ffffff" } }}
                            />
                            <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
                                {hashtags.map((tag, index) => (
                                    <Chip
                                        key={index}
                                        label={`#${tag}`}
                                        onDelete={() => handleDeleteHashtag(tag)}
                                        sx={{ backgroundColor: "#4169E1", color: "#ffffff" }}
                                    />
                                ))}
                            </Box>
                            {generatedImage && (
                                <Box sx={{ textAlign: "center", marginTop: 2 }}>
                                    <img
                                        src={generatedImage}
                                        alt="Generated"
                                        style={{ maxWidth: "100%", borderRadius: "10px" }}
                                    />
                                </Box>
                            )}
                            <Box
                                                                            sx={{
                                                                                border: '1px solid #333333',
                                                                                borderRadius: '8px',
                                                                                padding: '16px',
                                                                                marginTop: '16px',
                                                                                backgroundColor: '#333333',
                                                                            }}
                                                                        >
                                                                            <Typography
                                                                                variant="h6"
                                                                                sx={{ marginBottom: '16px', fontWeight: 'bold', textAlign: 'center' }}
                                                                            >
                                                                                Illustration
                                                                            </Typography>
                                                                            <input
                                                                                type="file"
                                                                                accept="image/*"
                                                                                onChange={(event: ChangeEvent<HTMLInputElement>) => handleFileChange(event.target.files)}
                                                                                style={{ marginTop: '10px' }}
                                                                            />
                                                                            <Box
                                                                                sx={{
                                                                                    display: 'flex',
                                                                                    alignItems: 'center',
                                                                                    justifyContent: 'center',
                                                                                    margin: '20px 0',
                                                                                    maxWidth: '100%',
                                                                                }}
                                                                            >
                                                                                <Box sx={{ flex: 1, height: '1px', backgroundColor: '#ccc' }} />
                                                                                <Typography
                                                                                    variant="body1"
                                                                                    sx={{ margin: '0 10px', fontWeight: 'bold', color: '#fff' }}
                                                                                >
                                                                                    OU
                                                                                </Typography>
                                                                                <Box sx={{ flex: 1, height: '1px', backgroundColor: '#ccc' }} />
                                                                            </Box>
                                                                            <Button
                                                                                type="button"
                                                                                fullWidth
                                                                                variant="contained"
                                                                                color="primary"
                                                                                sx={{ mt: 2, mb: 1 }}
                                                                                onClick={handleGenerateImage}
                                                                            >
                                                                                Générer une image
                                                                            </Button>
                                                                        </Box>
                            <Button
                                type="submit"
                                variant="contained"
                                sx={{
                                    backgroundColor: "#4169E1",
                                    "&:hover": { backgroundColor: "#3656B3" },
                                    alignSelf: "center",
                                    color: "white",
                                }}
                            >
                                Mettre à jour
                            </Button>
                        </Box>
                    </Box>
                </Box>
            </Box>
        </ThemeProvider>
    );
};