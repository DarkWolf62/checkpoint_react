import {Post} from "./Post";

export interface OnePostProps {
    post: Post;
    authorName: string;
    likes: number;
}