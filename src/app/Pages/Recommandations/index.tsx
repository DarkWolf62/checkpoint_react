import { Box, Typography, Avatar } from "@mui/material";
import React, { useEffect, useState } from "react";
import authService from "../../services/AuthService";
import recommendationService from "../../services/recommendationService";
import { useAtom } from "jotai";
import { userConnected } from "../../Stores/UserConnectedStore";

/**
 * Component to display user recommendations.
 *
 * This component fetches and displays a list of recommended users for the logged-in user.
 * It retrieves the current user's ID and then fetches recommendations from the backend.
 *
 * @returns {JSX.Element} The rendered Recommandations component.
 */
export const Recommandations: React.FC = () => {
    // State to store the list of recommended users
    const [recommendations, setRecommendations] = useState<any[]>([]);
    // State to store the current user's ID
    const [userId, setUserId] = useState<string | null>(null);
    const [userCon] = useAtom(userConnected);
    

    /**
     * Fetches the current user's ID on component mount.
     *
     * This function retrieves the user's ID from the backend using the authentication token.
     */
    useEffect(() => {
        const fetchUserId = async () => {
            try {
                if (!authService.getToken()) {
                    throw new Error("No auth token found");
                }
                const response = userCon;
                setUserId(response?.userId ?? "");
            } catch (error) {
                console.error("Error fetching user ID:", error);
            }
        };

        fetchUserId();
    });

    /**
     * Fetches the list of recommended users for the current user.
     *
     * This function retrieves recommendations from the backend using the user's ID and authentication token.
     */
    useEffect(() => {
        const fetchRecommendations = async () => {
            try {
                if (!authService.getToken() || !userId) {
                    throw new Error("No auth token or user ID found");
                }

                const response = await recommendationService.user(userId);
                setRecommendations(response);

            } catch (error) {
                console.error("Error fetching recommendations:", error);
            }
        };

        if (userId) {
            fetchRecommendations();
        }
    }, [userId]);

    return (
        <Box
            sx={{
                backgroundColor: "background.paper",
                padding: 3,
                borderRadius: 2,
                boxShadow: 3,
                width: "100%",
                maxWidth: 500,
                textAlign: "center",
                mt: 4,
            }}
        >
            <Typography variant="h4" sx={{ mb: 2 }}>
                Recommandations
            </Typography>
            {recommendations.length === 0 ? (
                <Typography variant="body1" sx={{ mt: 2 }}>
                    Aucune recommendation pour le moment
                </Typography>
            ) : (
                recommendations.map((user) => (
                    <Box
                        key={user.userId}
                        sx={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            mt: 2,
                            padding: 1,
                            border: "1px solid #444",
                            borderRadius: 2,
                        }}
                    >
                        <Box sx={{ display: "flex", alignItems: "center" }}>
                            <Avatar
                                alt={user.pseudo}
                                src={user.avatar === "N/A" ? "/images/avatar-default.webp" : user.avatar}
                                sx={{ width: 50, height: 50, mr: 2 }}
                            />
                            <Typography variant="body1">{user.pseudo}</Typography>
                        </Box>
                    </Box>
                ))
            )}
        </Box>
    );
};