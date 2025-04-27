// Define the props for the PostCard component
export interface PostCardProps {
  avatarUrl: string; // URL of the author's avatar
  authorName: string; // Name of the author
  publishedDate: number; // Timestamp of when the post was published
  content: string; // Main content of the post
  hashtag?: string; // Optional hashtag for the post
  image?: string; // Optional image URL for the post
  onAvatarClick?: (e: React.MouseEvent<HTMLElement>) => void; // Optional click handler for the avatar
  handleMenuOpen?: (e: React.MouseEvent<HTMLElement>) => void; // Optional handler to open the menu
  menu?: React.ReactNode; // Optional menu component
  children?: React.ReactNode; // Optional children components (e.g., comments)
  isHovered?: boolean; // New prop to track hover state
  postId: string; // Unique identifier for the post
}