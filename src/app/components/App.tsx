import { Routes, Route, Navigate } from "react-router-dom";
import {LoginForm} from "./LoginForm";
import { Home } from "./Home";
import { NotificationsProvider } from '@toolpad/core/useNotifications'; // Import de NotificationsProvider
import Register from "./Register/Register";
import {CreatePost} from "./Posts/CreatePost";

function App() {
    const isAuthenticated = localStorage.getItem("authToken");

    return (
        <NotificationsProvider>
            <Routes>
                <Route path="/" element={<Navigate to={isAuthenticated ? "/home" : "/login"} replace />} />
                <Route
                    path="/login"
                    element={isAuthenticated ? <Navigate to="/home" replace /> : <LoginForm />}
                />
                <Route
                    path="/register"
                    element={isAuthenticated ? <Navigate to="/home" replace /> : <Register />}
                />
                <Route path="/home" element={<Home />} />
                <Route
                    path="/create-post"
                    element={!isAuthenticated ? <Navigate to="/login" replace /> : <CreatePost />}
                    />
            </Routes>
        </NotificationsProvider>
    );
}

export default App;
