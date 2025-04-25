/**
 * Interface representing the properties for the PostComments component.
 *
 * This interface defines the structure of the props required by the PostComments component,
 * which is responsible for displaying comments associated with a specific post.
 */
export interface PostCommentsProps {
    /**
     * The unique identifier of the post for which comments are displayed.
     */
    postId: string;
}