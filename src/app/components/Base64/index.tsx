import React, { ChangeEvent } from 'react';
import { Button, ImageList, ImageListItem, TextField } from '@mui/material';
import { useAtom } from 'jotai';
import { imagesAtom, base64StringsAtom, handleFileChangeAtom } from '../Tools/base64ConvertImg';

export const Base64: React.FC = () => {
    const [images] = useAtom(imagesAtom);
    const [base64Strings] = useAtom(base64StringsAtom);
    const [, handleFileChange] = useAtom(handleFileChangeAtom);

  const handleUpload = () => {
    // Logique pour envoyer les images au serveur
    console.log('Images à envoyer:', images);
  };

  return (
    <div>
      <input
        accept="image/*"
        type="file"
        multiple
        onChange={(event: ChangeEvent<HTMLInputElement>) => handleFileChange(event.target.files)}
        style={{ display: 'none' }}
        id="file-input"
      />
      <label htmlFor="file-input">
        <Button variant="contained" color="primary" component="span">
          Sélectionner des images
        </Button>
      </label>
      <Button variant="contained" color="secondary" onClick={handleUpload} disabled={images.length === 0}>
        Envoyer les images
      </Button>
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

