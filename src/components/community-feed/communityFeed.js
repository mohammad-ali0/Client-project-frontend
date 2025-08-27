"use client";

import { API_URL } from "@/config/urls";
import axios from "axios";
import React, { useEffect, useState } from "react";

// Custom Confirmation Modal
const ConfirmationModal = ({ isOpen, title, message, onConfirm, onCancel }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center transition-opacity duration-300 ease-out bg-black bg-opacity-50">
      <div className="max-w-sm p-6 mx-auto transition-all transform scale-100 bg-white shadow-2xl rounded-2xl animate-fade-in">
        <h3 className="mb-4 text-xl font-bold text-gray-800">{title}</h3>
        <p className="mb-6 text-gray-600">{message}</p>
        <div className="flex justify-end space-x-4">
          <button
            onClick={onCancel}
            className="px-4 py-2 text-sm font-medium text-gray-700 transition-colors bg-gray-200 rounded-lg hover:bg-gray-300"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className="px-4 py-2 text-sm font-medium text-white transition-colors bg-red-600 rounded-lg hover:bg-red-700"
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );
};

// CommentBox component
const CommentBox = ({
  postId,
  commentText,
  setCommentText,
  handleComment,
  loadingIds,
}) => {
  return (
    <div className="flex mt-2 space-x-2">
      <input
        type="text"
        placeholder="Add a comment..."
        className="flex-1 p-3 text-sm transition-all border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        value={commentText[postId] || ""}
        onChange={(e) =>
          setCommentText((prev) => ({
            ...prev,
            [postId]: e.target.value,
          }))
        }
      />
      <button
        className="px-6 py-2 text-white transition-all bg-[#074c77] rounded-lg shadow-md hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
        onClick={() => handleComment(postId)}
        disabled={loadingIds[postId]}
      >
        Comment
      </button>
    </div>
  );
};

