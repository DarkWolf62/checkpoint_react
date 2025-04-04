import { useState, useEffect } from "react";
import axios from "axios";
import { Card, CardHeader, CardContent, Typography, Avatar } from "@mui/material";
import { Post } from "../../../interfaces/Post";

const AllPosts = () => {
    const [posts, setPosts] = useState<Post[]>([]);
    const [authors, setAuthors] = useState<Record<string, string>>({});  // Pour stocker le pseudo par userId

    useEffect(() => {
        const fetchPosts = async () => {
            try {
                const token = localStorage.getItem("authToken");

                const response = await axios.get("http://localhost:8080/post", {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                });

                const sortedPosts = response.data.sort(
                    (a: Post, b: Post) => new Date(b.publishedDate).getTime() - new Date(a.publishedDate).getTime()
                );

                // Récupération des userIds à partir des posts
                const userIds = sortedPosts.reduce((acc: string[], post: Post) => {
                    if (!acc.includes(post.author.userId)) {
                        acc.push(post.author.userId);
                    }
                    return acc;
                }, []);

                // Requête pour récupérer les informations des utilisateurs
                const usersResponse = await Promise.all(
                    userIds.map((userId: string) =>
                        axios.get(`http://localhost:8080/user/${userId}`, {
                            headers: {
                                Authorization: `Bearer ${token}`,
                            },
                        })
                    )
                );

                // Enregistrer les pseudos dans un objet pour accéder facilement par userId
                const authorPseudos: Record<string, string> = {};
                usersResponse.forEach((res) => {
                    const user = res.data;
                    authorPseudos[user.userId] = user.pseudo;  // Utiliser 'pseudo' au lieu de 'email'
                });

                setAuthors(authorPseudos);
                setPosts(sortedPosts);

            } catch (error) {
                console.error("Erreur lors de la récupération des posts", error);
            }
        };

        fetchPosts();
    }, []);

    return (
        <div style={{ maxWidth: "600px", margin: "20px auto" }}>
            {posts.map((post) => (
                <Card key={post.postId} sx={{ mb: 2, backgroundColor: "#333333"}}>
                    <CardHeader
                        avatar={<Avatar src={post.author.avatar} alt={authors[post.author.userId] || 'Auteur'} />}
                        title={authors[post.author.userId] || 'Auteur'}
                        subheader={new Date(post.publishedDate).toLocaleString()}
                    />
                    <CardContent>
                        <Typography variant="body1">{post.content}</Typography>
                        {post.hashtag && (
                            <Typography variant="body2" color="textSecondary" style={{ marginTop: "8px" }}>
                                {post.hashtag} {/* Affiche les hashtags */}
                            </Typography>
                        )}
                        {post.image && (
                            <img
                                src={post.image}
                                alt="Post"
                                style={{ width: "100%", marginTop: "10px", borderRadius: "10px" }}
                            />
                        )}
                    </CardContent>
                </Card>
            ))}
        </div>
    );
};

export default AllPosts;
