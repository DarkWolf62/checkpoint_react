import React, {useState} from "react";
import {createTheme, ThemeProvider, CssBaseline, Box, Typography, TextField, Button, Chip} from "@mui/material";

export const CreatePost: React.FC = () => {
    const [description, setDescription] = useState("");
    const [descriptionError, setDescriptionError] = useState(false);
    const [descriptionHelperText, setDescriptionHelperText] = useState("");
    const [hashtags, setHashtags] = useState<string[]>([]);
    const [hashtagInput, setHashtagInput] = useState("");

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
        console.log("Hashtags:", hashtags);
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
            <CssBaseline/>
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
                                style: {color: "#ffffff"},
                            }}
                            InputProps={{
                                style: {color: "#ffffff"},
                            }}
                        />

                        <TextField
                            label="Ajouter un hashtag"
                            variant="outlined"
                            fullWidth
                            value={hashtagInput}
                            onChange={(e) => setHashtagInput(e.target.value)}
                            onKeyPress={handleHashtagKeyPress}
                            sx={{
                                backgroundColor: "#222",
                                borderRadius: 1,
                            }}
                            InputLabelProps={{
                                style: {color: "#ffffff"},
                            }}
                            InputProps={{
                                style: {color: "#ffffff"},
                            }}
                        />

                        <Box sx={{display: "flex", flexWrap: "wrap", gap: 1}}>
                            {hashtags.map((tag, index) => (
                                <Chip
                                    key={index}
                                    label={`#${tag}`}
                                    onDelete={() => removeHashtag(tag)}
                                    sx={{
                                        backgroundColor: "#4169E1",
                                        color: "#ffffff",
                                    }}
                                />
                            ))}
                        </Box>

                        <Button
                            type="submit"
                            variant="contained"
                            sx={{
                                backgroundColor: "#4169E1",
                                "&:hover": {backgroundColor: "#3656B3"},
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
