// components/ListCard.tsx
import React from 'react';
import { Card, CardContent, Typography } from '@mui/material';
import { ListCardProps } from './ListCardProps';

// Define the ListCard functional component
const ListCard: React.FC<ListCardProps> = ({ title, children }) => (
  <Card sx={{ mb: 2 }}> {/* Card component with margin-bottom styling */}
    <CardContent> {/* CardContent component to hold the card's content */}
      <Typography variant="h6">{title}</Typography> {/* Display the title with h6 variant */}
      {children} {/* Render the children content */}
    </CardContent>
  </Card>
);

export default ListCard;