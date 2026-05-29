import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { signup } from "../service/api";
import "../App.css";

function Register() {
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [role, setRole] = useState("User");

    const [showPassword, setShowPassword] = useState(false);

    const navigate = useNavigate();

    const handleRegister = async () => {
        // ✅ Empty validation
        if (!name || !email || !password) {
            alert("All fields are required ❌");
            return;
        }

        // ✅ Email validation (ADDED)
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            alert("Enter valid email ❌");
            return;
        }

        // ✅ Password validation
        if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#])[A-Za-z\d@$!%*?&#]{8,16}$/.test(password)) {
            alert("Password must be 8 to 16 characters with uppercase, lowercase, number and special character ❌");
            return;
        
        
        }

        try {
            await signup({
                name: name.trim(),
                email: email.trim(),
                password: password.trim(),
                role: role
            });

            alert("Registration Successful ✅ Please login");
            navigate("/login");

        } catch (err) {
            alert(err.response?.data || "Registration failed ❌");
        }
    };

    return (
        <div className="auth-container">
            <h2>Register</h2>

            <input
                type="text"
                placeholder="Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
            />

            <input style={{ display: "none" }} type="text" />
            <input style={{ display: "none" }} type="password" />

            <input
                type="email"
                placeholder="Email"
                value={email}
                autoComplete="off"
                onChange={(e) => setEmail(e.target.value)}
            />

            {/* Password Field */}
            <div style={{ position: "relative" }}>
                <input
                    type={showPassword ? "text" : "password"}
                    placeholder="Password"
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
                    {showPassword ? "👁️" : "🔒"}
                </span>
            </div>

            {/* Role Select */}
            <select
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="input-field"
            >
                <option value="User">User</option>
                <option value="Author">Author</option>
                <option value="Admin">Admin</option>
            </select>

            <button onClick={handleRegister}>Register</button>

            <p onClick={() => navigate("/login")}>
                Already have account? Login
            </p>
        </div>
    );
}

export default Register;