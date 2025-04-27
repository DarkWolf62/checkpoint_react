// components/FriendRequestsList.tsx
import React, { useEffect, useState } from 'react';
import { List } from '@mui/material';
import { friendService } from '../../services/FriendService';
import { Friend } from '../../services/Dtos/Friend';
import { FriendRequestsListProps } from './FriendRequestsListProps';
import ListCard from '../../components/share/ListCard/ListCard';
import UserListItem from '../../components/share/UserListItem/UserListItem';


/**
 * Component to display and manage friend requests.
 *
 * This component shows the list of sent and received friend requests for the current user.
 * Users can cancel sent requests, accept received requests, or reject received requests.
 *
 * @param {FriendRequestsListProps} props - The props for the component.
 * @param {string} props.userId - The ID of the current user.
 * @returns {JSX.Element} The rendered FriendRequestsList component.
 */
const FriendRequestsList: React.FC<FriendRequestsListProps> = ({ userId }) => {
  // State to store the list of sent friend requests
  const [sent, setSent] = useState<Friend[]>([]);
  // State to store the list of received friend requests
  const [received, setReceived] = useState<Friend[]>([]);

  /**
   * Fetches the friend requests for the current user when the component mounts or the userId changes.
   * This groups the requests into sent and received categories.
   */
  useEffect(() => {
    const fetch = async () => {
      const data = await friendService.getAllFriendshipsForUser(userId);
      setSent(data.filter(r => r.userId.userId === userId && !r.accepted));
      setReceived(data.filter(r => r.userId1.userId === userId && !r.accepted));
    };
    fetch();
  }, [userId]);

  /**
   * Handles accepting a received friend request.
   * Updates the request status in the backend and removes it from the received requests list.
   *
   * @param {string} id - The ID of the user who sent the friend request.
   */
  const accept = (id: string) => async () => {
    await friendService.acceptFriendRequest({ userId: id, userId1: userId, accepted: true })
    setReceived(r => r.filter(req => req.userId.userId !== id));
  };
  /**
   * Handles rejecting a received friend request.
   * Deletes the request from the backend and removes it from the received requests list.
   *
   * @param {string} id - The ID of the user who sent the friend request.
   */
  const reject = (id: string) => async () => {
    await friendService.rejectFriendRequest({ userId: id, userId1: userId, accepted: false })
    setReceived(r => r.filter(req => req.userId.userId !== id));
  };
  /**
   * Handles canceling a sent friend request.
   * Deletes the request from the backend and removes it from the sent requests list.
   *
   * @param {string} id - The ID of the user to whom the friend request was sent.
   */
  const cancel = (id: string) => async () => {
    await friendService.rejectFriendRequest({ userId, userId1: id, accepted: false })
    setSent(s => s.filter(req => req.userId1.userId !== id));
  };

  return (
    <>
      <ListCard title="Demandes envoyées">
        <List>
          {sent.map((r, i) => (
            <UserListItem
              key={i}
              avatar={r.userId1.avatar ?? ""}
              name={r.userId1.pseudo}
              primaryLabel="Annuler"
              onPrimaryAction={cancel(r.userId1.userId)}
            />
          ))}
        </List>
      </ListCard>

      <ListCard title="Demandes reçues">
        <List>
          {received.map((r, i) => (
            <UserListItem
              key={i}
              avatar={r.userId.avatar ?? ""}
              name={r.userId.pseudo}
              secondaryLabel="Accepter"
              onSecondaryAction={accept(r.userId.userId)}
              primaryLabel="Refuser"
              onPrimaryAction={reject(r.userId.userId)}
            />
          ))}
        </List>
      </ListCard>
    </>
  );
};

export default FriendRequestsList;