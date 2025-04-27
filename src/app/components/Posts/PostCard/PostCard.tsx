import React from "react";
import { Card, CardHeader, CardContent, Typography, Avatar, IconButton } from "@mui/material";
import MoreVertIcon from '@mui/icons-material/MoreVert';
import { PostActions } from "../PostActions/PostActions";
import { PostCardProps } from "./PostCardPost";

// PostCard component definition
export const PostCard: React.FC<PostCardProps> = ({
  avatarUrl,
  authorName,
  publishedDate,
  content,
  hashtag,
  image,
  onAvatarClick,
  handleMenuOpen,
  menu,
  children,
  isHovered = false, // Default to false
  postId
}) => (
  <Card 
    sx={{ 
      maxWidth: 600, 
      margin: "20px auto", 
      backgroundColor: isHovered ? "#252525" : "#333333", // Darker background when hovered
      transition: "background-color 0.3s ease"
    }}
  >
    <CardHeader
      avatar={
        <Avatar
          src={avatarUrl}
          alt={authorName}
          onClick={onAvatarClick}
          sx={{ cursor: onAvatarClick ? "pointer" : "default" }}
        />
      }
      action={
        handleMenuOpen && (
          <IconButton onClick={handleMenuOpen}>
            <MoreVertIcon />
          </IconButton>
        )
      }
      title={authorName}
      subheader={new Date(publishedDate).toLocaleString()}
    />
    <CardContent>
      <Typography variant="body1">{content}</Typography>
      {hashtag && (
        <Typography variant="body2" color="textSecondary" sx={{ mt: 1 }}>
          {hashtag}
        </Typography>
      )}
      {image && (
        <img
          src={image}
          alt="Post"
          style={{ width: "100%", marginTop: 10, borderRadius: 10, objectFit: "contain", maxHeight: 300 }}
        />
      )}
    </CardContent>
    <CardContent>
      <PostActions postId={postId} />
      {children} {/* Render comments */}
    </CardContent>
    {menu}
  </Card>
);