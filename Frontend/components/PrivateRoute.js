import { Navigate } from "react-router-dom";

function PrivateRoute({ children, role }) {
    let user = null;

    try {
        const userData = localStorage.getItem("user");
        user = userData ? JSON.parse(userData) : null;
    } catch {
        user = null;
    }

    if (!user) {
        return <Navigate to="/login" />;
    }

    if (role && user.role !== role) {
        return <h2>Access Denied ❌</h2>;
    }

    return children;
}

export default PrivateRoute;