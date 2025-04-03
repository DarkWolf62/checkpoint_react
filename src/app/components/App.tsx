import { Routes, Route, Navigate } from "react-router-dom";
import {LoginForm} from "./LoginForm";
import { Home } from "./Home";
import { NotificationsProvider } from '@toolpad/core/useNotifications'; // Import de NotificationsProvider

function App() {
    return (
        <NotificationsProvider>
            <Routes>
                <Route path="/" element={<Navigate to="/login" replace />} />
                <Route path="/login" element={<LoginForm />} />
                <Route path="/home" element={<Home />} />
            </Routes>
        </NotificationsProvider>
    );
}

export default App;
