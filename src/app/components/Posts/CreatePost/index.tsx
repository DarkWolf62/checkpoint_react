import React, { useState } from "react";
import { createTheme, ThemeProvider, CssBaseline, Box, Typography, TextField, Button } from "@mui/material";

export const CreatePost: React.FC = () => {
    const [description, setDescription] = useState("");
    const [descriptionError, setDescriptionError] = useState(false);
    const [descriptionHelperText, setDescriptionHelperText] = useState("");
    const [hashtags, setHashtags] = useState("");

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

    const handleSubmit = (event: React.FormEvent) => {
        event.preventDefault();

        if (description.trim() === "") {
            setDescriptionError(true);
            setDescriptionHelperText("La description ne peut pas être vide.");
            return;
        }

        setDescriptionError(false);
        setDescriptionHelperText("");

        console.log("Description:", description);
        console.log("Hashtags:", hashtags.trim());
    };

    const formatHashtags = (input: string) => {
        return input
            .split(/\s+/) // Sépare par les espaces
            .map(tag => tag.replace(/^#+/, "")) // Supprime les "#" au début
            .filter(tag => tag.length > 0) // Supprime les vides
            .map(tag => `#${tag}`) // Ajoute un "#"
            .join(" "); // Reformate en string
    };

    const handleHashtagChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        setHashtags(formatHashtags(event.target.value));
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
                            sx={{
                                backgroundColor: "#222",
                                borderRadius: 1,
                            }}
                            InputLabelProps={{
                                style: { color: "#ffffff" },
                            }}
                            InputProps={{
                                style: { color: "#ffffff" },
                            }}
                        />

                        <TextField
                            label="Hashtag"
                            variant="outlined"
                            fullWidth
                            value={hashtags}
                            onChange={handleHashtagChange}
                            sx={{
                                backgroundColor: "#222",
                                borderRadius: 1,
                            }}
                            InputLabelProps={{
                                style: { color: "#ffffff" },
                            }}
                            InputProps={{
                                style: { color: "#ffffff" },
                            }}
                        />

                        <Button
                            type="submit"
                            variant="contained"
                            sx={{
                                backgroundColor: "#4169E1",
                                "&:hover": { backgroundColor: "#3656B3" },
                                width: "100px",
                                alignSelf: "center",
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
