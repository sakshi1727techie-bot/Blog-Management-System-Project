import { useState, useEffect } from "react";
import { getPosts, createPost, deletePost, updatePost } from "../service/api";
import "../App.css";
import Navbar from "../components/Navbar";
import { addComment as addCommentAPI } from "../service/api";

function Home() {
    const [posts, setPosts] = useState([]);
    const [showCreateBox, setShowCreateBox] = useState(false);

    const [title, setTitle] = useState("");
    const [text, setText] = useState("");

    const [editingPostId, setEditingPostId] = useState(null);
    const [editText, setEditText] = useState("");

    const [likedPosts, setLikedPosts] = useState([]);
    const [comments, setComments] = useState({});
    const [showComments, setShowComments] = useState({});

    const fetchComments = async (postId) => {
        try {
            const res = await fetch(`https://localhost:7025/api/comments/${postId}`);
            const data = await res.json();

            setPosts(prev =>
                prev.map(p =>
                    p.id === postId ? { ...p, comments: data } : p
                )
            );

        } catch (err) {
            console.log(err);
        }
    };

    const [bookmarks, setBookmarks] = useState([]);
    const [showBookmarks, setShowBookmarks] = useState(false);

    // ✅ NEW STATES
    const [activeMenu, setActiveMenu] = useState(null);
    const [editCommentId, setEditCommentId] = useState(null);
    const [editCommentText, setEditCommentText] = useState("");

    //const user = JSON.parse(localStorage.getItem("user")); 
    const [user, setUser] = useState(null);

    useEffect(() => {
        const userStr = localStorage.getItem("user");
        if (userStr) {
            setUser(JSON.parse(userStr));
        }
    }, []);
    // ✅ ADD THIS (likes load karne ke liye)
    
    useEffect(() => {
        if (user?.id) {
            fetchPosts();
        }
    }, [user?.id]);

    const fetchPosts = async () => {
        try {
            const res = await fetch(`https://localhost:7025/api/posts?userId=${user?.id}`);
            const data = await res.json();

            console.log("API DATA 👉", data);

            const formatted = data.map(p => ({
                ...p,
                comments: p.comments || []
            }));

            setPosts(formatted);

            // 🔥 IMPORTANT
            const liked = data
                .filter(p => p.isLiked)
                .map(p => p.id);

            setLikedPosts(liked);

        } catch (err) {
            console.log(err);
        }
    };

    useEffect(() => {
        const saved = JSON.parse(localStorage.getItem("bookmarks") || "{}");
        setBookmarks(saved[user?.id] || []);
    }, [user?.id]);

    const handlePost = async () => {
        if (!title.trim() || !text.trim()) {
            alert("Title & Content required ❌");
            return;
        }

        await createPost({
            title,
            content: text,
            authorId: Number(user?.id)
        });

        setTitle("");
        setText("");
        setShowCreateBox(false);
        fetchPosts();
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Delete this post?")) return;
        await deletePost(id);
        fetchPosts();
    };

    const startEdit = (post) => {
        setEditingPostId(post.id);
        setEditText(post.content);
    };

    const saveEdit = async (id) => {
        const postToUpdate = posts.find(p => p.id === id);

        await updatePost(id, {
            title: postToUpdate.title,
            content: editText,
            authorId: postToUpdate.authorId
        });

        setEditingPostId(null);
        setEditText("");
        fetchPosts();
    };
    const handleLike = async (postId) => {
        const userId = user?.id;

        try {
            if (likedPosts.includes(postId)) {
                // UNLIKE
                await fetch(`https://localhost:7025/api/PostLike/${postId}/${userId}`, {
                    method: "DELETE"
                });

                // 🔥 UI instant update
                setLikedPosts(prev => prev.filter(id => id !== postId));

            } else {
                // LIKE
                await fetch(`https://localhost:7025/api/PostLike/${postId}/${userId}`, {
                    method: "POST"
                });

                // 🔥 UI instant update
                setLikedPosts(prev => [...prev, postId]);
            }

        } catch (err) {
            console.log("Like error:", err);
        }
    };
    const handleCommentChange = (postId, value) => {
        setComments({
            ...comments,
            [postId]: value
        });  
    };

    // ✅ FIXED COMMENT ADD (NO DUPLICATE + USER NAME)
    const addComment = async (postId) => {
        const text = (comments[postId] || "").trim();  // ✅ FIX

        console.log("POST ID:", postId);
        console.log("COMMENT TEXT:", text);

        if (!text) {
            alert("Comment cannot be empty ❌");
            return;
        }

        try {
            await addCommentAPI(postId, text);

            await fetchPosts();

            setComments(prev => ({
                ...prev,
                [postId]: ""
            }));

        } catch (error) {
            console.log("Comment error:", error);
            alert("Failed to add comment ❌ Check backend");
        }
    };
    const handleBookmark = (post) => {
        const saved = JSON.parse(localStorage.getItem("bookmarks") || "{}");
        const userBookmarks = saved[user?.id] || [];

        const isAlreadyBookmarked = userBookmarks.find(b => b.id === post.id);

        let updated;

        if (isAlreadyBookmarked) {
            // REMOVE bookmark
            updated = userBookmarks.filter(b => b.id !== post.id);
        } else {
            // ADD bookmark
            updated = [...userBookmarks, post];
        }

        const newData = {
            ...saved,
            [user?.id]: updated
        };

        localStorage.setItem("bookmarks", JSON.stringify(newData));
        setBookmarks(updated);
    };
    // ✅ COMMENT MENU
    const toggleMenu = (id) => {
        setActiveMenu(activeMenu === id ? null : id);
    };

    const handleDeleteComment = (postId, index) => {
        setPosts(prev =>
            prev.map(p => {
                if (p.id === postId) {
                    const newComments = [...(p.comments || [])];
                    newComments.splice(index, 1);
                    return { ...p, comments: newComments };
                }
                return p;
            })
        );
    };

    const startEditComment = (postId, index, text) => {
        setEditCommentId(`${postId}-${index}`);
        setEditCommentText(text);
    };

    const saveEditComment = (postId, index) => {
        setPosts(prev =>
            prev.map(p => {
                if (p.id === postId) {
                    const newComments = [...(p.comments || [])];
                    newComments[index] = {
                        ...newComments[index],
                        text: editCommentText
                    };
                    return { ...p, comments: newComments };
                }
                return p;
            })
        );

        setEditCommentId(null);
        setEditCommentText("");
    };

    const renderPostCard = (p, isBookmark = false) => (
        <div className="post-card" key={p.id}>
            <div className="post-header">
                <strong>{p.author}</strong>

                {!isBookmark && (user?.role === "Admin" || user?.id === p.authorId) && (
                    <div>
                        <button onClick={() => startEdit(p)}>✏️</button>
                        <button onClick={() => handleDelete(p.id)}>🗑️</button>
                    </div>
                )}
            </div>

            <h3>{p.title}</h3>
            <p>{p.content}</p>

            {editingPostId === p.id && !isBookmark && (
                <div className="edit-box">
                    <textarea
                        value={editText}
                        onChange={(e) => setEditText(e.target.value)}
                    />
                    <button onClick={() => saveEdit(p.id)}>Save Update</button>
                </div>
            )}

            <div className="post-actions">
                <button onClick={() => handleLike(p.id)}>
                    {p.isLiked || likedPosts.includes(p.id) ? "❤️ Liked" : "🤍 Like"}
                </button>

                <button onClick={() => {
                    setShowComments({
                        ...showComments,
                        [p.id]: !showComments[p.id]
                    });

                    fetchComments(p.id); // 🔥 IMPORTANT
                }}>
                    👁 View Comments
                </button>

                {!isBookmark && (
                    <button onClick={() => handleBookmark(p)}>
                        {bookmarks.find(b => b.id === p.id)
                            ? "🔖 Remove Bookmark"
                            : "🔖 Bookmark"}
                    </button>
                )}
            </div>

            {showComments[p.id] && (
                <div className="comments">
                    <input
                        placeholder="Write comment..."
                        value={comments[p.id] || ""}
                        onChange={(e) =>
                            setComments(prev => ({
                                ...prev,
                                [p.id]: e.target.value
                            }))
                        }
                    />

                    <button onClick={() => addComment(p.id)}>send</button>

                    {(p.comments || []).map((c, i) => (
                        <div key={i} className="comment-item">

                            {editCommentId === `${p.id}-${i}` ? (
                                <div>
                                    <input
                                        value={editCommentText}
                                        onChange={(e) => setEditCommentText(e.target.value)}
                                    />
                                    <button onClick={() => saveEditComment(p.id, i)}>Save</button>
                                </div>
                            ) : (
                                <div className="comment-row">

                                    <div className="comment-text">
                                        <span className="comment-user">
                                            {c.userName || "User"}
                                        </span>
                                        <span className="comment-body">
                                            {c.text}
                                        </span>
                                    </div>

                                    <span
                                        className="three-dot"
                                        onClick={() => toggleMenu(`${p.id}-${i}`)}
                                    >
                                        ⋮
                                    </span>

                                    {activeMenu === `${p.id}-${i}` && (
                                        <div className="dropdown">
                                            <p onClick={() => startEditComment(p.id, i, c.text)}>Edit</p>
                                            <p onClick={() => handleDeleteComment(p.id, i)}>Delete</p>
                                        </div>
                                    )}

                                </div>
                            )}

                        </div>
                    ))}
                </div>
            )}
        </div>
    );

    return (
        <div className="container">

            <Navbar />

            <h2 className="blog-feed-title">🔥 Blog Feed</h2>

            <h3>Welcome {user?.name} 👋</h3>

            {(user?.role === "Author" || user?.role === "Admin") && (
                <button
                    className="createBtn"
                    onClick={() => setShowCreateBox(!showCreateBox)}
                >
                    ➕ Create Post
                </button>
            )}

            {showCreateBox && (
                <div className="create-box">
                    <input
                        placeholder="Title"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                    />
                    <textarea
                        placeholder="What's on your mind?"
                        value={text}
                        onChange={(e) => setText(e.target.value)}
                    />
                    <button onClick={handlePost}>Post 🚀</button>
                </div>
            )}

            {posts.map((p) => renderPostCard(p))}

            <div className="bookmarkSection">
                <button onClick={() => setShowBookmarks(!showBookmarks)}>
                    📌 View Bookmarks
                </button>

                {showBookmarks &&
                    bookmarks.map((b) => renderPostCard(b, true))
                }
            </div>

        </div>
    );
}

export default Home;