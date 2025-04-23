import { Routes, Route, Navigate } from "react-router-dom";
import { LoginForm } from "./LoginForm";
import { Home } from "./Home";
import { NotificationsProvider } from '@toolpad/core/useNotifications';
import Register from "./Register/Register";
import { CreatePost } from "./Posts/CreatePost";
import {UpdateProfile} from "./UpdateProfile";
import {FriendRequests} from "./FriendRequests";
import { Header } from "./Header";
import Profile from "./Profile";
import {UpdatePost} from "./Posts/UpdatePost";
import UserProfile from "./UserProfile";

function App() {
    const isAuthenticated = !!localStorage.getItem("authToken");

    return (
        <NotificationsProvider>
            <Header/>
            <Routes>
                <Route path="/" element={<Navigate to={isAuthenticated ? "/home" : "/login"} replace />} />

                <Route path="/home" element={isAuthenticated ? <Home /> : <Navigate to="/login" replace />} />
                <Route path="/create-post" element={isAuthenticated ? <CreatePost /> : <Navigate to="/login" replace />} />
                <Route path="/update-profile" element={isAuthenticated ? <UpdateProfile /> : <Navigate to="/login" replace />} />
                <Route path="/friend-requests" element={isAuthenticated ? <FriendRequests /> : <Navigate to="/login" replace />} />
                <Route path="/update-post/:id" element={isAuthenticated ? <UpdatePost /> : <Navigate to="/login" replace />} />

                <Route path="/login" element={isAuthenticated ? <Navigate to="/home" replace /> : <LoginForm />} />
                <Route path="/register" element={isAuthenticated ? <Navigate to="/home" replace /> : <Register />} />
                <Route path="/profile" element={isAuthenticated ? <Profile /> :<Navigate to="/login" replace /> } />
                <Route path="/user/:id" element={isAuthenticated ? <UserProfile /> : <Navigate to="login" replace />} />

                <Route path="*" element={<Navigate to={isAuthenticated ? "/home" : "/login"} replace />} />
            </Routes>
        </NotificationsProvider>
    );
}

export default App;
