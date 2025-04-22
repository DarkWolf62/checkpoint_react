import {Author} from "./Author";

export interface Post {
    hashtag: string;
    postId: string;
    authorId: string;
    author: Author;
    publishedDate: number;
    content: string;
    image?: string;
}