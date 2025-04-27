import { Role } from "./EComment";

/**
 * Interface representing a granted authority.
 */
export interface GrantedAuthority {
    authority: string;
}

/**
 * Data Transfer Object (DTO) for creating a new user.
 */
export interface NewUserDTO {
    userId: string;
    email: string;
    pseudo: string;
    avatar?: string;
    password: string;
}
  
/**
 * Data Transfer Object (DTO) for a user.
 */
  export interface UserDTO {
    id: string;
    pseudo: string;
    role: Role;
    avatar?: string;
  }

/**
 * Interface representing a user.
 */
  export interface User {
    userId: string;
    email: string;
    password: string;
    pseudo: string;
    avatar?: string;
    role: Role;
    avatarBase64?: string;
    enabled?: boolean;
    authorities?: GrantedAuthority[];
    username?: string;
    accountNonExpired?: boolean;
    accountNonLocked?: boolean;
    credentialsNonExpired?: boolean;
  }

/**
 * Data Transfer Object (DTO) for user login.
 */
  export interface ConnexionUserDTO {
    email: string;
    password: string;
  }