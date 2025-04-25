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
import React, { useState, useEffect } from "react";

/**
 * Main application component.
 *
 * This component defines the structure of the application, including routes, authentication handling,
 * and the global notifications provider. It ensures that users are redirected based on their authentication status.
 *
 * @returns {JSX.Element} The rendered App component.
 */
function App() {
    // State to track if the user is authenticated
    const [isAuthenticated, setIsAuthenticated] = useState(!!localStorage.getItem("authToken"));

    /**
     * Effect to handle changes in localStorage for authentication.
     *
     * This effect listens for changes to the `authToken` in localStorage and updates the authentication state accordingly.
     */
    useEffect(() => {
        const handleStorageChange = () => {
            setIsAuthenticated(!!localStorage.getItem("authToken"));
        };

        window.addEventListener("storage", handleStorageChange);
        return () => window.removeEventListener("storage", handleStorageChange);
    }, []);

    return (
        <NotificationsProvider>
            <Header />
            <Routes>
                {/* Redirect to home or login based on authentication */}
                <Route path="/" element={<Navigate to={isAuthenticated ? "/home" : "/login"} replace />} />

                <Route path="/home" element={isAuthenticated ? <Home /> : <Navigate to="/login" replace />} />
                <Route path="/create-post" element={isAuthenticated ? <CreatePost /> : <Navigate to="/login" replace />} />
                <Route path="/update-profile" element={isAuthenticated ? <UpdateProfile /> : <Navigate to="/login" replace />} />
                <Route path="/friend-requests" element={isAuthenticated ? <FriendRequests /> : <Navigate to="/login" replace />} />
                <Route path="/update-post/:id" element={isAuthenticated ? <UpdatePost /> : <Navigate to="/login" replace />} />

                <Route path="/login" element={isAuthenticated ? <Navigate to="/home" replace /> : <LoginForm onLogin={() => setIsAuthenticated(true)} />} />
                <Route path="/register" element={isAuthenticated ? <Navigate to="/home" replace /> : <Register />} />
                <Route path="/profile" element={isAuthenticated ? <Profile /> : <Navigate to="/login" replace />} />
                <Route path="/user/:id" element={isAuthenticated ? <UserProfile /> : <Navigate to="/login" replace />} />

                {/* Fallback route */}
                <Route path="*" element={<Navigate to={isAuthenticated ? "/home" : "/login"} replace />} />
            </Routes>
        </NotificationsProvider>
    );
}

export default App;