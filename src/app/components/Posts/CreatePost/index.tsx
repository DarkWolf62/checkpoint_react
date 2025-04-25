import React, { useState, useEffect, ChangeEvent } from "react";
import axios from "axios";
import { createTheme, ThemeProvider, CssBaseline, Box, Typography, TextField, Button, Chip } from "@mui/material";
import { useLocation, useNavigate } from "react-router-dom";
import { useNotifications } from "@toolpad/core/useNotifications";
import { useAtom } from "jotai";
import { imagesAtom, base64StringsAtom, handleFileChangeAtom, clearStoreAtom } from "../../Tools/base64ConvertImg";

/**
 * Component for creating a new post.
 *
 * This component allows users to create a post by providing a description, hashtags, and an image.
 * Users can either upload an image or generate one randomly. The post is then submitted to the backend.
 *
 * @returns {JSX.Element} The rendered CreatePost component.
 */
export const CreatePost: React.FC = () => {
    // State for managing uploaded images and their base64 strings
    const [images] = useAtom(imagesAtom);
    const [base64Strings] = useAtom(base64StringsAtom);
    const [, handleFileChange] = useAtom(handleFileChangeAtom);

    // State for managing post content and validation
    const [description, setDescription] = useState("");
    const [descriptionError, setDescriptionError] = useState(false);
    const [descriptionHelperText, setDescriptionHelperText] = useState("");

    // State for managing hashtags
    const [hashtags, setHashtags] = useState<string[]>([]);
    const [hashtagInput, setHashtagInput] = useState("");

    // State for managing the author ID and generated image
    const [authorId, setAuthorId] = useState<string | null>(null);
    const [generatedImage, setGeneratedImage] = useState<string | null>(null);

    const navigate = useNavigate();
    const notifications = useNotifications();
    const [, clearStore] = useAtom(clearStoreAtom);
    const location = useLocation();

    // Clear the store when the component unmounts or location changes
    useEffect(() => {
        return () => {
            clearStore();
        };
    }, [location, clearStore]);

    // Fetch the current user's ID on component mount
    useEffect(() => {
        const fetchUserId = async () => {
            try {
                const token = localStorage.getItem("authToken");
                const response = await axios.get("http://localhost:8080/user/me", {
                    headers: { Authorization: `Bearer ${token}` },
                });
                setAuthorId(response.data.id);
            } catch (error) {
                console.error("Error fetching authorId", error);
            }
        };
        fetchUserId();
    }, []);

    // Define a dark theme for the component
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

            notifications.show("Image generated successfully!", {
                severity: "success",
                autoHideDuration: 3000,
            });
        } catch (error) {
            console.error("Error generating image", error);
            notifications.show("Error generating image.", {
                severity: "error",
                autoHideDuration: 3000,
            });
        }
    };

    /**
     * Handles the submission of the post.
     *
     * This function validates the description, prepares the post data, and sends it to the backend.
     * If successful, the user is redirected to the home page.
     *
     * @param {React.FormEvent} event - The form submission event.
     */
    const handleSubmit = async (event: React.FormEvent) => {
        event.preventDefault();

        if (description.trim() === "") {
            setDescriptionError(true);
            setDescriptionHelperText("Description cannot be empty.");
            return;
        }

        setDescriptionError(false);
        setDescriptionHelperText("");

        const token = localStorage.getItem("authToken");
        if (!token || !authorId) {
            console.error("User not authenticated");
            return;
        }

        const postData = {
            content: description,
            image: generatedImage || base64Strings[0],
            hashtag: hashtags.map(tag => `#${tag}`).join(" "),
            authorId: authorId,
        };

        try {
            await axios.post("http://localhost:8080/post", postData, {
                headers: { Authorization: `Bearer ${token}` },
            });
            navigate("/home");
        } catch (error) {
            console.error("Error submitting post", error);
        }
    };

    /**
     * Handles changes to the hashtag input field.
     *
     * This function updates the hashtag list when the user types or presses space.
     *
     * @param {React.ChangeEvent<HTMLInputElement>} event - The input change event.
     */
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

    /**
     * Handles the "Enter" key press in the hashtag input field.
     *
     * This function adds the current input as a hashtag if it is not empty or a duplicate.
     *
     * @param {React.KeyboardEvent} event - The key press event.
     */
    const handleHashtagKeyPress = (event: React.KeyboardEvent) => {
        if (event.key === "Enter" && hashtagInput.trim() !== "") {
            event.preventDefault();
            if (!hashtags.includes(hashtagInput.trim())) {
                setHashtags([...hashtags, hashtagInput.trim()]);
            }
            setHashtagInput("");
        }
    };

    /**
     * Removes a hashtag from the list.
     *
     * @param {string} tag - The hashtag to remove.
     */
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
                        Créer un post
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
                                    OR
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

                        <Box
                            sx={{
                                display: "flex",
                                justifyContent: "space-between",
                                marginTop: 2,
                            }}
                        >
                            <Button
                                type="button"
                                variant="contained"
                                sx={{
                                    backgroundColor: "#FF0000",
                                    "&:hover": { backgroundColor: "#cf0c0c" },
                                    color: "white",
                                    width: "100px",
                                }}
                                onClick={() => {
                                    navigate("/home");
                                }}
                            >
                                Annuler
                            </Button>

                            <Button
                                type="submit"
                                variant="contained"
                                sx={{
                                    backgroundColor: "#4169E1",
                                    "&:hover": { backgroundColor: "#3656B3" },
                                    color: "white",
                                    width: "100px",
                                }}
                            >
                                Publier
                            </Button>
                        </Box>

                    </Box>
                </Box>
            </Box>
        </ThemeProvider>
    );
};