"use client";

import React, { useEffect, useState } from "react";
import { PlusCircle, Leaf, UserCog, Sun, Cloud, Snowflake } from "lucide-react";
import axios from "axios";
import { API_URL } from "@/config/urls";

// Confirmation modal similar to CommunityFeed
const ConfirmationModal = ({ isOpen, title, message, onConfirm, onCancel }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
      <div className="max-w-md p-6 bg-white shadow-2xl rounded-2xl">
        <h3 className="mb-4 text-xl font-bold text-gray-800">{title}</h3>
        <p className="mb-6 text-gray-600">{message}</p>
        <div className="flex justify-end gap-4">
          <button
            onClick={onCancel}
            className="px-4 py-2 font-medium text-gray-700 bg-gray-200 rounded-lg hover:bg-gray-300"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className="px-4 py-2 font-medium text-white bg-green-600 rounded-lg hover:bg-green-700"
          >
            Confirm
          </button>
        </div>
      </div>
    </div>
  );
};

// Modal for creating a tip
const AppModal = ({ isOpen, title, children, onCancel }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-60 backdrop-blur-sm">
      <div className="relative w-11/12 max-w-lg p-8 mx-auto bg-white shadow-2xl rounded-2xl">
        <button
          onClick={onCancel}
          className="absolute text-gray-400 top-4 right-4 hover:text-gray-600"
        >
          ✕
        </button>
        <h3 className="mb-6 text-2xl font-bold text-gray-800">{title}</h3>
        {children}
      </div>
    </div>
  );
};

