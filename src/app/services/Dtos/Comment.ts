  /**
 * CommentDTO is an interface that defines the structure of a comment data transfer object.
 * It includes the following properties:
 * - content: A string representing the content of the comment.
 * - postId: A string representing the unique identifier of the post to which the comment belongs.
 * - writerId: A string representing the unique identifier of the user who wrote the comment.
 */
  export interface CommentDTO {
  content: string;  // The content of the comment.
  postId: string;   // The ID of the post the comment is associated with.
  writerId: string; // The ID of the user who wrote the comment.
  }


  /**
 * Interface representing a comment.
 *
 * This interface defines the structure of a comment object, which includes
 * details such as the comment's unique identifier, content, publication date,
 * associated post ID, and the ID of the user who wrote the comment.
 */
export interface Comment {
  /**
   * The unique identifier of the comment.
   */
  commentId: string;

  /**
   * The content of the comment.
   */
  content: string;

  /**
   * The timestamp representing when the comment was published.
   */
  publishedDate: number;

  /**
   * The unique identifier of the post associated with the comment.
   */
  postId: string;

  /**
   * The unique identifier of the user who wrote the comment.
   */
  writerId: string;
}