const CommunityFeed = () => {
  const [user, setUser] = useState(null);
  const postsPerPage = 5;
  const [posts, setPosts] = useState([]);
  const [commentDisplayCount, setCommentDisplayCount] = useState({});
  const [currentPage, setCurrentPage] = useState(0);
  const [commentText, setCommentText] = useState({});
  const [loadingIds, setLoadingIds] = useState({});
  const [feedLoading, setFeedLoading] = useState(false);
  const [feedError, setFeedError] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true); // Set to true initially

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState(null);
  const [itemType, setItemType] = useState("");

  const showFeedback = (message, type = "success") => {
    // Replaced toast functionality with a simple console log
    if (type === "success") {
      console.log(`SUCCESS: ${message}`);
    } else {
      console.error(`ERROR: ${message}`);
    }
  };

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        setLoading(true);
        const storedToken = localStorage.getItem("token");
        if (!storedToken) {
          showFeedback("No token found! Please login.", "error");
          setLoading(false); // Stop loading and allow UI to render login message
          return;
        }
        setToken(storedToken);

        const res = await axios.get(`${API_URL}/auth/verify/me`, {
          headers: { Authorization: `Bearer ${storedToken}` },
        });
        setUser(res.data);
      } catch (err) {
        console.error(err);
        showFeedback("Failed to fetch user profile.", "error");
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const fetchFeed = async () => {
    try {
      setFeedLoading(true);
      const res = await axios.get(`${API_URL}/feed`, {
        withCredentials: true,
        headers: { Authorization: token ? `Bearer ${token}` : "" },
      });
      setPosts(res.data);
    } catch (err) {
      setFeedError(
        err.response?.data?.message || err.message || "Failed to fetch feed"
      );
      showFeedback("Failed to load feed.", "error");
    } finally {
      setFeedLoading(false);
    }
  };

  useEffect(() => {
    if (token) fetchFeed();
  }, [token]);

  const handleLike = async (postId) => {
    if (!user) {
      showFeedback("You must be logged in to like posts.", "error");
      return;
    }

    if (loadingIds[postId]) return;

    try {
      setLoadingIds((prev) => ({ ...prev, [postId]: true }));
      const post = posts.find((p) => p._id === postId);
      const hasLiked = post.likes.includes(user._id);

      // Send like/unlike request
      await axios.post(
        `${API_URL}/feed/like`,
        { postId },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      // Update local state
      setPosts((prev) =>
        prev.map((p) =>
          p._id === postId
            ? {
                ...p,
                likes: hasLiked
                  ? p.likes.filter((id) => id !== user._id)
                  : [...p.likes, user._id],
              }
            : p
        )
      );

      // Give points only if it's a new like
      if (!hasLiked) {
        await axios.post(
          `${API_URL}/leaderboard/update`,
          { activityType: "liked-commented" },
          { headers: { Authorization: `Bearer ${token}` } }
        );
      }

      showFeedback(hasLiked ? "Like removed" : "Liked!", "success");
    } catch (err) {
      console.error(err);
      showFeedback("Failed to update like.", "error");
    } finally {
      setLoadingIds((prev) => ({ ...prev, [postId]: false }));
    }
  };

  const handleComment = async (postId) => {
    const text = commentText[postId];
    if (!text) {
      showFeedback("Comment cannot be empty.", "error");
      return;
    }

    try {
      setLoadingIds((prev) => ({ ...prev, [postId]: true }));

      // 1️⃣ Add the comment
      const res = await axios.post(
        `${API_URL}/feed/comment`,
        { postId, text },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      // 2️⃣ Update the posts state locally
      setPosts((prev) =>
        prev.map((post) =>
          post._id === postId
            ? { ...post, comments: [...(post.comments || []), res.data] }
            : post
        )
      );

      // 3️⃣ Clear the comment input
      setCommentText((prev) => ({ ...prev, [postId]: "" }));

      // 4️⃣ Give points for commenting
      try {
        await axios.post(
          `${API_URL}/leaderboard/update`, // make sure this matches your backend
          { activityType: "liked-commented" }, // or "commented" if you prefer
          { headers: { Authorization: `Bearer ${token}` } }
        );
        showFeedback("Comment added! Points awarded!", "success");
      } catch (err) {
        console.error("Points update failed:", err);
        showFeedback("Comment added, but failed to award points.", "error");
      }
    } catch (err) {
      console.error(err);
      showFeedback("Failed to add comment.", "error");
    } finally {
      setLoadingIds((prev) => ({ ...prev, [postId]: false }));
    }
  };

  const deletePostApi = async (postId) => {
    try {
      setLoadingIds((prev) => ({ ...prev, [postId]: true }));
      await axios.delete(`${API_URL}/feed/${postId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setPosts((prev) => prev.filter((p) => p._id !== postId));
      showFeedback("Post deleted successfully!", "success");
    } catch (err) {
      console.error(err);
      showFeedback("Failed to delete post.", "error");
    } finally {
      setLoadingIds((prev) => ({ ...prev, [postId]: false }));
    }
  };

  const deleteCommentApi = async (postId, commentId) => {
    try {
      await axios.delete(`${API_URL}/feed/${postId}/comments/${commentId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setPosts((prev) =>
        prev.map((p) =>
          p._id === postId
            ? { ...p, comments: p.comments.filter((c) => c._id !== commentId) }
            : p
        )
      );
      showFeedback("Comment deleted successfully!", "success");
    } catch (err) {
      console.error(err);
      showFeedback("Failed to delete comment.", "error");
    }
  };

  const openDeletePostModal = (postId) => {
    setItemToDelete({ id: postId });
    setItemType("post");
    setIsModalOpen(true);
  };

  const openDeleteCommentModal = (postId, commentId) => {
    setItemToDelete({ postId, commentId });
    setItemType("comment");
    setIsModalOpen(true);
  };

  const handleModalConfirm = () => {
    if (itemType === "post") {
      deletePostApi(itemToDelete.id);
    } else if (itemType === "comment") {
      deleteCommentApi(itemToDelete.postId, itemToDelete.commentId);
    }
    setIsModalOpen(false);
    setItemToDelete(null);
  };

  const indexOfLastPost = (currentPage + 1) * postsPerPage;
  const indexOfFirstPost = indexOfLastPost - postsPerPage;
  const currentPosts = posts.slice(indexOfFirstPost, indexOfLastPost);
  const totalPages = Math.ceil(posts.length / postsPerPage);

  const handlePageClick = (page) => {
    setCurrentPage(page);
  };

  const renderPagination = () => {
    if (posts.length <= postsPerPage) return null;

    const pageNumbers = [];
    for (let i = 0; i < totalPages; i++) {
      pageNumbers.push(i);
    }

    return (
      <div className="flex justify-center m-4 space-x-2">
        <button
          onClick={() => handlePageClick(currentPage - 1)}
          disabled={currentPage === 0}
          className="px-3 py-1 transition-colors border rounded-lg cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-100"
        >
          {"← Previous"}
        </button>
        {pageNumbers.map((number) => (
          <button
            key={number}
            onClick={() => handlePageClick(number)}
            className={`px-3 py-1 border rounded-lg cursor-pointer transition-colors ${
              currentPage === number
                ? "bg-[#074c77] text-white hover:bg-blue-700"
                : "hover:bg-blue-100"
            }`}
          >
            {number + 1}
          </button>
        ))}
        <button
          onClick={() => handlePageClick(currentPage + 1)}
          disabled={currentPage === totalPages - 1}
          className="px-3 py-1 transition-colors border rounded-lg cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-100"
        >
          {"Next →"}
        </button>
      </div>
    );
  };

  return (
    <div className="max-w-3xl px-4 mx-auto mt-8 space-y-6 sm:px-0">
      <h1 className="mb-8 text-3xl font-bold text-center text-gray-800">
        🌐 Community Feed
      </h1>

      {loading && !user && (
        <p className="text-center text-gray-500">Loading user data...</p>
      )}
      {!loading && !user && (
        <div className="p-6 text-center text-gray-700 border border-red-200 bg-red-50 rounded-xl">
          <p className="mb-2 text-lg font-semibold">You are not logged in.</p>
          <p>Please log in to view and interact with the community feed.</p>
        </div>
      )}

      {user && (
        <>
          {feedLoading && (
            <p className="text-center text-gray-500">Loading feed...</p>
          )}
          {feedError && <p className="text-center text-red-500">{feedError}</p>}
          {posts.length === 0 && !feedLoading && (
            <p className="text-center text-gray-500">No posts yet.</p>
          )}

          {currentPosts.map((post) => {
            const shownCount = commentDisplayCount[post._id] || 1;
            const commentsToShow = post.comments.slice(-shownCount);

            const hasLiked = user && post.likes.includes(user._id);

            return (
              <div
                key={post._id}
                className="p-6 bg-white border border-gray-200 shadow-lg rounded-2xl space-y-4 transition-transform hover:scale-[1.01] hover:shadow-2xl"
              >
                {/* User Info */}
                <div className="flex items-center space-x-4">
                  <div className="flex items-center justify-center flex-shrink-0 text-xl font-bold text-white rounded-full shadow-md w-14 h-14 bg-gradient-to-br from-blue-500 to-indigo-600">
                    {post.userId?.name ? post.userId.name[0] : "U"}
                  </div>
                  <div>
                    <p className="text-lg font-semibold text-gray-900">
                      {post.userId?.name || "Unknown User"}
                    </p>
                    <p className="text-sm text-gray-500">
                      {post.userId?.location || "Unknown Location"}
                    </p>
                    <p className="mt-1 text-xs text-gray-400">
                      {new Date(post.createdAt).toLocaleString()}
                    </p>
                  </div>
                </div>

                {/* Post content */}
                {post.text && <p className="text-gray-700">{post.text}</p>}
                {post.userAudioURL && (
                  <audio
                    controls
                    src={post.userAudioURL}
                    className="w-full mt-2 rounded-lg"
                  />
                )}

                {/* Likes & Comments */}
                <div className="flex items-center justify-between mt-2">
                  <div className="flex items-center space-x-4">
                    <button
                      className={
                        `flex items-center space-x-1 transition-colors disabled:opacity-50 ` +
                        (hasLiked ? "text-red-500" : "text-gray-500")
                      }
                      onClick={() => handleLike(post._id)}
                      disabled={loadingIds[post._id]}
                    >
                      <span className="text-xl">❤️</span>
                      <span className="text-sm">{post.likes?.length || 0}</span>
                    </button>
                    <div className="flex items-center space-x-1 text-gray-500">
                      <span className="text-xl">💬</span>
                      <span className="text-sm">
                        {post.comments?.length || 0} Comment
                        {post.comments?.length !== 1 ? "s" : ""}
                      </span>
                    </div>
                  </div>
                  {user?.role === "admin" && (
                    <button
                      onClick={() => openDeletePostModal(post._id)}
                      className="flex items-center space-x-1 text-sm text-red-600 transition-colors hover:text-red-800"
                      disabled={loadingIds[post._id]}
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="w-4 h-4"
                        viewBox="0 0 20 20"
                        fill="currentColor"
                      >
                        <path
                          fillRule="evenodd"
                          d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm6 0a1 1 0 10-2 0v6a1 1 0 102 0V8z"
                          clipRule="evenodd"
                        />
                      </svg>
                      <span>Delete Post</span>
                    </button>
                  )}
                </div>

                {/* Comments */}
                <div className="mt-2 space-y-2">
                  {commentsToShow.map((comment) => (
                    <div
                      key={comment._id}
                      className="flex items-start p-3 space-x-3 bg-gray-100 rounded-xl"
                    >
                      <div className="flex items-center justify-center flex-shrink-0 w-8 h-8 text-sm font-semibold text-white bg-[#074c77] rounded-full">
                        {comment.userId?.name ? comment.userId.name[0] : "U"}
                      </div>

                      <div className="flex-1">
                        <div className="flex items-center space-x-2">
                          <span className="font-semibold text-gray-800">
                            {comment.userId?.name || "Unknown User"}
                          </span>
                          <span className="text-xs text-gray-400">
                            {new Date(comment.createdAt).toLocaleTimeString(
                              [],
                              {
                                hour: "2-digit",
                                minute: "2-digit",
                              }
                            )}
                          </span>
                        </div>
                        <p className="text-gray-700">{comment.text}</p>
                      </div>

                      {user?.role === "admin" && (
                        <button
                          onClick={() =>
                            openDeleteCommentModal(post._id, comment._id)
                          }
                          className="ml-2 text-xs text-red-500 transition-colors hover:underline"
                        >
                          ❌
                        </button>
                      )}
                    </div>
                  ))}

                  {shownCount < post.comments.length && (
                    <button
                      className="mt-1 text-sm font-medium text-blue-500 transition-colors hover:text-blue-700"
                      onClick={() =>
                        setCommentDisplayCount((prev) => ({
                          ...prev,
                          [post._id]: Math.min(
                            (prev[post._id] || 2) + 4,
                            post.comments.length
                          ),
                        }))
                      }
                    >
                      Show More Comments ({post.comments.length - shownCount}{" "}
                      more)
                    </button>
                  )}
                </div>

                {/* Add Comment */}
                <CommentBox
                  postId={post._id}
                  commentText={commentText}
                  setCommentText={setCommentText}
                  handleComment={handleComment}
                  loadingIds={loadingIds}
                />
              </div>
            );
          })}
        </>
      )}

      {/* Pagination */}
      {user && renderPagination()}

      {/* Custom Confirmation Modal */}
      <ConfirmationModal
        isOpen={isModalOpen}
        title={`Confirm Deletion`}
        message={`Are you sure you want to delete this ${itemType}? This action cannot be undone.`}
        onConfirm={handleModalConfirm}
        onCancel={() => setIsModalOpen(false)}
      />
    </div>
  );
};

export default CommunityFeed;
