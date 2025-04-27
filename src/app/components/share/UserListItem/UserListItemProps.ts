/**
 * Props for the UserListItem component.
 *
 * @interface UserListItemProps
 * @property {string} avatar - The URL of the user's avatar image.
 * @property {string} name - The name of the user.
 * @property {string} primaryLabel - The label for the primary action button.
 * @property {() => void} onPrimaryAction - The callback function for the primary action button.
 * @property {string} [secondaryLabel] - The label for the secondary action button (optional).
 * @property {() => void} [onSecondaryAction] - The callback function for the secondary action button (optional).
 */
export interface UserListItemProps {
    avatar: string;
    name: string;
    primaryLabel: string;
    onPrimaryAction: () => void;
    secondaryLabel?: string;
    onSecondaryAction?: () => void;
  }