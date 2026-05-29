import { useEffect, useState } from "react";
import { getPosts, deletePost, updatePost } from "../service/api";
import axios from "axios";
import "../App.css";

function Dashboard() {
    const user = JSON.parse(localStorage.getItem("user"));

    const [posts, setPosts] = useState([]);
    const [users, setUsers] = useState([]);
    const [activeTab, setActiveTab] = useState("users");

    const [selectedUser, setSelectedUser] = useState(null);

    const [editingPostId, setEditingPostId] = useState(null);
    const [editText, setEditText] = useState("");

    const [likedPosts, setLikedPosts] = useState([]);

    const [userSearch, setUserSearch] = useState("");

    useEffect(() => {
        fetchPosts();
        fetchUsers();
    }, []);

    const fetchPosts = async () => {
        try {
            const res = await fetch(`https://localhost:7025/api/posts?userId=${user?.id}`);
            const data = await res.json();

            console.log("DASHBOARD DATA 👉", data);

            setPosts(data);

            const liked = data
                .filter(p => p.isLiked)
                .map(p => p.id);

            setLikedPosts(liked);

        } catch (err) {
            console.log(err);
        }
    };

    const fetchUsers = async () => {
        try {
            const res = await axios.get("https://localhost:7025/api/users");
            setUsers(res.data || []);
        } catch (err) {
            console.log(err);
        }
    };

    const logout = () => {
        if (window.confirm("Are you sure you want to logout?")) {
            localStorage.removeItem("user");
            window.location.href = "/login";
        }
    };

    const visiblePosts = selectedUser
        ? posts.filter(p => p.authorId === selectedUser.id)
        : posts;

    const handleLike = async (postId) => {
        const userId = user?.id;

        try {
            if (likedPosts.includes(postId)) {
                await fetch(`https://localhost:7025/api/PostLike/${postId}/${userId}`, {
                    method: "DELETE"
                });

                setLikedPosts(prev => prev.filter(id => id !== postId));

            } else {
                await fetch(`https://localhost:7025/api/PostLike/${postId}/${userId}`, {
                    method: "POST"
                });

                setLikedPosts(prev => [...prev, postId]);
            }

        } catch (err) {
            console.log("Like error:", err);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Delete post?")) return;
        await deletePost(id);
        fetchPosts();
    };

    const startEdit = (post) => {
        setEditingPostId(post.id);
        setEditText(post.content);
    };

    const saveEdit = async (id) => {
        const post = posts.find(p => p.id === id);
        if (!post) return;

        await updatePost(id, {
            title: post.title,
            content: editText,
            authorId: post.authorId
        });

        setEditingPostId(null);
        setEditText("");
        fetchPosts();
    };

    const totalPosts = posts.length;

    const today = new Date().toISOString().split("T")[0];

    const todayPosts = posts.filter(p =>
        p.createdAt && p.createdAt.split("T")[0] === today
    ).length;

    return (
        <div className="dashboard-container">

            <div style={{
                position: "fixed",
                top: "10px",
                right: "15px",
                zIndex: 9999,
                width: "35px",
                height: "35px",
                borderRadius: "50%",
                background: "#0a66c2",
                color: "white",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontWeight: "bold",
                fontSize: "14px",
                boxShadow: "0 2px 8px rgba(0,0,0,0.2)"
            }}>
                {user?.name?.charAt(0).toUpperCase()}
            </div>

            <div className="sidebar">
                <h2>Dashboard</h2>

                <button onClick={() => {
                    setActiveTab("users");
                    setSelectedUser(null);
                }}>👤 Users</button>

                <button onClick={() => {
                    setActiveTab("authors");
                    setSelectedUser(null);
                }}>✍️ Authors</button>

                <button onClick={() => {
                    setActiveTab("posts");
                    setSelectedUser(null);
                }}>📝 Posts</button>

                <div className="userInfo">
                    👤 {user?.name} ({user?.role})
                </div>

                <button className="logoutBtn" onClick={logout}>
                    🚪 Logout
                </button>
            </div>

            <div className="dashboard-content">

                {activeTab === "users" && (
                    <div className="cardBox">
                        <h2>Users</h2>

                        <div className="searchBox">
                            <input
                                type="text"
                                placeholder={`Search ${activeTab}...`}
                                value={userSearch}
                                onChange={(e) => setUserSearch(e.target.value)}
                                className="searchInput"
                            />
                        </div>

                        <table className="table">
                            <thead>
                                <tr>
                                    <th>Name</th>
                                    <th>Email</th>
                                    <th>ID</th>
                                    <th>Role</th>
                                </tr>
                            </thead>

                            <tbody>
                                {users
                                    .filter(u =>
                                        u.name.toLowerCase().includes(userSearch.toLowerCase()) ||
                                        u.email.toLowerCase().includes(userSearch.toLowerCase())
                                    )
                                    .map(u => (
                                        <tr key={u.id}>
                                            <td>{u.name}</td>
                                            <td>{u.email}</td>
                                            <td>{u.id}</td>
                                            <td>{u.role}</td>
                                        </tr>
                                    ))}
                            </tbody>
                        </table>
                    </div>
                )}

                {activeTab === "authors" && (
                    <div className="cardBox">
                        <h2>Authors</h2>

                        <div className="searchBox">
                            <input
                                type="text"
                                placeholder="Search Authors..."
                                value={userSearch}
                                onChange={(e) => setUserSearch(e.target.value)}
                                className="searchInput"
                            />
                        </div>

                        <table className="table">
                            <thead>
                                <tr>
                                    <th>Name</th>
                                    <th>Email</th>
                                    <th>Latest Post Date</th>
                                    <th>Total Posts</th>
                                    <th>Status</th>
                                </tr>
                            </thead>

                            <tbody>
                                {users
                                    .filter(u =>
                                        u.role === "Author" &&
                                        (
                                            u.name.toLowerCase().includes(userSearch.toLowerCase()) ||
                                            u.email.toLowerCase().includes(userSearch.toLowerCase())
                                        )
                                    )
                                    .map(a => {

                                        const authorPosts = posts.filter(p => p.authorId === a.id);

                                        const latestDate =
                                            authorPosts.length > 0
                                                ? authorPosts
                                                    .map(p => new Date(p.createdAt))
                                                    .reduce((a, b) => (a > b ? a : b))
                                                : null;

                                        return (
                                            <tr key={a.id}>
                                                <td>{a.name}</td>
                                                <td>{a.email}</td>

                                                <td>
                                                    {latestDate
                                                        ? new Date(latestDate).toLocaleDateString()
                                                        : "-"}
                                                </td>

                                                <td>{authorPosts.length}</td>

                                                <td style={{
                                                    color: authorPosts.length > 0 ? "green" : "red",
                                                    fontWeight: "bold"
                                                }}>
                                                    {authorPosts.length > 0
                                                        ? "Active 🟢"
                                                        : "Inactive 🔴"}
                                                </td>
                                            </tr>
                                        );
                                    })}
                            </tbody>
                        </table>
                    </div>
                )}

                {activeTab === "posts" && (
                    <div>
                        <div className="postsStats">
                            <div className="statBox total">
                                <h3>Total Posts</h3>
                                <p>{totalPosts}</p>
                            </div>

                            <div className="statBox today">
                                <h3>Today Posts</h3>
                                <p>{todayPosts}</p>
                            </div>
                        </div>

                        <h2>All Posts</h2>

                        <div className="postsGrid">

                            {visiblePosts.map(p => (
                                <div className="post-card" key={p.id}>

                                    <h3>{p.title}</h3>
                                    <p>{p.content}</p>
                                    <small>Author: {p.author}</small>

                                    <div className="post-actions">
                                        <button onClick={() => handleLike(p.id)}>
                                            {likedPosts.includes(p.id) ? "❤️ Liked" : "🤍 Like"}
                                        </button>

                                        {user?.role === "Admin" && (
                                            <>
                                                <button onClick={() => startEdit(p)}>✏️</button>
                                                <button onClick={() => handleDelete(p.id)}>🗑️</button>
                                            </>
                                        )}
                                    </div>

                                    {editingPostId === p.id && (
                                        <div className="edit-box">
                                            <textarea
                                                value={editText}
                                                onChange={(e) => setEditText(e.target.value)}
                                            />
                                            <button onClick={() => saveEdit(p.id)}>Save</button>
                                        </div>
                                    )}

                                </div>
                            ))}

                        </div>
                    </div>
                )}

            </div>
        </div>
    );
}

export default Dashboard;