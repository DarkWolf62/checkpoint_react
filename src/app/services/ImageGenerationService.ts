// imageGenerationService.ts

import { GenerateAvatarDTO } from "./Dtos/GenerateAvatar";
import { MethodType } from "./Global/EMethodType";
import { GlobalService } from "./Global/GlobalService";

// Object containing methods for image generation and retrieval
const imageGenerationService = {
  // Generates an image based on a post ID and a prompt
  generateImage: (postId: string, prompt: { [key: string]: string }) =>
    GlobalService.request<string>(MethodType.POST, `/api/images/generate/${postId}`, prompt),

  // Retrieves a random illustration based on a post ID
  getRandomIllustration: (postId: string) =>
    GlobalService.request<string>(MethodType.GET, `/images/random-illustration/${postId}`),

  // Generates a user avatar based on user ID and avatar preferences
  generateUserAvatar: (userId: string, avatarPreferences: GenerateAvatarDTO) =>
    GlobalService.request<string>(MethodType.POST, `/images/generate-avatar/${userId}`, avatarPreferences),

  // Retrieves a random avatar based on a user ID
  getRandomAvatar: (userId: string) =>
    GlobalService.request<string>(MethodType.GET, `/images/random-avatar/${userId}`),
};

export default imageGenerationService;
