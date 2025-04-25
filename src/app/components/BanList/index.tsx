import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Box, Typography, Card, CardContent, List, ListItem, ListItemText, Avatar, Button } from '@mui/material';
import { Ban } from "../../interfaces/Ban";
import { BanListProps } from "../../interfaces/BanListProps";

/**
 * Component to display a list of users banned by a specific user.
 *
 * @param {BanListProps} props - The props for the component.
 * @param {string} props.userId - The ID of the user whose bans are being displayed.
 * @returns {JSX.Element} The rendered BanList component.
 */
const BanList: React.FC<BanListProps> = ({ userId }) => {
  // State to store the list of bans
  const [bans, setBans] = useState<Ban[]>([]);

  /**
   * Fetches the list of bans for the given user from the API.
   * Filters the bans to only include those initiated by the current user.
   */
  useEffect(() => {
    const fetchBans = async () => {
      try {
        const token = localStorage.getItem('authToken'); // Retrieve the authentication token
        const response = await axios.get<Ban[]>(`http://localhost:8080/ban`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const userBans = response.data.filter((ban) => ban.userSource.userId === userId);
        setBans(userBans);
      } catch (error) {
        console.error('Erreur lors de la récupération de la liste des bannissements:', error);
      }
    };

    fetchBans();
  }, [userId]);

  /**
   * Handles the removal of a ban for a specific user.
   *
   * @param {string} targetId - The ID of the ban to be removed.
   */
  const handleRemoveBan = async (targetId: string) => {
    try {
      await axios.delete(`http://localhost:8080/ban/${targetId}`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('authToken')}`,
        },
      });
      setBans((prev) => prev.filter((ban) => ban.banId !== targetId)); // Update the state to remove the ban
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
                // Display a message if no bans are present
                <Typography variant="body1" color="textSecondary" sx={{ mt: 2 }}>
                  Aucun utilisateur n'est banni pour le moment.
                </Typography>
            ) : (
                // Render the list of bans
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