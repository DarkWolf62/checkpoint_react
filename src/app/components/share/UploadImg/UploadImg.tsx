import React from 'react';
import { Box, Typography, Button } from '@mui/material';
import { UpbloadImgProps } from './UpbloadImgProps';

/**
 * UpbloadImg Component
 *
 * This component renders a box with a title, a file input for uploading images,
 * a visual separator, and a button to generate an image.
 *
 * @component
 * @param {UpbloadImgProps} props - The properties for the UpbloadImg component.
 * @param {string} props.title - The title to be displayed in the component.
 * @param {(files: FileList | null) => void} props.handleFileChange - A function to handle the change event of the file input.
 * @param {() => void} props.handleChangeImg - A function to handle the click event of the "Générer une image" button.
 * @returns {JSX.Element} The rendered UpbloadImg component.
 */
export const UpbloadImg: React.FC<UpbloadImgProps> = ({ title, handleFileChange, handleChangeImg }) => {
    return (
        <Box
            sx={{
                border: '1px solid #333333',
                borderRadius: '8px',
                padding: '16px',
                marginTop: '16px',
                backgroundColor: '#333333',
            }}
        >
            {/* Titre du composant */}
            <Typography
                variant="h6"
                sx={{ marginBottom: '16px', fontWeight: 'bold', textAlign: 'center' }}
            >
                {title}
            </Typography>
            {/* Input pour télécharger une image */}
            <input
                type="file"
                accept="image/*"
                onChange={(event) => handleFileChange(event.target.files)}
                style={{ marginTop: '10px' }}
            />
            {/* Séparateur visuel */}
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
            {/* Bouton pour générer une image */}
            <Button
                type="button"
                fullWidth
                variant="contained"
                color="primary"
                sx={{ mt: 2, mb: 1 }}
                onClick={handleChangeImg}
            >
                Générer une image
            </Button>
        </Box>
    );
};