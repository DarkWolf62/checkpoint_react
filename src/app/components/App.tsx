import {Routes, Route, Navigate} from "react-router-dom";
import LoginForm from "./LoginForm";
import {Home} from "./Home";

function App() {

    return (
        <>
            <Routes>
                <Route path="/" element={<Navigate to="/login" replace />} />
                <Route path="/login" element={<LoginForm></LoginForm>} />
                <Route path="/home" element={<Home></Home>} />
            </Routes>
        </>
    )
}

export default App