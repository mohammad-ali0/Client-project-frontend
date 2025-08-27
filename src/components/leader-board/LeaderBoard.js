"use client";

import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import axios from "axios";
import { API_URL } from "@/config/urls";

// Reusable modal component
const Modal = ({ show, onClose, title, message, type }) => {
  if (!show) return null;

  const modalClasses = {
    success: "bg-green-100 border-green-400 text-green-700",
    error: "bg-red-100 border-red-400 text-red-700",
  };

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-600 bg-opacity-50">
      <div
        className={`rounded-xl border ${modalClasses[type]} shadow-lg p-6 w-full max-w-sm`}
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold">{title}</h3>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="w-6 h-6"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>
        <p className="text-sm">{message}</p>
      </div>
    </div>,
    typeof window !== "undefined" ? document.body : null
  );
};

const LeaderBoard = () => {
  const [token, setToken] = useState("");
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState("");
  const [modal, setModal] = useState({
    show: false,
    title: "",
    message: "",
    type: "",
  });

  const actions = [
    {
      key: "completed-challenge",
      label: "Complete Challenge",
      hint: "Do a daily challenge",
      points: 2,
    },
    {
      key: "shared-recording",
      label: "Share Recording",
      hint: "Share your recording",
      points: 3,
    },
    {
      key: "liked-commented",
      label: "Like/Comment",
      hint: "Interact with posts",
      points: 1,
    },
  ];

  // Only access localStorage on client
  useEffect(() => {
    const storedToken = localStorage.getItem("token");
    if (storedToken) setToken(storedToken);
  }, []);

  const fetchLeaderboard = async () => {
    if (!token) return;
    setLoading(true);
    setError("");
    try {
      const res = await axios.get(`${API_URL}/leaderboard/weekly`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setLeaderboard(res.data || []);
    } catch (err) {
      console.error(err);
      setError("Failed to fetch leaderboard.");
    } finally {
      setLoading(false);
    }
  };

  const updatePoints = async (activityType) => {
    if (!token) return;
    setUpdating(true);
    try {
      await axios.post(
        `${API_URL}/leaderboard/update`,
        { activityType },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setModal({
        show: true,
        title: "Success",
        message: "Points updated!",
        type: "success",
      });
      fetchLeaderboard();
    } catch (err) {
      console.error(err);
      const errorMsg = err.response?.data?.error || "Update failed";
      setModal({
        show: true,
        title: "Error",
        message: errorMsg,
        type: "error",
      });
    } finally {
      setUpdating(false);
    }
  };

  const getMedal = (idx) => ["🥇", "🥈", "🥉"][idx] || `${idx + 1}`;

  useEffect(() => {
    if (token) fetchLeaderboard();
  }, [token]);

  return (
    <div className="min-h-screen p-4 font-sans text-gray-800 bg-gray-50 sm:p-8">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Progress Tracker */}
        <div className="p-6 bg-white border border-gray-200 shadow-xl rounded-2xl">
          <h2 className="mb-4 text-xl font-bold text-gray-900">
            Progress Tracker
          </h2>
          <div className="grid gap-4 sm:grid-cols-3">
            {actions.map((action) => (
              <div
                key={action.key}
                className="px-6 py-4 text-left border shadow-sm rounded-xl bg-gradient-to-br from-indigo-50 to-purple-50"
              >
                <div className="text-base font-semibold text-gray-800">
                  {action.label}
                </div>
                <div className="mt-1 text-sm font-medium text-[#074c77]">
                  {action.hint}
                </div>
                <div className="mt-1 text-sm font-medium text-gray-500">
                  Points: {action.points}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Weekly Leaderboard */}
        <div className="p-6 bg-white border border-gray-200 shadow-xl rounded-2xl">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-gray-900">
              Weekly Leaderboard
            </h2>
            <button
              onClick={fetchLeaderboard}
              disabled={loading}
              className="flex items-center gap-1 px-4 py-2 text-sm font-medium text-gray-700 transition-colors duration-200 bg-gray-100 border rounded-full hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={1.5}
                stroke="currentColor"
                className={`w-4 h-4 ${loading ? "animate-spin" : ""}`}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181-3.183a8.25 8.25 0 0113.803-3.7M4.053 18.067L7.235 14.885m14.454-3.58a8.25 8.25 0 01-13.803 3.7l-3.181 3.182"
                />
              </svg>
              Refresh
            </button>
          </div>

          {loading ? (
            <ul className="space-y-3">
              {Array.from({ length: 5 }).map((_, i) => (
                <li
                  key={i}
                  className="h-16 bg-gray-100 rounded-xl animate-pulse"
                />
              ))}
            </ul>
          ) : error ? (
            <p className="py-12 text-center text-red-500">{error}</p>
          ) : leaderboard.length === 0 ? (
            <p className="py-12 text-center text-gray-500">
              No leaderboard data available.
            </p>
          ) : (
            <ul className="space-y-3">
              {leaderboard.slice(0, 10).map((user, idx) => (
                <li
                  key={user._id}
                  className="flex items-center justify-between p-4 border rounded-xl shadow-sm transition-transform hover:scale-[1.01] bg-white hover:bg-gray-50"
                >
                  <div className="flex items-center gap-4">
                    <span className="w-8 text-xl font-bold text-center">
                      {getMedal(idx)}
                    </span>
                    <div className="flex-shrink-0 w-12 h-12 overflow-hidden bg-gray-200 rounded-full">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                        strokeWidth={1.5}
                        stroke="currentColor"
                        className="w-full h-full p-1 text-gray-400"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 19.5a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.313-.238-7.949-.664z"
                        />
                      </svg>
                    </div>
                    <div className="flex flex-col">
                      <span className="font-semibold leading-tight text-gray-900">
                        {user?.userId?.name || "User"}
                      </span>
                      <span className="text-sm text-gray-500">
                        Streak: {user?.streak || 0} days
                      </span>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-lg font-bold text-[#074c77]">
                      {user?.weeklyPoints || 0} pts
                    </div>
                    <div className="mt-1 text-xs text-gray-500">
                      Total: {user?.totalPoints || 0}
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <Modal
        show={modal.show}
        onClose={() => setModal({ ...modal, show: false })}
        title={modal.title}
        message={modal.message}
        type={modal.type}
      />
    </div>
  );
};

export default LeaderBoard;
