/**
 * Interface for the properties of the AddComment component.
 *
 * This interface defines the structure of the props required by the AddComment component,
 * which is responsible for adding comments to a specific post.
 */
export interface AddCommentProps {
    /**
     * The ID of the post to which the comment is being added.
     */
    postId: string;

    /**
     * The ID of the user writing the comment.
     */
    writerId: string;

    /**
     * Callback function triggered when a comment is successfully added.
     */
    onCommentAdded: () => void;

    /**
     * Optional flag to indicate whether all comments should be displayed.
     * Defaults to `false` if not provided.
     */
    showAllComments?: boolean;

    /**
     * Optional limit on the number of comments to display.
     * If not provided, all comments will be shown.
     */
    commentLimit?: number;
}