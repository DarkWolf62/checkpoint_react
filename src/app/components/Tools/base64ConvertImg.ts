// store.ts
import { atom } from 'jotai';

export const imagesAtom = atom<string[]>([]);
export const base64StringsAtom = atom<string[]>([]);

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

export const clearStoreAtom = atom(null, (get, set) => {
    set(imagesAtom, []);
    set(base64StringsAtom, []);
  });
