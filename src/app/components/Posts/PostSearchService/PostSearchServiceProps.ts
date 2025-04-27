import { Post } from "../../../interfaces/Post";

// Interface for the props of PostSearchService component
export interface PostSearchServiceProps {
  onSearchResults: (posts: Post[], authors: Record<string, string>, likes: Record<string, number>) => void;
  onLoadingChange: (isLoading: boolean) => void;
  fetchComments: () => Promise<void>;
  isLoading: boolean;
}