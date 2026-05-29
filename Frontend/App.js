import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Home from "./pages/Home";
import Register from "./pages/Register";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import PrivateRoute from "./components/PrivateRoute";
import CreatePost from "./pages/CreatePost";

function App() {

    // const user = JSON.parse(localStorage.getItem("user") || "null");

    const userStr = localStorage.getItem("user");

    // ✅ FIX: safe JSON parse (no crash)
    const user = userStr ? JSON.parse(userStr) : null;

    return (
        <BrowserRouter>
            <Routes>

                {/* 🔥 Default Route */}
                <Route
                    path="/"
                    element={user ? <Navigate to="/home" /> : <Navigate to="/login" />}
                />

                {/* Public Routes */}
                <Route
                    path="/login"
                    element={!user ? <Login /> : <Navigate to="/home" />}
                />

                <Route
                    path="/signup"
                    element={!user ? <Register /> : <Navigate to="/home" />}
                />

                {/* Protected Routes */}
                <Route
                    path="/home"
                    element={
                        <PrivateRoute>
                            <Home />
                        </PrivateRoute>
                    }
                />

                <Route
                    path="/dashboard"
                    element={
                        <PrivateRoute role="Admin">
                            <Dashboard />
                        </PrivateRoute>
                    }
                />

                <Route
                    path="/create"
                    element={
                        <PrivateRoute role="Author">
                            <CreatePost />
                        </PrivateRoute>
                    }
                />

            </Routes>
        </BrowserRouter>
    );
}

export default App;