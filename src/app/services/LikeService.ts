import { LikeDTO } from "./Dtos/Like";
import { MethodType } from "./Global/EMethodType";
import { GlobalService } from "./Global/GlobalService";

// Service object for handling like-related operations
const likeService = {
  // Method to like a post
  likePost: (like: LikeDTO) =>
    GlobalService.request<void>(MethodType.POST, '/like', like),

  // Method to unlike a post
  unlikePost: (postId: string, userId: string) =>
    GlobalService.request<void>(MethodType.DELETE, `/like/post/${postId}/user/${userId}`),

  // Method to count likes for a specific post
  countLikesByPostId: (postId: string) =>
    GlobalService.request<number>(MethodType.GET, `/like/count/${postId}`),

  // Method to delete a post by user ID
  deletePostByUserId: (postId: string, userId: string) => 
    GlobalService.request<void>(MethodType.DELETE, `/like/post/${postId}/user/${userId}`),
};

export default likeService;
