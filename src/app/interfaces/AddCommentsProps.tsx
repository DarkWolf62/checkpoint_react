export interface AddCommentProps {
    postId: string;
    writerId: string;
    onCommentAdded: () => void;
}