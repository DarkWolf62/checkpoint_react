import { Comment } from "../services/Dtos/Comment";

/**
 * Interface extending the Comment interface to include the username of the comment's author.
 */
export interface CommentWithUsername extends Comment {
    username: string;
  }