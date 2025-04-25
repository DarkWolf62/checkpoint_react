/**
 * Interface representing an author.
 *
 * This interface defines the structure of an author object, which includes
 * details such as the user's ID, hashtag, avatar, and pseudo.
 */
export interface Author {
    /**
     * The unique identifier of the user.
     */
    userId: string;

    /**
     * The hashtag associated with the user.
     */
    hashtag: string;

    /**
     * The URL or path to the user's avatar image.
     */
    avatar: string;

    /**
     * The pseudo or nickname of the user.
     */
    pseudo: string;
}