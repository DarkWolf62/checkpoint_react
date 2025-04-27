// postService.ts

import { Post } from "../interfaces/Post";
import { PostDTO } from "./Dtos/Post";
import { MethodType } from "./Global/EMethodType";
import { GlobalService } from "./Global/GlobalService";

const postService = {
  // Create a new post
  createPost: (post: PostDTO) =>
    GlobalService.request<void>(MethodType.POST, '/post', post),

  // Get all posts
  getAllPosts: () =>
    GlobalService.request<Post[]>(MethodType.GET, '/post'),

  // Get a post by its ID
  getPostById: (id: string) =>
    GlobalService.request<Post>(MethodType.GET, `/post/${id}`),

  // Update an existing post by its ID
  updatePost: (id: string, post: PostDTO) =>
    GlobalService.request<void>(MethodType.PUT, `/post/${id}`, post),

  // Delete a post by its ID
  deletePost: (id: string) =>
    GlobalService.request<void>(MethodType.DELETE, `/post/${id}`),

  // Search for posts by content or hashtag
  searchPost: (content?: string, hashtag?: string) =>
    GlobalService.request<Post[]>(MethodType.GET, '/post/search', undefined, { params: { content, hashtag }}),

  // Get posts by author ID
  getPostsByAuthor: (authorId: string) =>
    GlobalService.request<Post[]>(MethodType.GET, '/post/author', undefined,  { params: { authorId } }),
};

export default postService;