const DailyTip = () => {
  const [tips, setTips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [user, setUser] = useState({ role: "admin" });
  const [token, setToken] = useState(null);

  const [showAll, setShowAll] = useState(false);

  // Admin form state
  const [quote, setQuote] = useState("");
  const [ecoTip, setEcoTip] = useState("");
  const [tipDate, setTipDate] = useState(new Date().toISOString().slice(0, 10));
  const [success, setSuccess] = useState("");
  const [adminError, setAdminError] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);

  const showFeedback = (msg, type = "success") => {
    if (type === "success") {
      setSuccess(msg);
      setAdminError("");
    } else {
      setAdminError(msg);
      setSuccess("");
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

  const fetchTips = async (all = false) => {
    setLoading(true);
    setError("");
    try {
      const url = all ? `${API_URL}/tips` : `${API_URL}/tips?latest=true`;
      const response = await fetch(url);
      const data = await response.json();

      if (!response.ok)
        throw new Error(data.message || "Failed to fetch tips.");

      if (all) {
        setTips(data);
      } else {
        // Show only the most recent tip
        setTips(data.length ? [data[0]] : []);
      }
    } catch (err) {
      setError("Failed to fetch tips. Please try again later.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTips();
  }, []);

  const handlePostTip = async () => {
    if (!quote || !ecoTip || !tipDate) {
      showFeedback("Quote, eco tip, and date are required!", "error");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/tips`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ quote, ecoTip, date: tipDate }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to post tip.");

      setTips((prev) => [data, ...prev]);
      showFeedback("Tip posted successfully!");
      setQuote("");
      setEcoTip("");
      setIsModalOpen(false);
    } catch (err) {
      showFeedback(`Failed to post tip: ${err.message}`, "error");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const getWeatherIcon = () => {
    const month = new Date().getMonth();
    if (month >= 2 && month <= 4)
      return <Sun className="w-8 h-8 text-yellow-500" />;
    if (month >= 5 && month <= 7)
      return <Cloud className="w-8 h-8 text-gray-400" />;
    if (month >= 8 && month <= 10)
      return <Leaf className="w-8 h-8 text-orange-500" />;
    return <Snowflake className="w-8 h-8 text-blue-400" />;
  };

  return (
    <div className="min-h-screen p-4 bg-gray-50 md:p-8 lg:p-12">
      <header className="flex items-center justify-between max-w-5xl mx-auto mb-8">
        <h1 className="text-4xl font-extrabold tracking-tight text-transparent bg-clip-text bg-gradient-to-br from-[#074c77] to-[#2886c0]">
          Daily Tips
        </h1>
        {getWeatherIcon()}
      </header>

      <main className="max-w-5xl mx-auto space-y-8">
        {user?.role === "admin" && (
          <section className="p-6 bg-white shadow-xl rounded-2xl hover:shadow-2xl">
            {/* <div className="flex items-center gap-3 mb-4">
              <UserCog className="text-gray-600" />
              <h2 className="text-2xl font-bold text-gray-700">
                Admin Controls
              </h2>
            </div> */}

            <div className="flex flex-wrap gap-4 mt-6">
              <button
                onClick={() => {
                  setShowAll(false);
                  fetchTips(false);
                }}
                className="flex items-center gap-2 px-6 py-3 font-semibold text-white bg-[#074c77] rounded-full shadow-lg hover:bg-blue-700"
              >
                <Leaf size={20} /> Daily Tip
              </button>
              <button
                onClick={() => {
                  setShowAll(true);
                  fetchTips(true);
                }}
                className="flex items-center gap-2 px-6 py-3 font-semibold text-white bg-[#074c77] rounded-full shadow-lg hover:bg-indigo-700"
              >
                <Leaf size={20} /> All Tips
              </button>
              <button
                onClick={() => setIsModalOpen(true)}
                className="flex items-center gap-2 px-6 py-3 font-semibold text-white bg-[#074c77] rounded-full shadow-lg hover:bg-green-700"
              >
                <PlusCircle size={20} /> Create New Tip
              </button>
            </div>
          </section>
        )}

        <section className="space-y-6">
          <h2 className="text-3xl font-extrabold text-gray-700">
            {showAll ? "All Tips" : "Today's Tip"}
          </h2>
          {loading ? (
            <div className="flex items-center justify-center p-12">
              <div className="w-12 h-12 border-4 border-t-4 border-gray-200 rounded-full animate-spin border-t-green-500"></div>
            </div>
          ) : error ? (
            <div className="p-6 text-center text-white bg-red-500 rounded-xl">
              {error}
            </div>
          ) : tips.length > 0 ? (
            tips.map((t) => (
              <div
                key={t._id}
                className="p-6 bg-white shadow-xl rounded-2xl hover:shadow-2xl"
              >
                <p className="mb-2 text-sm text-gray-400">
                  {new Date(t.date).toLocaleDateString("en-US", {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })}
                </p>
                <h3 className="mb-2 text-xl italic font-semibold text-gray-700">
                  "{t.quote}"
                </h3>
                <p className="text-gray-600">{t.ecoTip}</p>
              </div>
            ))
          ) : (
            <div className="p-6 text-center text-gray-500 bg-gray-100 rounded-xl">
              No tips available. Check back later!
            </div>
          )}
        </section>
      </main>

      {/* Modal for creating a tip */}
      <AppModal
        isOpen={isModalOpen}
        title="Create a New Eco Tip"
        onCancel={() => {
          setIsModalOpen(false);
          setAdminError("");
          setSuccess("");
        }}
      >
        <div className="space-y-4">
          {adminError && (
            <div className="p-3 mb-4 text-red-700 bg-red-100 rounded-xl">
              {adminError}
            </div>
          )}
          {success && (
            <div className="p-3 mb-4 text-green-700 bg-green-100 rounded-xl">
              {success}
            </div>
          )}

          <label className="block mb-1 text-sm font-medium text-gray-700">
            Tip Date
          </label>
          <input
            type="date"
            value={tipDate}
            onChange={(e) => setTipDate(e.target.value)}
            className="w-full p-3 mb-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
          />

          <label className="block mb-1 text-sm font-medium text-gray-700">
            Quote
          </label>
          <input
            type="text"
            placeholder="Quote"
            value={quote}
            onChange={(e) => setQuote(e.target.value)}
            className="w-full p-3 mb-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
          />

          <label className="block mb-1 text-sm font-medium text-gray-700">
            Eco Tip
          </label>
          <textarea
            placeholder="Eco Tip"
            value={ecoTip}
            onChange={(e) => setEcoTip(e.target.value)}
            className="w-full h-32 p-3 border rounded-lg resize-y focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
          />

          <div className="flex justify-end gap-3 pt-4">
            <button
              onClick={handlePostTip}
              className="px-6 py-3 text-white bg-green-600 rounded-full shadow-lg hover:bg-green-700"
            >
              Post Tip
            </button>
            <button
              onClick={() => {
                setIsModalOpen(false);
                setAdminError("");
                setSuccess("");
              }}
              className="px-6 py-3 font-semibold text-gray-700 bg-gray-200 rounded-full shadow-lg hover:bg-gray-300"
            >
              Cancel
            </button>
          </div>
        </div>
      </AppModal>
    </div>
  );
};

export default DailyTip;
