/**
 * Interface defining the props for the UpbloadImg component.
 *
 * @interface UpbloadImgProps
 * @property {string} title - The title to be displayed in the component.
 * @property {(files: FileList | null) => void} handleFileChange - A function to handle the change event of the file input.
 * @property {() => void} handleChangeImg - A function to handle the click event of the "Générer une image" button.
 */
export interface UpbloadImgProps {
    title: string;
    handleFileChange: (files: FileList | null) => void;
    handleChangeImg: () => void;
}
