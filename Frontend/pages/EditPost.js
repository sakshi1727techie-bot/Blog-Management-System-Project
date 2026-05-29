import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getPosts, updatePost } from "../service/api";
import "../App.css";

function EditPost() {
    const { id } = useParams();
    const [title, setTitle] = useState("");
    const [content, setContent] = useState("");
    const navigate = useNavigate();

    useEffect(() => {
        const fetchPost = async () => {
            const posts = await getPosts();
            const post = posts.find(p => p.id === parseInt(id));
            if (post) {
                setTitle(post.title);
                setContent(post.content);
            }
        };
        fetchPost();
    }, [id]);

    const handleUpdate = async () => {
        if (!title || !content) {
            alert("Both title and content are required!");
            return;
        }

        try {
            await updatePost(id, { title, content });
            alert("Post updated successfully!");
            navigate("/home");
        } catch (err) {
            console.log(err);
            alert("Failed to update post.");
        }
    };

    return (
        <div className="container">
            <h2>Edit Post</h2>
            <input
                className="input-field"
                type="text"
                placeholder="Title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
            />
            <textarea
                className="input-field"
                placeholder="Content"
                value={content}
                onChange={(e) => setContent(e.target.value)}
            />
            <button className="button-create-post" onClick={handleUpdate}>
                Update Post
            </button>
        </div>
    );
}

export default EditPost;