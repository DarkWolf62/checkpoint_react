import {Author} from "./Author";

/**
 * Interface representing a post.
 *
 * This interface defines the structure of a post object, which includes
 * details such as the post's unique identifier, associated author, publication date,
 * content, and optional image.
 */
export interface Post {
    /**
     * The hashtag associated with the post.
     */
    hashtag: string;

    /**
     * The unique identifier of the post.
     */
    postId: string;

    /**
     * The unique identifier of the author of the post.
     */
    authorId: string;

    /**
     * The author object containing details about the author of the post.
     */
    author: Author;

    /**
     * The timestamp representing when the post was published.
     */
    publishedDate: number;

    /**
     * The content of the post.
     */
    content: string;

    /**
     * The URL of the image associated with the post (optional).
     */
    image?: string;
}