import {Post} from "./Post";

/**
 * Interface representing the properties for the OnePost component.
 *
 * This interface defines the structure of the props required by the OnePost component,
 * which is responsible for displaying a single post along with its author and likes count.
 */
export interface OnePostProps {
    /**
     * The post object containing details about the post.
     */
    post: Post;

    /**
     * The name of the author of the post.
     */
    authorName: string;

    /**
     * The number of likes the post has received.
     */
    likes: number;
}