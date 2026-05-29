import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { login } from "../service/api";
import "../App.css";

function Login() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    // ✅ NEW: show/hide password
    const [showPassword, setShowPassword] = useState(false);

    const navigate = useNavigate();

    // ✅ AUTO LOGIN FIX
    useEffect(() => {
        const user = JSON.parse(localStorage.getItem("user"));
        console.log(JSON.parse(localStorage.getItem("user")))
        if (user) {
            if (user.role === "Admin") {
                navigate("/dashboard");
            } else {
                navigate("/home");
            }
        }
    }, [navigate]);

    const handleLogin = async () => {
        if (!email || !password) {
            alert("Email & Password required ❌");
            return;
        }

        // ✅ OPTIONAL SAFE CHECK (old users bhi login kar paayenge)
        // ❌ REMOVE password format validation from login

        // sirf basic check rakho
        if (!email || !password) {
            alert("Email & Password required ❌");
            return;
        }

        try {
            const user = await login({
                email: email.trim(),
                password: password.trim(),
            });

            const loggedUser = user?.data || user;

            localStorage.setItem("user", JSON.stringify(loggedUser));

            alert("Login Successful ✅ Welcome " + loggedUser.name);

            if (loggedUser.role === "Admin") {
                navigate("/dashboard");
            } else {
                navigate("/home");
            }

        } catch (err) {
            alert(err.response?.data?.message || "Login failed ❌");
        }
    };

    return (
        <div className="auth-container" autoComplete="off">
            <h2>Login</h2>
            <input style={{ display: "none" }} type="text" />
            <input style={{ display: "none" }} type="password" />

            <input
                type="email"
                placeholder="Enter Email"
                value={email}
                autoComplete="off"
                onChange={(e) => setEmail(e.target.value)}
            />

            {/* ✅ UPDATED PASSWORD FIELD (Gmail style) */}
            <div style={{ position: "relative" }}>
                <input
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter Password"
                    value={password}
                    autoComplete="new-password"
                    onChange={(e) => setPassword(e.target.value)}
                />

                <span
                    onClick={() => setShowPassword(!showPassword)}
                    style={{
                        position: "absolute",
                        right: "12px",
                        top: "50%",
                        transform: "translateY(-50%)",
                        cursor: "pointer"
                    }}
                >
                    {showPassword ? (
                        <svg width="20" height="20" viewBox="0 0 24 24">
                            <path
                                d="M2 4l18 18M10.58 10.58A3 3 0 0013.42 13.42M6.1 6.1C4.27 7.3 2.81 9 2 11c1.73 3.89 6 7 10 7"
                                stroke="#555"
                                strokeWidth="2"
                                fill="none"
                            />
                        </svg>
                    ) : (
                        <svg width="20" height="20" viewBox="0 0 24 24">
                            <path
                                d="M1 12C3 7 7 4 12 4s9 3 11 8c-2 5-6 8-11 8s-9-3-11-8z"
                                stroke="#555"
                                strokeWidth="2"
                                fill="none"
                            />
                            <circle cx="12" cy="12" r="3" fill="#555" />
                        </svg>
                    )}
                </span>
            </div>

            <button onClick={handleLogin}>Login</button>

            <p onClick={() => navigate("/signup")}>
                Don't have account? Sign Up
            </p>
        </div>
    );
}

export default Login;