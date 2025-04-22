export interface AddCommentProps {
    postId: string,
    writerId: string,
    onCommentAdded: () => void,
    showAllComments?: boolean,
    commentLimit?: number
}