import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Box, Typography, Card, CardContent, List, ListItem, ListItemText, Avatar, Button } from '@mui/material';

interface Friend {
  userId: { userId: string; pseudo: string; avatar: string };
  userId1: { userId: string; pseudo: string; avatar: string };
  accepted: boolean;
}

interface FriendListProps {
  userId: string;
}

const FriendList: React.FC<FriendListProps> = ({ userId }) => {
  const [friends, setFriends] = useState<Friend[]>([]);

  useEffect(() => {
    const fetchFriends = async () => {
      try {
        const response = await axios.get<Friend[]>(`http://localhost:8080/friends/user/${userId}`);
        const acceptedFriends = response.data.filter((friend) => friend.accepted === true);
        setFriends(acceptedFriends);
      } catch (error) {
        console.error('Erreur lors de la récupération de la liste d’amis:', error);
      }
    };

    fetchFriends();
  }, [userId]);

  const handleRemoveFriend = async (friendId: string) => {
    try {
      await axios.delete(`http://localhost:8080/friends/deleteFriend`, {
        data: {
          userId: userId,
          userId1: friendId,
        },
      });
      setFriends((prev) => prev.filter((friend) => friend.userId.userId !== friendId && friend.userId1.userId !== friendId));
    } catch (error) {
      console.error('Erreur lors de la suppression de l’ami:', error);
    }
  };

  return (
    <Box>
      <Card>
        <CardContent>
          <Typography variant="h6">Liste d'amis</Typography>
          {friends.length === 0 ? (
            <Typography variant="body1" color="textSecondary" sx={{ mt: 2 }}>
              Vous n'avez aucun ami pour le moment.
            </Typography>
          ) : (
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