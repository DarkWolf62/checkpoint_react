// Interface representing a ban record
export interface Ban {
    // Information about the user who issued the ban
    userSource: { userId: string; pseudo: string; avatar: string };
    // Information about the user who was banned
    userBan: { userId: string; pseudo: string; avatar: string };
    // Unique identifier for the ban
    banId: string;
    // Optional flag indicating if the ban is definitive
    definitive?: boolean;
}

// Data Transfer Object (DTO) for creating a ban
  export interface BanDto {
    // Identifier of the user who issued the ban
    userSourceId: string;
    // Identifier of the user who was banned
    userBanId: string;
    // Optional flag indicating if the ban is definitive
    definitive?: boolean;
  }