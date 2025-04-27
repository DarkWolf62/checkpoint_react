// apiService.ts
import { AxiosRequestConfig, Method } from 'axios';
import { instance } from '../../Config/AxiosConfig';
import authService from '../AuthService';

// GlobalService object containing a request method
export const GlobalService = {
  // request method to make HTTP requests
  request: async <T>(method: Method, url: string, data?: any, config?: AxiosRequestConfig): Promise<T> => {
    try {
      // Set up authentication headers
      authService.setupAuthHeader();
      // Make the HTTP request using the axios instance
      const response = await instance({
        method,
        url,
        data,
        ...config,
      });
      // Log the response data
      console.log(response.data);
      // Return the response data
      return response.data;
    } catch (error) {
      // Log any errors that occur during the request
      console.error(`Error making ${method} request to ${url}:`, error);
      // Re-throw the error to be handled by the caller
      throw error;
    }
  },
};
