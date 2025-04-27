import { Author } from "../../interfaces/Author";
import { User } from "./User";

// Define the structure for a Post Data Transfer Object (DTO)
export interface PostDTO {
    authorId: string; // ID of the author
    content: string;  // Content of the post
    image?: string;   // Optional image URL
    hashtag?: string; // Optional hashtag
}

// Define the structure for a Post
  export interface Post {
    postId: string;         // Unique ID of the post
    content: string;         // Content of the post
    image?: string;          // Optional image URL
    hashtag?: string;        // Optional hashtag
    publishedDate?: string;  // Optional publication date
    author: User | Author;           // Author of the post
}
