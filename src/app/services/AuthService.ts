// authService.ts

import { jwtDecode } from "jwt-decode";
import { instance } from "../Config/AxiosConfig";
import { ConnexionUserDTO, NewUserDTO } from "./Dtos/User";
import { MethodType } from "./Global/EMethodType";
import { GlobalService } from "./Global/GlobalService";

const authService = {
  // Register a new user
  register: async (user: NewUserDTO) => {
    return GlobalService.request<void>(MethodType.POST, '/auth/register', user);
  },

  // Log in a user
  login: async (user: ConnexionUserDTO) => {
    const response = await GlobalService.request< string >(MethodType.POST, '/auth/login', user);
    const token = response; 
    localStorage.setItem('token', token);
    return response;
  },

  // Log out the user
  logout: () => {
    localStorage.removeItem('token'); 
    delete instance.defaults.headers.common.Authorization;
  },

  // Get the token from local storage
  getToken: () => {
    return localStorage.getItem('token');
  },

  // Set up the authorization header with the token
  setupAuthHeader: () => {
    const token = authService.getToken();
    if (token) {
      instance.defaults.headers.common.Authorization = `Bearer ${token}`;
      console.log('Headers set with token:', instance.defaults.headers);
    } else {
      console.log('No token found, headers not set.');
    }
  },

  // Check if the token is valid
  isTokenValid: () => {
    const token = authService.getToken();
    if (!token) return false;
    try {
      const decodedToken: any = jwtDecode(token);
      const currentTime = Date.now() / 1000;
      if (decodedToken.exp && decodedToken.exp < currentTime) {
        localStorage.removeItem('token'); 
        delete instance.defaults.headers.common.Authorization;
        return false; 
      }
      return true;
    } catch (error) {
      console.error('Erreur lors de la vérification du token:', error);
      return false;
    }
  },
};

export default authService;
