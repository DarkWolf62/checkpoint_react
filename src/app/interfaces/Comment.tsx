/**
 * Interface representing a comment.
 *
 * This interface defines the structure of a comment object, which includes
 * details such as the comment's unique identifier, content, publication date,
 * associated post ID, and the ID of the user who wrote the comment.
 */
export interface Comment {
    /**
     * The unique identifier of the comment.
     */
    commentId: string;

    /**
     * The content of the comment.
     */
    content: string;

    /**
     * The timestamp representing when the comment was published.
     */
    publishedDate: number;

    /**
     * The unique identifier of the post associated with the comment.
     */
    postId: string;

    /**
     * The unique identifier of the user who wrote the comment.
     */
    writerId: string;
}