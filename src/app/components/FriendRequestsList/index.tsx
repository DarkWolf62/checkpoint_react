import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Box, Typography, Card, CardContent, Button, List, ListItem, ListItemText, Avatar } from '@mui/material';

/**
 * Interface representing a friend request.
 *
 * @property {string} id - The unique identifier of the friend request.
 * @property {Object} userId - Information about the user who sent the request.
 * @property {string} userId.userId - The ID of the user who sent the request.
 * @property {string} userId.pseudo - The username of the user who sent the request.
 * @property {string} userId.avatar - The avatar URL of the user who sent the request.
 * @property {Object} userId1 - Information about the user who received the request.
 * @property {string} userId1.userId - The ID of the user who received the request.
 * @property {string} userId1.pseudo - The username of the user who received the request.
 * @property {string} userId1.avatar - The avatar URL of the user who received the request.
 * @property {boolean} accepted - Indicates whether the friend request has been accepted.
 */
interface FriendRequest {
  id: string;
  userId: { userId: string; pseudo: string; avatar: string };
  userId1: { userId: string; pseudo: string; avatar: string };
  accepted: boolean;
}

/**
 * Props for the FriendRequestsList component.
 *
 * @property {string} userId - The ID of the current user.
 */
interface FriendRequestsListProps {
  userId: string;
}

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
  const [sentRequests, setSentRequests] = useState<FriendRequest[]>([]);
  // State to store the list of received friend requests
  const [receivedRequests, setReceivedRequests] = useState<FriendRequest[]>([]);

  /**
   * Fetches the friend requests for the current user when the component mounts or the userId changes.
   * This groups the requests into sent and received categories.
   */
  useEffect(() => {
    const token = localStorage.getItem('authToken');

    const fetchFriendRequests = async () => {
      try {
        const response = await axios.get<FriendRequest[]>(`http://localhost:8080/friends/user/${userId}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        const requests = response.data;

        // Filter sent and received requests
        const sent = requests.filter(
            (request) => request.userId.userId === userId && !request.accepted
        );
        const received = requests.filter(
            (request) => request.userId1.userId === userId && !request.accepted
        );

        setSentRequests(sent);
        setReceivedRequests(received);
      } catch (error) {
        console.error('Error fetching friend requests:', error);
      }
    };

    fetchFriendRequests();
  }, [userId]);

  /**
   * Handles accepting a received friend request.
   * Updates the request status in the backend and removes it from the received requests list.
   *
   * @param {string} requestId - The ID of the user who sent the friend request.
   */
  const handleAccept = async (requestId: string) => {
    const token = localStorage.getItem('authToken');
    try {
      await axios.put(
          `http://localhost:8080/friends/accept`,
          {
            userId: requestId,
            userId1: userId,
            accepted: true,
          },
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
      );
      setReceivedRequests((prev) => prev.filter((req) => req.userId.userId !== requestId));
    } catch (error) {
      console.error('Error accepting the friend request:', error);
    }
  };

  /**
   * Handles rejecting a received friend request.
   * Deletes the request from the backend and removes it from the received requests list.
   *
   * @param {string} requestId - The ID of the user who sent the friend request.
   */
  const handleReject = async (requestId: string) => {
    const token = localStorage.getItem('authToken');
    try {
      await axios.delete(`http://localhost:8080/friends/reject`, {
        data: {
          userId: requestId,
          userId1: userId,
          accepted: false,
        },
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      setReceivedRequests((prev) => prev.filter((req) => req.userId.userId !== requestId));
    } catch (error) {
      console.error('Error rejecting the friend request:', error);
    }
  };

  /**
   * Handles canceling a sent friend request.
   * Deletes the request from the backend and removes it from the sent requests list.
   *
   * @param {string} requestId - The ID of the user to whom the friend request was sent.
   */
  const handleCancel = async (requestId: string) => {
    const token = localStorage.getItem('authToken');
    try {
      await axios.delete(`http://localhost:8080/friends/reject`, {
        data: {
          userId: userId,
          userId1: requestId,
          accepted: false,
        },
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      setSentRequests((prev) => prev.filter((req) => req.userId1.userId !== requestId));
    } catch (error) {
      console.error('Error canceling the friend request:', error);
    }
  };

  return (
      <Box>
        {/* Sent Requests Section */}
        <Card sx={{ mb: 2 }}>
          <CardContent>
            <Typography variant="h6">Demandes envoyées</Typography>
            <List>
              {sentRequests.map((request, index) => (
                  <ListItem key={index} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                      <Avatar
                          alt={request.userId1.pseudo}
                          src={request.userId1.avatar === 'N/A' ? '/images/avatar-default.webp' : request.userId1.avatar}
                          sx={{ width: 50, height: 50, mr: 2 }}
                      />
                      <ListItemText primary={`${request.userId1.pseudo}`} />
                    </Box>
                    <Button variant="contained" color="error" onClick={() => handleCancel(request.userId1.userId)}>
                      Annuler
                    </Button>
                  </ListItem>
              ))}
            </List>
          </CardContent>
        </Card>

        {/* Received Requests Section */}
        <Card>
          <CardContent>
            <Typography variant="h6">Demandes reçues</Typography>
            <List>
              {receivedRequests.map((request, index) => (
                  <ListItem key={index} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                      <Avatar
                          alt={request.userId.pseudo}
                          src={request.userId.avatar === 'N/A' ? '/images/avatar-default.webp' : request.userId.avatar}
                          sx={{ width: 50, height: 50, mr: 2 }}
                      />
                      <ListItemText primary={`${request.userId.pseudo}`} />
                    </Box>
                    <Box sx={{ display: 'flex', gap: 1 }}>
                      <Button
                          variant="contained"
                          color="primary"
                          onClick={() => handleAccept(request.userId.userId)}
                      >
                        Accepter
                      </Button>
                      <Button
                          variant="contained"
                          color="error"
                          onClick={() => handleReject(request.userId.userId)}
                      >
                        Refuser
                      </Button>
                    </Box>
                  </ListItem>
              ))}
            </List>
          </CardContent>
        </Card>
      </Box>
  );
};

export default FriendRequestsList;