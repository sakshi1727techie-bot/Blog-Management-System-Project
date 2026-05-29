import axios from "axios";

const BASE_URL = "https://localhost:7025/api"; // 🔑 check your API port

// ---------------- USER ----------------

// Register
export const signup = async (data) => {
    const res = await axios.post(`${BASE_URL}/users/register`, data);
    return res.data; // only user object
};

// Login
export const login = async (data) => {
    const res = await axios.post(`${BASE_URL}/users/login`, data);
    return res.data; // only user object
};

// ---------------- POSTS ----------------
export const getPosts = async () => {
    const res = await axios.get(`${BASE_URL}/posts`);
    return res.data;
};

export const createPost = async (post) => {
    const res = await axios.post(`${BASE_URL}/posts`, post);
    return res.data;
};

export const updatePost = async (id, post) => {
    const res = await axios.put(`${BASE_URL}/posts/${id}`, post);
    return res.data;
};

export const deletePost = async (id) => {
    const res = await axios.delete(`${BASE_URL}/posts/${id}`);
    return res.data;
};

// ---------------- COMMENTS ----------------
////export const addComment = async (postId, text) => {
////    const user = JSON.parse(localStorage.getItem("user"));
////    if (!user) throw new Error("Login first");

////    const payload = {
////        postId,
////        userId: user.id,
////        CommentText: text,
////    };
////    const res = await axios.post(`${BASE_URL}/comments`, payload);
////    return res.data;
////};
export const addComment = async (postId, text) => {
    //const user = JSON.parse(localStorage.getItem("user"));

    const userStr = localStorage.getItem("user");

    if (!userStr) throw new Error("Login first");
    const user = userStr ? JSON.parse(userStr) : null;


    const payload = {
        PostId: postId,        // ← Capital P
        UserId: user.id,       // ← Capital U  
        CommentText: text,     // ← Capital C — already sahi hai
        UserName:user.name,
    };

    const res = await axios.post(`${BASE_URL}/comments`, payload);
    return res.data;
};

export const deleteComment = async (id) => {
    const res = await axios.delete(`${BASE_URL}/comments/${id}`);
    return res.data;
};