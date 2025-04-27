// banService.ts

import { Ban, BanDto } from "./Dtos/Ban";
import { MethodType } from "./Global/EMethodType";
import { GlobalService } from "./Global/GlobalService";

// Object containing methods for interacting with the ban-related API endpoints
const banService = {
  // Method to create a new ban
  createBan: (ban: BanDto) =>
    GlobalService.request<void>(MethodType.POST, '/ban', ban),

  // Method to get a ban by its ID
  getBanById: (id: string) =>
    GlobalService.request<Ban>(MethodType.GET, `/ban/${id}`),

  // Method to get all bans
  getAllBans: () =>
    GlobalService.request<Ban[]>(MethodType.GET, '/ban'),

  // Method to update an existing ban by its ID
  updateBan: (id: string, ban: Ban) =>
    GlobalService.request<void>(MethodType.PUT, `/ban/${id}`, ban),

  // Method to delete a ban by its ID
  deleteBan: (id: string) =>
    GlobalService.request<void>(MethodType.DELETE, `/ban/${id}`),
};

export default banService;
