// components/BanList.tsx
import React, { useEffect, useState } from 'react';
import { List, Typography } from '@mui/material';
import banService from '../../services/BanService';
import { BanListProps } from './BanListProps';
import ListCard from '../../components/share/ListCard/ListCard';
import UserListItem from '../../components/share/UserListItem/UserListItem';

/**
 * Component to display a list of users banned by a specific user.
 *
 * @param {BanListProps} props - The props for the component.
 * @param {string} props.userId - The ID of the user whose bans are being displayed.
 * @returns {JSX.Element} The rendered BanList component.
 */
const BanList: React.FC<BanListProps> = ({ userId }) => {
  // State to store the list of bans
  const [bans, setBans] = useState<any[]>([]);

  /**
   * Fetches the list of bans for the given user from the API.
   * Filters the bans to only include those initiated by the current user.
   */
  useEffect(() => {
    const fetchBans = async () => {
      try {
        const data = await banService.getAllBans();
        const userBans = data.filter(b => b.userSource.userId === userId);
        setBans(userBans);
      } catch (err) {
        console.error('Erreur lors du fetch des bans :', err);
      }
    };

    fetchBans();
  }, [userId]);

  /**
   * Handles the removal of a ban for a specific user.
   *
   * @param {string} banId - The ID of the ban to be removed.
   */
  const handleUnban = (banId: string) => async () => {
    await banService.deleteBan(banId)
    setBans(prev => prev.filter(b => b.banId !== banId));
  };

  return (
    <ListCard title="Liste des bannissements">
      {bans.length === 0 ? (
        <Typography variant="body1" color="textSecondary" sx={{ mt: 2 }}>
          Aucun utilisateur n'est banni pour le moment.
        </Typography>
      ) : (
        <List>
          {bans.map((b, i) => (
            <UserListItem
              key={i}
              avatar={b.userBan.avatar}
              name={b.userBan.pseudo}
              primaryLabel="Débloquer"
              onPrimaryAction={handleUnban(b.banId)}
            />
          ))}
        </List>
      )}
    </ListCard>
  );
};

export default BanList;