import React, { useState, useEffect } from 'react';
import { createTheme, ThemeProvider, CssBaseline, Box, Typography } from '@mui/material';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { Post } from '../../../interfaces/Post';
import { useNotifications } from '@toolpad/core/useNotifications';
import { useAtom } from 'jotai';
import { base64StringsAtom, clearStoreAtom } from '../../../Tools/base64ConvertImg';
import postService from '../../../services/PostService';
import authService from '../../../services/AuthService';
import PostForm from '../../../components/Posts/PostForm/PostForm';

/**
 * Component for updating an existing post.
 *
 * This component allows users to edit the content, hashtags, and image of an existing post.
 * It fetches the post data on mount, provides a form for editing, and submits the updated post to the backend.
 *
 * @returns {JSX.Element} The rendered UpdatePost component.
 */
export const UpdatePost: React.FC = () => {
    const [base64Strings] = useAtom(base64StringsAtom);
    const { id } = useParams();
    const [post, setPost] = useState<Post | null>(null);
    const [descriptionError, setDescriptionError] = useState(false);
    const [descriptionHelperText, setDescriptionHelperText] = useState('');
    const [description, setDescription] = useState('');
    const [hashtags, setHashtags] = useState<string[]>([]);
    const [hashtagInput, setHashtagInput] = useState('');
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

                const response = await postService.getPostById(id ?? "");
                setPost(response);
                setDescription(response.content);
                setHashtags(response.hashtag.split(' ').map((tag) => tag.replace('#', '')));
                setGeneratedImage(response.image ?? null);
            } catch (error) {
                console.error('Erreur lors de la récupération du post', error);
            }
        };
        fetchPostData();
    }, [id]);

    const darkTheme = createTheme({
        palette: {
            mode: 'dark',
            background: { default: '#000000', paper: '#333333' },
            text: { primary: '#ffffff' },
        },
    });

    useEffect(() => {
        setGeneratedImage(base64Strings[0]);
    }, [base64Strings]);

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
         * Handles the form submission to update the post.
         *
         * This function validates the input, prepares the updated post data, and sends it to the backend.
         *
         * @param {React.FormEvent} event - The form submission event.
         */
    const handleSubmit = async (event: React.FormEvent) => {
        event.preventDefault();
        if (!post) return;

        if (description.trim() === '') {
            setDescriptionError(true);
            setDescriptionHelperText('La description ne peut pas être vide.');
            return;
        }

        if (!authService.getToken()) {
            console.error('Utilisateur non authentifié');
            return;
        }

        const updatedPost: Post = {
            ...post,
            content: description,
            hashtag: hashtags.map((tag) => `#${tag}`).join(' '),
            image: base64Strings[0] ?? generatedImage,
            authorId: post.author.userId,
        };

        try {
            await postService.updatePost(id ?? "", updatedPost)
            notifications.show('Post mis à jour avec succès !', {
                severity: 'success',
                autoHideDuration: 3000,
            });

            navigate('/home');
        } catch (error) {
            console.error('Erreur lors de la mise à jour du post', error);
            notifications.show('Erreur lors de la mise à jour du post.', {
                severity: 'error',
                autoHideDuration: 3000,
            });
        }
    };

    if (!post) {
        return (
            <ThemeProvider theme={darkTheme}>
                <CssBaseline />
                <Box sx={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff' }}>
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
                        title="Modifier le post"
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
