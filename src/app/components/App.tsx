import {Routes, Route, Navigate} from "react-router-dom";
import LoginForm from "./LoginForm";
import {Home} from "./Home";
import Register from "./Register/Register";

function App() {

    return (
        <>
            <Routes>
                <Route path="/" element={<Navigate to="/login" replace />} />
                <Route path="/login" element={<LoginForm></LoginForm>} />
                <Route path="/home" element={<Home></Home>} />
                <Route path="/register" element={<Register />} />
            </Routes>
        </>
    )
}

export default App