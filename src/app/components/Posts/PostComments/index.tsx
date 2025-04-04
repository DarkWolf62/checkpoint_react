import {Comment} from "../../../interfaces/Comment";
import {PostCommentsProps} from "../../../interfaces/PostCommentsProps";
import {useEffect, useState} from "react";
import axios from "axios";

const PostComments: React.FC<PostCommentsProps> = ({ postId }) => {
    const [comments, setComments] = useState<Comment[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchComments = async () => {
            try {
                // Récupère tous les commentaires
                const response = await axios.get("http://localhost:8080/comments");

                const filteredComments = response.data
                    .filter((comment: Comment) => comment.postId === postId)
                    .slice(-2) // On prend les 2 derniers commentaires

                setComments(filteredComments);
            } catch (error) {
                console.error("Erreur lors de la récupération des commentaires :", error);
            } finally {
                setLoading(false);
            }
        };

        fetchComments();
    }, [postId]);

    if (loading) return <p>Chargement des commentaires...</p>;
    if (comments.length === 0) return <p>Aucun commentaire pour le moment.</p>;

    return (
        <div className="mt-2 bg-gray-100 p-2 rounded-lg">
            {comments.map((comment) => (
                <div key={comment.id} className="border-b pb-2 last:border-none">
                    <p className="text-sm font-semibold">Utilisateur {comment.writerId}</p>
                    <p className="text-gray-700">{comment.content}</p>
                </div>
            ))}
        </div>
    );
};

export default PostComments;