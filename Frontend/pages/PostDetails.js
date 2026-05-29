import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import "../App.css";

function PostDetails({ posts, setPosts }) {
    const { id } = useParams();
    const navigate = useNavigate();
    const postId = parseInt(id);

    const post = posts.find(p => p.id === postId);

    const [commentInput, setCommentInput] = useState("");
    const [editingComment, setEditingComment] = useState(null);

    if (!post) return <p>Post not found</p>;

    // ---------------- Comment CRUD ----------------

    const handleAddComment = () => {
        if (!commentInput.trim()) return;
        setPosts(posts.map(p => p.id === postId
            ? { ...p, comments: [...p.comments, { id: Date.now(), text: commentInput, isNew: true }] }
            : p
        ));
        setCommentInput("");
    };

    const handleEditComment = (commentId) => {
        const commentToEdit = post.comments.find(c => c.id === commentId);
        setCommentInput(commentToEdit.text);
        setEditingComment(commentId);
    };

    const handleSaveEditComment = () => {
        if (!commentInput.trim() || editingComment === null) return;
        setPosts(posts.map(p => p.id === postId
            ? { ...p, comments: p.comments.map(c => c.id === editingComment ? { ...c, text: commentInput } : c) }
            : p
        ));
        setCommentInput("");
        setEditingComment(null);
    };

    const handleDeleteComment = (commentId) => {
        setPosts(posts.map(p => p.id === postId
            ? { ...p, comments: p.comments.filter(c => c.id !== commentId) }
            : p
        ));
    };

    return (
        <div className="container">
            <button className="faint-button" onClick={() => navigate("/home")}>
                ← Back to All Posts
            </button>

            <div className="post">
                <h2>{post.title}</h2>
                <p>{post.content}</p>

                {/* Comments */}
                <div className="comments-section">
                    {post.comments.map(comment => (
                        <div className="comment" key={comment.id}>
                            <p>{comment.text}</p>
                            {!comment.isNew && (
                                <div>
                                    <button className="faint-button" onClick={() => handleEditComment(comment.id)}>Edit</button>
                                    <button className="faint-button" onClick={() => handleDeleteComment(comment.id)}>Delete</button>
                                </div>
                            )}
                        </div>
                    ))}
                </div>

                {/* Add Comment */}
                <div className="add-comment">
                    <textarea
                        placeholder="Write a comment..."
                        value={commentInput}
                        onChange={(e) => setCommentInput(e.target.value)}
                    />
                    {editingComment ? (
                        <button className="button-primary" onClick={handleSaveEditComment}>Save Edit</button>
                    ) : (
                        <button className="button-primary" onClick={handleAddComment}>Add Comment</button>
                    )}
                </div>
            </div>
        </div>
    );
}

export default PostDetails;