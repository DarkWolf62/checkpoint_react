// File: src/components/PostActions.tsx
import React, { useCallback, useEffect, useState } from "react";
import { Box, IconButton, Typography } from "@mui/material";
import ThumbUpIcon from "@mui/icons-material/ThumbUp";
import ThumbDownIcon from "@mui/icons-material/ThumbDown";
import likeService from "../../../services/LikeService";
import { useNotifications } from "@toolpad/core";
import { useAtom } from "jotai";
import { userConnected } from "../../../Stores/UserConnectedStore";
import { PostActionsProps } from "./PostActionsProps";

// PostActions component
export const PostActions: React.FC<PostActionsProps> = ({ postId }) => {
  // State to store the user ID
  const [userId, setUserId] = useState<string | null>(null);
  // State to store the like count
  const [likeCount, setLikeCount] = useState(0);
  // Hook to show notifications
  const notifications = useNotifications();
  // Atom to get the connected user information
  const [userCon] = useAtom(userConnected);

  // Function to fetch the like count for the post
  const fetchLike = useCallback(async () => {
    const likesCountResponses = await likeService.countLikesByPostId(postId);
    setLikeCount(likesCountResponses);
  }, [postId]);

  // Effect to set the user ID and fetch the like count when the userCon changes
   useEffect(() => {
    setUserId(userCon?.userId ?? "");
    fetchLike();
    }, [fetchLike, userCon?.userId]);

  // Function to handle the like action
  const handleLike = async (e: { stopPropagation: () => void }) => {
    e.stopPropagation();
    if (!userId) return;
    try {
      await likeService.likePost({ postId: postId, userId: userId });
      notifications.show("Post liké!", { severity: "success" });
      setLikeCount((prev) => prev + 1);
    } catch (err: any) {
      if (err.response?.status === 409)
        notifications.show("Déjà liké", { severity: "warning" });
    }
  };
  
  // Function to handle the dislike action
  const handleDislike = async (e: { stopPropagation: () => void }) => {
    e.stopPropagation();
    if (!userId) return;
    try {
      await likeService.deletePostByUserId(postId, userId);
      notifications.show("Post disliké!", { severity: "success" });
      setLikeCount((prev) => Math.max(prev - 1, 0));
    } catch {
      notifications.show("Pas de like préalable", { severity: "warning" });
    }
  };

  // Render the component
  return (
  <Box display="flex" alignItems="center" gap={1}>
    <IconButton onClick={handleLike} color="primary">
      <ThumbUpIcon style={{ color: "#5579e6" }} />
    </IconButton>
    <IconButton onClick={handleDislike} color="secondary">
      <ThumbDownIcon style={{ color: "#f54747" }} />
    </IconButton>
    <Typography variant="body2" color="textSecondary">
      {likeCount} {likeCount === 1 ? "like" : "likes"}
    </Typography>
  </Box>
  );
};
