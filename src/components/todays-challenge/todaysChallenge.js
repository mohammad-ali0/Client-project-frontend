"use client";

import React, { useState } from "react";
import axios from "axios";
import useAuthToken from "@/hooks/useAuthToken";
import { API_URL } from "@/config/urls";

const TodaysChallenges = () => {
  const [file, setFile] = useState(null);
  const [uploadedFile, setUploadedFile] = useState(null);
  const [message, setMessage] = useState("");
  const token = useAuthToken();

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) {
      setMessage("❌ Please select an audio file first");
      return;
    }

    console.log("Current auth token:", token);

    const formData = new FormData();
    formData.append("userAudio", file);

    try {
      setMessage("⏳ Uploading...");
      const res = await axios.post(`${API_URL}/audio/upload`, formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
        },
      });

      // Set uploaded file URL
      const audioURL = res.data.userAudioURL;
      console.log("Uploaded audio URL:", audioURL);
      setUploadedFile(audioURL);
      setMessage("✅ Upload successful!");
    } catch (err) {
      console.error(err);
      setMessage("❌ Upload failed!");
    }
  };

  const handleShareToFeed = async () => {
    if (!uploadedFile) return;

    try {
      // 1️⃣ Share audio to feed
      await axios.post(
        `${API_URL}/feed`,
        { userAudioURL: uploadedFile },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      // 2️⃣ Award points for sharing
      await axios.post(
        `${API_URL}/leaderboard/update`,
        { activityType: "shared-recording" }, // matches backend logic
        { headers: { Authorization: `Bearer ${token}` } }
      );

      alert("🎉 Audio shared to feed! +3 points awarded");
      setUploadedFile(null);
      setFile(null);
      setMessage("");
    } catch (err) {
      console.error(err);
      alert("❌ Failed to share audio to feed.");
    }
  };

  return (
    <div className="max-w-md p-6 mx-auto bg-white border border-gray-200 shadow-lg rounded-xl">
      <h2 className="text-2xl font-bold mb-6 text-center text-[#074c77]">
        🎵 Upload Your Audio
      </h2>

      <form
        onSubmit={handleUpload}
        className="flex flex-col items-center space-y-4"
      >
        <label className="flex flex-col items-center w-full px-4 py-6 tracking-wide text-gray-600 uppercase transition-all duration-200 ease-in-out bg-gray-100 border border-dashed rounded-lg shadow-md cursor-pointer hover:bg-gray-200 hover:text-gray-700">
          <span className="text-sm font-medium">
            {file ? file.name : "Click to select an audio file"}
          </span>
          <input
            type="file"
            accept="audio/*"
            className="hidden"
            onChange={(e) => setFile(e.target.files[0])}
          />
        </label>

        <button
          type="submit"
          className={`w-full py-2 px-4 text-white font-semibold rounded-lg shadow-md transition-colors duration-300 ease-in-out ${
            file
              ? "bg-[#074c77] hover:bg-[#0a5a8f]"
              : "bg-gray-400 cursor-not-allowed"
          }`}
          disabled={!file}
        >
          {message.includes("Uploading") ? "⏳ Uploading..." : "Upload Audio"}
        </button>
      </form>

      {message && (
        <p
          className={`mt-4 text-center text-sm font-medium ${
            message.includes("❌") ? "text-red-600" : "text-green-600"
          }`}
        >
          {message}
        </p>
      )}

      {uploadedFile && (
        <div className="p-4 mt-6 rounded-lg shadow-inner bg-gray-50">
          <p className="mb-2 font-semibold text-[#074c77]">
            ▶️ Uploaded Audio:
          </p>
          <audio
            controls
            src={uploadedFile}
            className="w-full border border-gray-300 rounded-lg"
          />
          <button
            onClick={handleShareToFeed}
            className="mt-2 px-4 py-2 bg-[#074c77] text-white rounded-lg"
          >
            Share
          </button>
        </div>
      )}
    </div>
  );
};

export default TodaysChallenges;
