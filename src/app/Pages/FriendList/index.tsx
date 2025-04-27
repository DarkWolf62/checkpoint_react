// components/FriendList.tsx
import React, { useEffect, useState } from 'react';
import { List, Typography } from '@mui/material';
import { friendService } from '../../services/FriendService';
import { Friend } from '../../services/Dtos/Friend';
import {FriendListProps} from './FriendListProps'
import ListCard from '../../components/share/ListCard/ListCard';
import UserListItem from '../../components/share/UserListItem/UserListItem';


/**
 * Component to display a user's friend list.
 *
 * @param {FriendListProps} props - The props for the component.
 * @param {string} props.userId - The ID of the user whose friend list is being displayed.
 * @returns {JSX.Element} The rendered FriendList component.
 */
const FriendList: React.FC<FriendListProps> = ({ userId }) => {
  // State to store the list of friends
  const [friends, setFriends] = useState<Friend[]>([]);

  /**
   * Fetches the list of friends when the user ID changes.
   */
  useEffect(() => {
    const fetchFriends = async () => {
      try {
        const data  = await friendService.getAllFriendshipsForUser(userId) ;
        setFriends(data.filter((f : Friend) => f.accepted));
      } catch (err) {
        console.error(err);
      }
    };
    fetchFriends();
  }, [userId]);

  /**
   * Handles the removal of a friend.
   *
   * @param {string} friendId - The ID of the friend to remove.
   */
  const handleRemove = (friendId: string) => async () => {
    await friendService.deleteFriend({ userId, userId1: friendId });
    setFriends(f => f.filter(fr => fr.userId.userId !== friendId && fr.userId1.userId !== friendId));
  };

  return (
    <ListCard title="Liste d'amis">
      {friends.length === 0 ? (
        <Typography variant="body1" color="textSecondary" sx={{ mt: 2 }}>
          Vous n'avez aucun ami pour le moment.
        </Typography>
      ) : (
        <List>
          {friends.map((f, i) => {
            const isOwner = f.userId.userId === userId;
            const friend = isOwner ? f.userId1 : f.userId;
            return (
              <UserListItem
                key={i}
                avatar={friend.avatar ?? ""}
                name={friend.pseudo}
                primaryLabel="Supprimer"
                onPrimaryAction={handleRemove(friend.userId)}
              />
            );
          })}
        </List>
      )}
    </ListCard>
  );
};

export default FriendList;