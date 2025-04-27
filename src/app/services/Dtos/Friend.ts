import { User } from "./User";

// Define the structure for a FriendDTO object
export interface FriendDTO {
    userId: string; // Unique identifier for the first user
    userId1: string; // Unique identifier for the second user
    accepted?: boolean; // Optional flag indicating if the friendship is accepted
}

// Define the structure for a Friend object
  export interface Friend {
    id: string; // Unique identifier for the friendship
    userId: User; // First user in the friendship
    userId1: User; // Second user in the friendship
    accepted?: boolean; // Optional flag indicating if the friendship is accepted
  }