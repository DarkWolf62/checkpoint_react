// friendService.ts
import { Friend, FriendDTO } from "./Dtos/Friend";
import { MethodType } from "./Global/EMethodType";
import { GlobalService } from "./Global/GlobalService";

export const friendService = {
  // Accepts a friend request
  acceptFriendRequest: (friendRequest: FriendDTO) =>
    GlobalService.request<void>(MethodType.PUT, '/friends/accept', friendRequest),

  // Rejects a friend request
  rejectFriendRequest: (friendRequest: FriendDTO) =>
    GlobalService.request<void>(MethodType.DELETE, '/friends/reject', friendRequest ),

  // Deletes a friend
  deleteFriend: (friendRequest: FriendDTO) =>
    GlobalService.request<void>(MethodType.DELETE, '/friends/deleteFriend', friendRequest ),

  // Retrieves a friend by ID
  getFriend: (id: string) =>
    GlobalService.request<Friend>(MethodType.GET, `/friends/${id}`),

  // Retrieves all friendships for a user by user ID
  getAllFriendshipsForUser: (userId: string) =>
    GlobalService.request<Friend[]>(MethodType.GET, `/friends/user/${userId}`),

  // Adds a friend
  addFriend: (friendRequest: FriendDTO) =>
    GlobalService.request<void>(MethodType.POST, '/friends/add', friendRequest),
};
