// commentService.ts
import { Comment, CommentDTO } from './Dtos/Comment';
import { MethodType } from './Global/EMethodType';
import { GlobalService } from './Global/GlobalService';

// Service object for handling comment-related operations
const commentService = {
  // Method to create a new comment
  createComment: (comment: CommentDTO) =>
    GlobalService.request<void>(MethodType.POST, '/comment/createComment', comment),

  // Method to retrieve all comments
  getAllComments: () =>
    GlobalService.request<Comment[]>(MethodType.GET, '/comment/allComment'),

  // Method to delete a comment by its ID
  deleteComment: (id: string) =>
    GlobalService.request<void>(MethodType.DELETE, `/comment/${id}`),

  // Method to retrieve comments associated with a specific post
  getCommentsByPost: (postId: string) =>
    GlobalService.request<CommentDTO[]>(MethodType.GET, `/post/${postId}/comments`),
};

export default commentService;