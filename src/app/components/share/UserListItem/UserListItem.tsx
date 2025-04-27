// components/UserListItem.tsx
import React from 'react';
import { ListItem, Box, Avatar, ListItemText, Button } from '@mui/material';
import { UserListItemProps } from './UserListItemProps';


// UserListItem component
const UserListItem: React.FC<UserListItemProps> = ({
  avatar,
  name,
  primaryLabel,
  onPrimaryAction,
  secondaryLabel,
  onSecondaryAction,
}) => (
  <ListItem sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
    <Box sx={{ display: 'flex', alignItems: 'center' }}>
      <Avatar
        src={avatar === 'N/A' ? '/images/avatar-default.webp' : avatar}
        alt={name}
        sx={{ width: 50, height: 50, mr: 2 }}
      />
      <ListItemText primary={name} />
    </Box>
    <Box sx={{ display: 'flex', gap: 1 }}>
      {secondaryLabel && onSecondaryAction && (
        <Button variant="contained" color="primary" onClick={onSecondaryAction} sx={{
          backgroundColor: 'red',
          color: 'white',
          '&:hover': {
            backgroundColor: 'darkred',
          },
        }}>
          {secondaryLabel}
        </Button>
      )}
      <Button
        variant="contained"
        color={primaryLabel === 'Supprimer' || primaryLabel === 'Annuler' ? 'error' : 'primary'}
        onClick={onPrimaryAction}
      >
        {primaryLabel}
      </Button>
    </Box>
  </ListItem>
);

export default UserListItem;