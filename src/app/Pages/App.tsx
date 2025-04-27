import { Routes, Route, Navigate } from "react-router-dom";
import { LoginForm } from "./LoginForm";
import { Home } from "./Home";
import { NotificationsProvider } from '@toolpad/core/useNotifications';
import Register from "./Register/Register";
import { CreatePost } from "./Posts/CreatePost";
import { UpdateProfile } from "./UpdateProfile";
import { FriendRequests } from "./FriendRequests";
import { Header } from "./Header";
import Profile from "./Profile";
import { UpdatePost } from "./Posts/UpdatePost";
import UserProfile from "./UserProfile";
import { useState, useEffect } from "react";
import authService from "../services/AuthService";
import { fetchUserInfoAtom } from "../Stores/UserConnectedStore";
import { useAtom } from "jotai";

// Main App component
function App() {
    // State to track if the user is authenticated
    const [isAuthenticated, setIsAuthenticated] = useState(!!authService.getToken());
    // Atom to fetch user information
    const [, fetchUserCon] = useAtom(fetchUserInfoAtom);

    // Effect to check authentication status and fetch user information
    useEffect(() => {
        const checkAuthAndFetchUser = async () => {
            // Check if the token is valid
            const isValidToken = authService.isTokenValid();
            // Update authentication state
            setIsAuthenticated(isValidToken);
            // If token is valid, fetch user information
            if (isValidToken) {
                await fetchUserCon();
            }
        }
        checkAuthAndFetchUser()
    }, [fetchUserCon]);

    return (
        // Provider for notifications
        <NotificationsProvider>
            {/* Header component */}
            <Header />
            {/* Define routes */}
            <Routes>
                {/* Redirect to home or login based on authentication status */}
                <Route path="/" element={<Navigate to={isAuthenticated ? "/home" : "/login"} replace />} />

                {/* Protected routes */}
                <Route path="/home" element={isAuthenticated ? <Home /> : <Navigate to="/login" replace />} />
                <Route path="/create-post" element={isAuthenticated ? <CreatePost /> : <Navigate to="/login" replace />} />
                <Route path="/update-profile" element={isAuthenticated ? <UpdateProfile /> : <Navigate to="/login" replace />} />
                <Route path="/friend-requests" element={isAuthenticated ? <FriendRequests /> : <Navigate to="/login" replace />} />
                <Route path="/update-post/:id" element={isAuthenticated ? <UpdatePost /> : <Navigate to="/login" replace />} />

                {/* Public routes */}
                <Route path="/login" element={isAuthenticated ? <Navigate to="/home" replace /> : <LoginForm onLogin={() => setIsAuthenticated(true)} />} />
                <Route path="/register" element={isAuthenticated ? <Navigate to="/login" replace /> : <Register />} />
                <Route path="/profile" element={isAuthenticated ? <Profile /> : <Navigate to="/login" replace />} />
                <Route path="/user/:id" element={isAuthenticated ? <UserProfile /> : <Navigate to="/login" replace />} />

                {/* Catch-all route */}
                <Route path="*" element={<Navigate to={isAuthenticated ? "/home" : "/login"} replace />} />
            </Routes>
        </NotificationsProvider>
    );
}

export default App;