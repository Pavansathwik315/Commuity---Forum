import React, { useEffect, useState } from "react";
import "./index.css";

const API_URL = "http://localhost:5001/api/posts";

function App() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchPosts = async () => {
    try {
      setError(null);
      setLoading(true);
      const response = await fetch(API_URL);
      if (!response.ok) throw new Error("Backend not reachable. Check your server.");
      const data = await response.json();
      setPosts(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, []);

  const addPost = async (postData) => {
    try {
      const res = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(postData),
      });
      if (!res.ok) throw new Error("Failed to create post.");
      fetchPosts();
    } catch (err) {
      setError(err.message);
    }
  };

  const addComment = async (postId, commentData) => {
    try {
      const res = await fetch(`${API_URL}/${postId}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(commentData),
      });
      if (!res.ok) throw new Error("Failed to add comment.");
      fetchPosts();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="container">
      <header>
        <h1>Community Forum</h1>
        <p>Share your thoughts and ideas with everyone</p>
      </header>

      <PostForm onAddPost={addPost} />

      <section>
        <h2>Recent Posts</h2>
        {loading ? (
          <p>Loading posts...</p>
        ) : error ? (
          <p style={{ color: "red" }}>{error}</p>
        ) : posts.length > 0 ? (
          posts.map((post) => (
            <PostItem key={post._id} post={post} onAddComment={addComment} />
          ))
        ) : (
          <p>No posts yet. Be the first to create one!</p>
        )}
      </section>
    </div>
  );
}

function PostForm({ onAddPost }) {
  const [data, setData] = useState({ title: "", content: "", author: "" });

  const handleChange = (e) => setData({ ...data, [e.target.name]: e.target.value });

  const submitHandler = (e) => {
    e.preventDefault();
    if (!data.title || !data.content) return alert("Title and content are required.");
    onAddPost(data);
    setData({ title: "", content: "", author: "" });
  };

  return (
    <form onSubmit={submitHandler} className="post-form">
      <h3>Create a new post</h3>
      <input
        name="author"
        value={data.author}
        onChange={handleChange}
        placeholder="Your Name (Optional)"
      />
      <input
        name="title"
        value={data.title}
        onChange={handleChange}
        placeholder="Post Title"
        required
      />
      <textarea
        name="content"
        value={data.content}
        onChange={handleChange}
        placeholder="Write something..."
        rows="4"
        required
      ></textarea>
      <button type="submit">Submit</button>
    </form>
  );
}

function PostItem({ post, onAddComment }) {
  return (
    <div className="post-item">
      <h3>{post.title}</h3>
      <p><strong>{post.author || "Anonymous"}</strong> — {new Date(post.createdAt).toLocaleString()}</p>
      <p>{post.content}</p>

      <div className="comment-section">
        <h4>Comments ({post.comments.length})</h4>
        <CommentForm postId={post._id} onAddComment={onAddComment} />
        <CommentsList comments={post.comments} />
      </div>
    </div>
  );
}

function CommentForm({ postId, onAddComment }) {
  const [data, setData] = useState({ text: "", author: "" });

  const handleChange = (e) => setData({ ...data, [e.target.name]: e.target.value });

  const submitHandler = (e) => {
    e.preventDefault();
    if (!data.text.trim()) return;
    onAddComment(postId, data);
    setData({ text: "", author: "" });
  };

  return (
    <form onSubmit={submitHandler}>
      <input
        name="author"
        value={data.author}
        onChange={handleChange}
        placeholder="Name"
      />
      <input
        name="text"
        value={data.text}
        onChange={handleChange}
        placeholder="Write a comment..."
        required
      />
      <button type="submit">Add Comment</button>
    </form>
  );
}

function CommentsList({ comments }) {
  if (!comments || comments.length === 0) return <p>No comments yet.</p>;
  return (
    <div>
      {[...comments].reverse().map((comment) => (
        <div key={comment._id} className="comment">
          <p>{comment.text}</p>
          <p style={{ fontSize: "0.8rem", color: "#aaa" }}>
            — {comment.author || "Anonymous"}
          </p>
        </div>
      ))}
    </div>
  );
}

export default App;
