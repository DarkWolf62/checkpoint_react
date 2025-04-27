import { Post } from "./Post";
import { User } from "./User";

// DTO (Data Transfer Object) for Like
export interface LikeDTO {
    postId: string; // ID of the post being liked
    userId: string; // ID of the user who liked the post
}
  
// Interface representing a Like entity
export interface Like {
    id: string; // Unique identifier for the like
    post: Post; // The post that was liked
    user: User; // The user who liked the post
}
