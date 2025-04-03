import {Routes, Route, Navigate} from "react-router-dom";
import LoginForm from "./LoginForm";

function App() {

    return (
        <>
            <Routes>
                <Route path="/" element={<Navigate to="/login" replace />} />
                <Route path="/login" element={<LoginForm></LoginForm>} />
            </Routes>
        </>
    )
}

export default App