// store.ts
import { atom } from 'jotai';

// Atom to store an array of base64 strings
export const base64StringsAtom = atom<string[]>([]);

// Atom to handle file change events
export const handleFileChangeAtom = atom(
  null,
  (get, set, files: FileList | null) => {
    if (files) {
      // Filter out non-image files
      const imageFiles = Array.from(files).filter(file => file.type.startsWith('image/'));

      // Create a promise for each image file to convert it to a base64 string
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

      // Wait for all promises to resolve and update the base64StringsAtom with the results
      Promise.all(base64Promises)
        .then(base64Results => {
          set(base64StringsAtom, base64Results);
        })
        .catch(error => {
          console.error('Error reading files:', error);
        });
    }
  }
);

// Atom to clear the base64StringsAtom
export const clearStoreAtom = atom(null, (get, set) => {
    set(base64StringsAtom, []);
  });
