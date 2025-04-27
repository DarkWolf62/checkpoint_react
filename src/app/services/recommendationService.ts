// postService.ts
import { MethodType } from "./Global/EMethodType";
import { GlobalService } from "./Global/GlobalService";

// Define the recommendationService object
const recommendationService = {
  // Define a method to get user recommendations
  user: (userId: string) =>
    // Call the GlobalService.request method with GET method, '/post' endpoint, and userId as a parameter
    GlobalService.request<any>(MethodType.GET, '/post', { params: { userId } }),
};

// Export the recommendationService object
export default recommendationService;
