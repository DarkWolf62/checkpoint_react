// store.ts
import { atom } from 'jotai';

/**
 * Atom to store the list of image file paths.
 *
 * This atom holds an array of strings representing the paths of uploaded image files.
 */
export const imagesAtom = atom<string[]>([]);

/**
 * Atom to store the list of base64-encoded strings of images.
 *
 * This atom holds an array of strings where each string is the base64 representation of an uploaded image.
 */
export const base64StringsAtom = atom<string[]>([]);

/**
 * Atom to handle file input changes and convert image files to base64 strings.
 *
 * This atom listens for file input changes, filters image files, and converts them to base64 strings.
 * The resulting base64 strings are stored in `imagesAtom` and `base64StringsAtom`.
 *
 * @param {FileList | null} files - The list of files selected by the user.
 */
export const handleFileChangeAtom = atom(
    null,
    (get, set, files: FileList | null) => {
        if (files) {
            const imageFiles = Array.from(files).filter(file => file.type.startsWith('image/'));
            const base64Promises = imageFiles.map(file => {
                return new Promise<string>((resolve, reject) => {
                    const reader = new FileReader();
                    reader.onloadend = () => {
                        if (typeof reader.result === 'string') {
                            resolve(reader.result);
                        } else {
                            reject(new Error('Failed to read file'));
                        }
                    };
                    reader.onerror = () => reject(new Error('Failed to read file'));
                    reader.readAsDataURL(file);
                });
            });

            Promise.all(base64Promises)
                .then(base64Results => {
                    set(imagesAtom, base64Results);
                    set(base64StringsAtom, base64Results);
                })
                .catch(error => {
                    console.error('Error reading files:', error);
                });
        }
    }
);

/**
 * Atom to clear the stored image paths and base64 strings.
 *
 * This atom resets the `imagesAtom` and `base64StringsAtom` to empty arrays.
 */
export const clearStoreAtom = atom(null, (get, set) => {
    set(imagesAtom, []);
    set(base64StringsAtom, []);
});