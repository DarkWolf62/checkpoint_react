/**
 * Interface representing the properties for the BanList component.
 *
 * This interface defines the structure of the props required by the BanList component,
 * which is responsible for displaying a list of bans associated with a specific user.
 */
export interface BanListProps {
    /**
     * The unique identifier of the user for whom the ban list is displayed.
     */
    userId: string;
}