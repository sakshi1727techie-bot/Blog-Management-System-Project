import { useNavigate } from "react-router-dom";
import { FaUserCircle } from "react-icons/fa";  // ✅ ADDED ICON

function Navbar() {
    const navigate = useNavigate();

    let user = null;
    try {
        user = JSON.parse(localStorage.getItem("user"));
    } catch {
        user = null;
    }

    const handleLogout = () => {
        const confirmLogout = window.confirm("Are you sure you want to logout?");

        if (confirmLogout) {
            localStorage.removeItem("user");
            navigate("/login");
        }
    };

    if (!user) return null;

    return (
        <div style={{
            position: "fixed",
            top: "10px",
            right: "20px",
            zIndex: 1000
        }}>
            <div style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                background: "#fff",
                padding: "6px 10px",
                borderRadius: "8px",
                boxShadow: "0 2px 8px rgba(0,0,0,0.15)"
            }}>

                {/* SMALL ICON (GMAIL STYLE FIX ADDED - NO DELETE) */}
                <div style={{
                    width: "28px",
                    height: "28px",
                    borderRadius: "50%",   // ✅ Gmail circular avatar
                    background: "#0073b1",
                    color: "#fff",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: "12px",
                    fontWeight: "bold"
                }}>
                    {user?.name?.charAt(0).toUpperCase()}   {/* ✅ Gmail initial */}
                </div>

                {/* NAME */}
                <span style={{
                    fontSize: "13px",
                    fontWeight: "500",
                    color: "#333"
                }}>
                    {user?.name}
                </span>

                {/* LOGOUT */}
                <button
                    onClick={handleLogout}
                    style={{
                        padding: "4px 8px",
                        fontSize: "12px",
                        background: "#ff4d4f",
                        color: "#fff",
                        border: "none",
                        borderRadius: "5px",
                        cursor: "pointer"
                    }}
                >
                    Logout
                </button>

            </div>
        </div>
    );
}

export default Navbar;