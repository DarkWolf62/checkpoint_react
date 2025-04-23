import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Box, Typography, Card, CardContent, Button, List, ListItem, ListItemText, Avatar } from '@mui/material';

interface FriendRequest {
  id: string;
  userId: { userId: string; pseudo: string; avatar: string };
  userId1: { userId: string; pseudo: string; avatar: string };
  accepted: boolean;
}

interface FriendRequestsListProps {
  userId: string;
}

const FriendRequestsList: React.FC<FriendRequestsListProps> = ({ userId }) => {
  const [sentRequests, setSentRequests] = useState<FriendRequest[]>([]);
  const [receivedRequests, setReceivedRequests] = useState<FriendRequest[]>([]);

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

        const sent = requests.filter(
          (request) => request.userId.userId === userId && !request.accepted
        );
        const received = requests.filter(
          (request) => request.userId1.userId === userId && !request.accepted
        );

        setSentRequests(sent);
        setReceivedRequests(received);
      } catch (error) {
        console.error('Erreur lors de la récupération des demandes d’amis:', error);
      }
    };

    fetchFriendRequests();
  }, [userId]);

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
      console.error('Erreur lors de l’acceptation de la demande:', error);
    }
  };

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
      console.error('Erreur lors du refus de la demande:', error);
    }
  };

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
      console.error('Erreur lors de l’annulation de la demande:', error);
    }
  };

  return (
    <Box>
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