// userService.ts

import { NewUserDTO, User, UserDTO } from "./Dtos/User";
import { MethodType } from "./Global/EMethodType";
import { GlobalService } from "./Global/GlobalService";

// Object containing various user-related service functions
const userService = {
  // Function to get user information by ID
  getUserInfo: (id: string) => GlobalService.request<User>(MethodType.GET, `/user/${id}`),

  // Function to update user profile by ID
  updateUserProfile: (id: string, user: NewUserDTO) => GlobalService.request<UserDTO>(MethodType.PUT, `/user/updateProfile/${id}`, user),

  // Function to update user role by ID
  updateUserRole: (id: string, user: NewUserDTO) => GlobalService.request<UserDTO>(MethodType.PUT, `/user/updateRole/${id}`, user),

  // Function to delete a user by ID
  deleteUser: (id: string) => GlobalService.request<void>(MethodType.DELETE, `/user/delete/${id}`),

  // Function to get all users
  getAllUsers: () => GlobalService.request<UserDTO[]>(MethodType.GET, `/user/allUsers`),

  // Function to search for users by pseudo
  searchUser: (pseudo: string) => GlobalService.request<UserDTO[]>(MethodType.GET, `/user/search`, undefined, { params: { pseudo } }),

  // Function to get the current user's information
  me: () => GlobalService.request<UserDTO>(MethodType.GET, "/user/me")
};

// Export the userService object
export default userService;
