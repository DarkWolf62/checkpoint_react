import { Comment } from "../../../services/Dtos/Comment";
import { AddCommentProps } from "../AddComment/AddCommentsProps";

export interface ExtendedAddCommentProps extends AddCommentProps {
    initialComments?: Comment[];
  }
  