import { Box, Typography, Avatar } from "@mui/material";
import React, { useEffect, useState } from "react";
import axios from "axios";

export const Recommandations: React.FC = () => {
    const [recommendations, setRecommendations] = useState<any[]>([]);
    const [userId, setUserId] = useState<string | null>(null);

    useEffect(() => {
        const fetchUserId = async () => {
            try {
                const token = localStorage.getItem("authToken");
                if (!token) {
                    throw new Error("No auth token found");
                }

                const response = await axios.get("http://localhost:8080/user/me", {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                });

                setUserId(response.data.id);
            } catch (error) {
                console.error("Error fetching user ID:", error);
            }
        };

        fetchUserId();
    }, []);

    useEffect(() => {
        const fetchRecommendations = async () => {
            try {
                const token = localStorage.getItem("authToken");
                if (!token || !userId) {
                    throw new Error("No auth token or user ID found");
                }

                const response = await axios.get(`http://localhost:8080/recommendationUser`, {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                    params: {
                        userId, // Pass the user ID as a query parameter
                    },
                });

                setRecommendations(response.data);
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