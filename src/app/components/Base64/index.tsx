import React, { ChangeEvent } from 'react';
import { Button, ImageList, ImageListItem, TextField } from '@mui/material';
import { useAtom } from 'jotai';
import { imagesAtom, base64StringsAtom, handleFileChangeAtom } from '../Tools/base64ConvertImg';

/**
 * Component for uploading images and displaying their Base64 representations.
 *
 * This component allows users to select multiple images, convert them to Base64 strings,
 * and display both the images and their corresponding Base64 strings.
 *
 * @returns {JSX.Element} The rendered Base64 component.
 */
export const Base64: React.FC = () => {
    // Atom state for storing the list of selected images
    const [images] = useAtom(imagesAtom);
    // Atom state for storing the Base64 strings of the selected images
    const [base64Strings] = useAtom(base64StringsAtom);
    // Atom function for handling file input changes
    const [, handleFileChange] = useAtom(handleFileChangeAtom);

    /**
     * Handles the upload action by logging the selected images to the console.
     */
    const handleUpload = () => {
        console.log('Images à envoyer:', images);
    };

    return (
        <div>
            {/* Hidden file input for selecting images */}
            <input
                accept="image/*"
                type="file"
                multiple
                onChange={(event: ChangeEvent<HTMLInputElement>) => handleFileChange(event.target.files)}
                style={{ display: 'none' }}
                id="file-input"
            />
            <label htmlFor="file-input">
                {/* Button to trigger the file input */}
                <Button variant="contained" color="primary" component="span">
                    Sélectionner des images
                </Button>
            </label>
            {/* Button to upload the selected images */}
            <Button variant="contained" color="secondary" onClick={handleUpload} disabled={images.length === 0}>
                Envoyer les images
            </Button>
            {/* Display the selected images */}
            <ImageList sx={{ width: 500, height: 450 }} cols={3} rowHeight={164}>
                {base64Strings.map((image, index) => (
                    <ImageListItem key={index}>
                        <img
                            src={image}
                            alt={`Image-${index}`}
                            loading="lazy"
                        />
                    </ImageListItem>
                ))}
            </ImageList>
            <div>
                <h3>Base64 Strings:</h3>
                {/* Display the Base64 strings of the images */}
                {base64Strings.map((base64, index) => (
                    <TextField
                        key={index}
                        label={`Image ${index + 1}`}
                        multiline
                        fullWidth
                        value={base64}
                        variant="outlined"
                        minRows={4}
                        maxRows={10}
                        style={{ marginBottom: '16px' }}
                    />
                ))}
            </div>
        </div>
    );
};