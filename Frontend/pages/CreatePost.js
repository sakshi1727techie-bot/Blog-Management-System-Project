import React, { useState } from "react";
import axios from "axios";
import Navbar from "../components/Navbar";

function CreatePost() {
    const [title, setTitle] = useState("");
    const [content, setContent] = useState("");

    const user = JSON.parse(localStorage.getItem("user") || "{}");

    // ❌ ONLY AUTHOR CAN CREATE POST
    if (user?.role !== "Author") {
        return (
            <div>
                <Navbar />
                <div style={{ textAlign: "center", marginTop: "50px" }}>
                    <h3>🚫 Only Author can create posts</h3>
                </div>
            </div>
        );
    }

    const handlePost = async () => {
        try {
            if (!title.trim() || !content.trim()) {
                alert("Title and Content required ❌");
                return;
            }

            if (!user?.id) {
                alert("User not found ❌");
                return;
            }

            const payload = {
                title: title,
                content: content,
                authorId: Number(user.id)
            };

            await axios.post("https://localhost:7025/api/posts", payload);

            alert("Post created successfully ✅");

            setTitle("");
            setContent("");

        } catch (err) {
            console.log(err);
            alert(err.response?.data || "Error occurred ❌");
        }
    };

    return (
        <div>
            <Navbar />

            <div style={{ width: "400px", margin: "auto" }}>
                <h2>Create Post</h2>

                <input
                    placeholder="Title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    style={{ width: "100%", padding: "8px", marginBottom: "10px" }}
                />

                <textarea
                    placeholder="Content"
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    style={{ width: "100%", height: "120px", padding: "8px" }}
                />

                <button
                    onClick={handlePost}
                    style={{
                        marginTop: "10px",
                        padding: "10px",
                        width: "100%",
                        background: "#007bff",
                        color: "white",
                        border: "none",
                        cursor: "pointer"
                    }}
                >
                    Post 🚀
                </button>
            </div>
        </div>
    );
}

export default CreatePost;