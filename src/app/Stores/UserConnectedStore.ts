import { atom } from 'jotai';
import { User } from '../services/Dtos/User';
import userService from '../services/UserService';

// Atom to store the connected user's information
export const userConnected = atom<User | null>(null);

// Atom to fetch and update user information
export const fetchUserInfoAtom = atom(
  null,
  async (get, set) => {
    try {
      // Fetch basic user information
      const userData = await userService.me();
      // Fetch complete user information using the user ID
      const updatedUser = await userService.getUserInfo(userData.id);
      // Update the global state with the new user data
      set(userConnected, updatedUser);
      return true;
    } catch (err) {
      // Log any errors that occur during the fetch process
      console.error('Erreur fetch user info:', err);
      return false;
    }
  }
);
