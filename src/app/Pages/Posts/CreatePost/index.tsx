import React, { useState, useEffect } from 'react';
import { createTheme, ThemeProvider, CssBaseline, Box } from '@mui/material';
import { useLocation, useNavigate } from 'react-router-dom';
import { useNotifications } from '@toolpad/core/useNotifications';
import { useAtom } from 'jotai';
import { base64StringsAtom, clearStoreAtom } from '../../../Tools/base64ConvertImg';
import userService from '../../../services/UserService';
import postService from '../../../services/PostService';
import authService from '../../../services/AuthService';
import PostForm from '../../../components/Posts/PostForm/PostForm';

export const CreatePost: React.FC = () => {
    // State for managing uploaded images and their base64 strings
    const [base64Strings] = useAtom(base64StringsAtom);

    // State for managing post content and validation
    const [description, setDescription] = useState('');
    const [descriptionError, setDescriptionError] = useState(false);
    const [descriptionHelperText, setDescriptionHelperText] = useState('');
    // State for managing hashtags
    const [hashtags, setHashtags] = useState<string[]>([]);
    const [hashtagInput, setHashtagInput] = useState('');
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
                const response = await userService.me()
                setAuthorId(response.id);
            } catch (error) {
                console.error('Erreur lors de la récupération de l\'authorId', error);
            }
        };
        fetchUserId();
    }, []);

    // Define a dark theme for the component
    const darkTheme = createTheme({
        palette: {
            mode: 'dark',
            background: {
                default: '#000000',
                paper: '#333333',
            },
            text: {
                primary: '#ffffff',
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
                '/images/imageGenere/animal_crossing.png',
                '/images/imageGenere/image2.png',
                '/images/imageGenere/image3.png',
            ];
            const randomImage = images[Math.floor(Math.random() * images.length)];
            setGeneratedImage(randomImage);

            notifications.show('Image générée avec succès !', {
                severity: 'success',
                autoHideDuration: 3000,
            });
        } catch (error) {
            console.error('Erreur lors de la génération de l\'image', error);
            notifications.show('Erreur lors de la génération de l\'image.', {
                severity: 'error',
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

        if (description.trim() === '') {
            setDescriptionError(true);
            setDescriptionHelperText('La description ne peut pas être vide.');
            return;
        }

        setDescriptionError(false);
        setDescriptionHelperText('');

        if (!authService.getToken() || !authorId) {
            console.error('Utilisateur non authentifié');
            return;
        }

        const postData = {
            content: description,
            image: generatedImage ?? base64Strings[0],
            hashtag: hashtags.map((tag) => `#${tag}`).join(' '),
            authorId: authorId,
        };

        try {
            await postService.createPost(postData);
            navigate('/home');
        } catch (error) {
            console.error('Erreur lors de la publication du post', error);
        }
    };

    return (
        <ThemeProvider theme={darkTheme}>
            <CssBaseline />
            <Box
                sx={{
                    minHeight: '100vh',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: 3,
                    backgroundColor: 'background.default',
                    color: 'text.primary',
                }}
            >
                <Box
                    sx={{
                        backgroundColor: 'background.paper',
                        padding: 3,
                        borderRadius: 2,
                        boxShadow: 3,
                        width: '100%',
                        maxWidth: 500,
                    }}
                >
                    <PostForm
                        title="Création d'un post"
                        description={description}
                        setDescription={setDescription}
                        descriptionError={descriptionError}
                        descriptionHelperText={descriptionHelperText}
                        hashtags={hashtags}
                        setHashtags={setHashtags}
                        hashtagInput={hashtagInput}
                        setHashtagInput={setHashtagInput}
                        generatedImage={generatedImage}
                        handleGenerateImage={handleGenerateImage}
                        handleSubmit={handleSubmit}
                        handleCancel={() => navigate('/home')}
                    />
                </Box>
            </Box>
        </ThemeProvider>
    );
};
