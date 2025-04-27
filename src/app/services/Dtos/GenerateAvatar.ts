// This interface defines the structure for generating an avatar.
export interface GenerateAvatarDTO {
  // Optional style of the avatar.
    style?: string;

  // Optional gender of the avatar.
    gender?: string;

  // Optional color of the avatar.
    color?: string;

  // Optional favorite game of the avatar.
    favoriteGame?: string;

  // Optional type of character for the avatar.
    characterType?: string;

  // Optional ambiance or setting for the avatar.
    ambiance?: string;
  }
