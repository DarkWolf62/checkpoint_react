import React from 'react';
import { Box, Typography, TextField, Button, Chip } from '@mui/material';
import { UpbloadImg } from '../../share/UploadImg/UploadImg';
import { useAtom } from 'jotai';
import { handleFileChangeAtom } from '../../../Tools/base64ConvertImg';
import { PostFormProps } from './PostFormProps';


// PostForm component
const PostForm: React.FC<PostFormProps> = ({
    title,
    description,
    setDescription,
    descriptionError,
    descriptionHelperText,
    hashtags,
    setHashtags,
    hashtagInput,
    setHashtagInput,
    generatedImage,
    handleGenerateImage,
    handleSubmit,
    handleCancel,
}) => {
    // Use the handleFileChangeAtom from jotai
    const [, handleFileChange] = useAtom(handleFileChangeAtom);

    // Handle changes in the hashtag input field
    const handleHashtagInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const value = event.target.value;
        if (value.includes(' ')) {
            const newHashtags = value.trim().split(' ').filter((tag) => tag !== '');
            const uniqueNewHashtags = newHashtags.filter((tag) => !hashtags.includes(tag));
            setHashtags([...hashtags, ...uniqueNewHashtags]);
            setHashtagInput('');
        } else {
            setHashtagInput(value);
        }
    };

    // Handle key press events in the hashtag input field
    const handleHashtagKeyPress = (event: React.KeyboardEvent) => {
        if (event.key === 'Enter' && hashtagInput.trim() !== '') {
            event.preventDefault();
            if (!hashtags.includes(hashtagInput.trim())) {
                setHashtags([...hashtags, hashtagInput.trim()]);
            }
            setHashtagInput('');
        }
    };

    // Remove a hashtag from the list
    const removeHashtag = (tag: string) => {
        setHashtags(hashtags.filter((t) => t !== tag));
    };

    return (
        <Box
            component="form"
            onSubmit={handleSubmit}
            sx={{
                display: 'flex',
                flexDirection: 'column',
                gap: 2,
            }}
        >
            <Typography variant="h4" gutterBottom>
                {title}
            </Typography>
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
                sx={{ backgroundColor: '#222', borderRadius: 1 }}
                InputLabelProps={{ style: { color: '#ffffff' } }}
                InputProps={{ style: { color: '#ffffff' } }}
            />
            <TextField
                label="Ajouter un hashtag"
                variant="outlined"
                fullWidth
                value={hashtagInput}
                onChange={handleHashtagInputChange}
                onKeyPress={handleHashtagKeyPress}
                sx={{ backgroundColor: '#222', borderRadius: 1 }}
                InputLabelProps={{ style: { color: '#ffffff' } }}
                InputProps={{ style: { color: '#ffffff' } }}
            />
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                {hashtags.map((tag, index) => (
                    <Chip
                        key={index}
                        label={`#${tag}`}
                        onDelete={() => removeHashtag(tag)}
                        sx={{ backgroundColor: '#4169E1', color: '#ffffff' }}
                    />
                ))}
            </Box>
            {generatedImage && (
                <Box sx={{ textAlign: 'center', marginTop: 2 }}>
                    <img
                        src={generatedImage}
                        alt="Generated"
                        style={{ maxWidth: '100%', borderRadius: '10px' }}
                    />
                </Box>
            )}
            <UpbloadImg
                title="Illustration"
                handleFileChange={handleFileChange}
                handleChangeImg={handleGenerateImage}
            />
            <Box
                sx={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    marginTop: 2,
                }}
            >
                <Button
                    type="button"
                    variant="contained"
                    sx={{
                        backgroundColor: '#FF0000',
                        '&:hover': { backgroundColor: '#cf0c0c' },
                        color: 'white',
                        width: '100px',
                    }}
                    onClick={handleCancel}
                >
                    Annuler
                </Button>
                <Button
                    type="submit"
                    variant="contained"
                    sx={{
                        backgroundColor: '#4169E1',
                        '&:hover': { backgroundColor: '#3656B3' },
                        color: 'white',
                        width: '100px',
                    }}
                >
                    {title === 'Création d\'un post' ? 'Publier' : 'Mettre à jour'}
                </Button>
            </Box>
        </Box>
    );
};

export default PostForm;
