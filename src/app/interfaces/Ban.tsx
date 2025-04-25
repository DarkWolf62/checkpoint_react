/**
 * Interface representing a ban between two users.
 *
 * This interface defines the structure of a ban object, which includes
 * details about the user who initiated the ban, the user who is banned,
 * and the unique identifier for the ban.
 */
export interface Ban {
    /**
     * The user who initiated the ban.
     * Contains the user's ID, pseudo, and avatar.
     */
    userSource: {
        userId: string;
        pseudo: string;
        avatar: string;
    };

    /**
     * The user who is banned.
     * Contains the user's ID, pseudo, and avatar.
     */
    userBan: {
        userId: string;
        pseudo: string;
        avatar: string;
    };

    /**
     * The unique identifier for the ban.
     */
    banId: string;
}