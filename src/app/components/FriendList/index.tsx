import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Box, Typography, Card, CardContent, List, ListItem, ListItemText, Avatar, Button } from '@mui/material';

/**
 * Interface representing a friend.
 *
 * @property {Object} userId - Information about the main user.
 * @property {string} userId.userId - The ID of the main user.
 * @property {string} userId.pseudo - The username of the main user.
 * @property {string} userId.avatar - The avatar URL of the main user.
 * @property {Object} userId1 - Information about the friend.
 * @property {string} userId1.userId - The ID of the friend.
 * @property {string} userId1.pseudo - The username of the friend.
 * @property {string} userId1.avatar - The avatar URL of the friend.
 * @property {boolean} accepted - Indicates whether the friendship is accepted.
 */
interface Friend {
  userId: { userId: string; pseudo: string; avatar: string };
  userId1: { userId: string; pseudo: string; avatar: string };
  accepted: boolean;
}

/**
 * Props for the FriendList component.
 *
 * @property {string} userId - The ID of the user whose friend list is being displayed.
 */
interface FriendListProps {
  userId: string;
}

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
        // Fetch the list of friends from the API
        const response = await axios.get<Friend[]>(`http://localhost:8080/friends/user/${userId}`);
        // Filter the accepted friends
        const acceptedFriends = response.data.filter((friend) => friend.accepted === true);
        setFriends(acceptedFriends);
      } catch (error) {
        console.error('Error fetching the friend list:', error);
      }
    };

    fetchFriends();
  }, [userId]);

  /**
   * Handles the removal of a friend.
   *
   * @param {string} friendId - The ID of the friend to remove.
   */
  const handleRemoveFriend = async (friendId: string) => {
    try {
      // Remove the friend via the API
      await axios.delete(`http://localhost:8080/friends/deleteFriend`, {
        data: {
          userId: userId,
          userId1: friendId,
        },
      });
      // Update the state to remove the deleted friend
      setFriends((prev) => prev.filter((friend) => friend.userId.userId !== friendId && friend.userId1.userId !== friendId));
    } catch (error) {
      console.error('Error removing the friend:', error);
    }
  };

  return (
      <Box>
        <Card>
          <CardContent>
            <Typography variant="h6">Liste d'amis</Typography>
            {friends.length === 0 ? (
                // Display a message if no friends are present
                <Typography variant="body1" color="textSecondary" sx={{ mt: 2 }}>
                  Vous n'avez pas d'ami.
                </Typography>
            ) : (
                // Display the list of friends
                <List>
                  {friends.map((friend, index) => (
                      <ListItem key={index} sx={{ display: 'flex', justifyContent: 'space-between' }}>
                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                          <Avatar
                              alt={friend.userId.userId === userId ? friend.userId1.pseudo : friend.userId.pseudo}
                              src={
                                friend.userId.userId === userId
                                    ? friend.userId1.avatar === 'N/A'
                                        ? '/images/avatar-default.webp'
                                        : friend.userId1.avatar
                                    : friend.userId.avatar === 'N/A'
                                        ? '/images/avatar-default.webp'
                                        : friend.userId.avatar
                              }
                              sx={{ width: 50, height: 50, mr: 2 }}
                          />
                          <ListItemText
                              primary={friend.userId.userId === userId ? friend.userId1.pseudo : friend.userId.pseudo}
                          />
                        </Box>
                        <Button
                            variant="contained"
                            color="error"
                            onClick={() =>
                                handleRemoveFriend(friend.userId.userId === userId ? friend.userId1.userId : friend.userId.userId)
                            }
                        >
                          Supprimer
                        </Button>
                      </ListItem>
                  ))}
                </List>
            )}
          </CardContent>
        </Card>
      </Box>
  );
};

export default FriendList;