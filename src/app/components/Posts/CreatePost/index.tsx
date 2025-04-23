import React, { useState, useEffect } from "react";
import axios from "axios";
import { createTheme, ThemeProvider, CssBaseline, Box, Typography, TextField, Button, Chip } from "@mui/material";
import { useNavigate } from "react-router-dom";
import { useNotifications } from "@toolpad/core/useNotifications";

export const CreatePost: React.FC = () => {
    const [description, setDescription] = useState("");
    const [descriptionError, setDescriptionError] = useState(false);
    const [descriptionHelperText, setDescriptionHelperText] = useState("");
    const [hashtags, setHashtags] = useState<string[]>([]);
    const [hashtagInput, setHashtagInput] = useState("");
    const [authorId, setAuthorId] = useState<string | null>(null);
    const [generatedImage, setGeneratedImage] = useState<string | null>(null);
    const navigate = useNavigate();
    const notifications = useNotifications();

    useEffect(() => {
        const fetchUserId = async () => {
            try {
                const token = localStorage.getItem("authToken");
                const response = await axios.get("http://localhost:8080/user/me", {
                    headers: { Authorization: `Bearer ${token}` },
                });
                setAuthorId(response.data.id);
            } catch (error) {
                console.error("Erreur lors de la récupération de l'authorId", error);
            }
        };
        fetchUserId();
    }, []);

    const darkTheme = createTheme({
        palette: {
            mode: "dark",
            background: {
                default: "#000000",
                paper: "#333333",
            },
            text: {
                primary: "#ffffff",
            },
        },
    });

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

    const handleSubmit = async (event: React.FormEvent) => {
        event.preventDefault();

        if (description.trim() === "") {
            setDescriptionError(true);
            setDescriptionHelperText("La description ne peut pas être vide.");
            return;
        }

        setDescriptionError(false);
        setDescriptionHelperText("");

        const token = localStorage.getItem("authToken");
        if (!token || !authorId) {
            console.error("Utilisateur non authentifié");
            return;
        }

        const postData = {
            content: description,
            image: generatedImage || "",
            hashtag: hashtags.map(tag => `#${tag}`).join(" "),
            authorId: authorId,
        };

        try {
            await axios.post("http://localhost:8080/post", postData, {
                headers: { Authorization: `Bearer ${token}` },
            });
            navigate("/home");
        } catch (error) {
            console.error("Erreur lors de la publication du post", error);
        }
    };

    const handleHashtagInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const value = event.target.value;
        if (value.includes(" ")) {
            const newHashtags = value.trim().split(" ").filter(tag => tag !== "");
            const uniqueNewHashtags = newHashtags.filter(tag => !hashtags.includes(tag));
            setHashtags([...hashtags, ...uniqueNewHashtags]);
            setHashtagInput("");
        } else {
            setHashtagInput(value);
        }
    };

    const handleHashtagKeyPress = (event: React.KeyboardEvent) => {
        if (event.key === "Enter" && hashtagInput.trim() !== "") {
            event.preventDefault();
            if (!hashtags.includes(hashtagInput.trim())) {
                setHashtags([...hashtags, hashtagInput.trim()]);
            }
            setHashtagInput("");
        }
    };

    const removeHashtag = (tag: string) => {
        setHashtags(hashtags.filter((t) => t !== tag));
    };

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
                        Création d'un post
                    </Typography>
                    <Box
                        component="form"
                        onSubmit={handleSubmit}
                        sx={{
                            display: "flex",
                            flexDirection: "column",
                            gap: 2,
                        }}
                    >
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

                        <TextField
                            label="Ajouter un hashtag"
                            variant="outlined"
                            fullWidth
                            value={hashtagInput}
                            onChange={handleHashtagInputChange}
                            onKeyPress={handleHashtagKeyPress}
                            sx={{ backgroundColor: "#222", borderRadius: 1 }}
                            InputLabelProps={{ style: { color: "#ffffff" } }}
                            InputProps={{ style: { color: "#ffffff" } }}
                        />

                        <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
                            {hashtags.map((tag, index) => (
                                <Chip
                                    key={index}
                                    label={`#${tag}`}
                                    onDelete={() => removeHashtag(tag)}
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

                        <Button
                            type="button"
                            variant="contained"
                            onClick={handleGenerateImage}
                            sx={{
                                backgroundColor: "#4169E1",
                                "&:hover": { backgroundColor: "#3656B3" },
                                width: "100%",
                                color: "white",
                            }}
                        >
                            Générer une image
                        </Button>

                        <Button
                            type="submit"
                            variant="contained"
                            sx={{
                                backgroundColor: "#4169E1",
                                "&:hover": { backgroundColor: "#3656B3" },
                                width: "100px",
                                alignSelf: "center",
                                color: "white",
                            }}
                        >
                            Publier
                        </Button>
                    </Box>
                </Box>
            </Box>
        </ThemeProvider>
    );
};