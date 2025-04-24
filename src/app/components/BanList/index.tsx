import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Box, Typography, Card, CardContent, List, ListItem, ListItemText, Avatar, Button } from '@mui/material';

interface Ban {
  userSource: { userId: string; pseudo: string; avatar: string };
  userBan: { userId: string; pseudo: string; avatar: string };
  banId: string;}

interface BanListProps {
  userId: string;
}

const BanList: React.FC<BanListProps> = ({ userId }) => {
  const [bans, setBans] = useState<Ban[]>([]);

  useEffect(() => {
    const fetchBans = async () => {
      try {
        const token = localStorage.getItem('authToken');
        const response = await axios.get<Ban[]>(`http://localhost:8080/ban`,
            {headers:{Authorization: `Bearer ${token}`}});
        const userBans = response.data.filter((ban) => ban.userSource.userId === userId);
        setBans(userBans);
      } catch (error) {
        console.error('Erreur lors de la récupération de la liste des bannissements:', error);
      }
    };

    fetchBans();
  }, [userId]);

  const handleRemoveBan = async (targetId: string) => {
    try {
      await axios.delete(`http://localhost:8080/ban/${targetId}`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('authToken')}`,
        },
      });
      setBans((prev) => prev.filter((ban) => ban.banId !== targetId));
    } catch (error) {
      console.error('Erreur lors de la suppression du bannissement:', error);
    }
  };

    return (
        <Box>
            <Card>
                <CardContent>
                    <Typography variant="h6">Liste des bannissements</Typography>
                    {bans.length === 0 ? (
                        <Typography variant="body1" color="textSecondary" sx={{ mt: 2 }}>
                            Aucun utilisateur n'est banni pour le moment.
                        </Typography>
                    ) : (
                        <List>
                            {bans.map((ban, index) => (
                                <ListItem key={index} sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                        <Avatar
                                            alt={ban.userBan.pseudo}
                                            src={
                                                ban.userBan.avatar === 'N/A'
                                                    ? '/images/avatar-default.webp'
                                                    : ban.userBan.avatar
                                            }
                                            sx={{ width: 50, height: 50, mr: 2 }}
                                        />
                                        <ListItemText
                                            primary={ban.userBan.pseudo}
                                        />
                                    </Box>
                                    <Button
                                        variant="contained"
                                        color="error"
                                        onClick={() => handleRemoveBan(ban.banId)}
                                    >
                                        Débloquer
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

export default BanList;