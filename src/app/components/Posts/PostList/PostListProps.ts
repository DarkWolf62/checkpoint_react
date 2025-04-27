import { Post } from "../../../interfaces/Post";
import { Comment } from "../../../services/Dtos/Comment";

// Define the props interface for the PostList component
export interface PostListProps {
  posts: Post[];
  authors: Record<string, string>;
  commentsMap: Record<string, Comment[]>;
  userId: string | null;
  role: string | null;
  hoveredPostId: string | null;
  setHoveredPostId: (id: string | null) => void;
  onPostClick: (post: Post) => void;
  fetchAllComments: () => void;
  setPosts: (posts: Post[]) => void;
}