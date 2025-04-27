// Define the props for the PostForm component
export interface PostFormProps {
    title: string;
    description: string;
    setDescription: (value: string) => void;
    descriptionError: boolean;
    descriptionHelperText: string;
    hashtags: string[];
    setHashtags: (value: string[]) => void;
    hashtagInput: string;
    setHashtagInput: (value: string) => void;
    generatedImage: string | null;
    handleGenerateImage: () => void;
    handleSubmit: (event: React.FormEvent) => void;
    handleCancel: () => void;
}