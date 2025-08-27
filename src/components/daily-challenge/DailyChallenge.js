"use client";
import { API_URL } from "@/config/urls";
import React, { useEffect, useRef, useState } from "react";

const ITEMS_PER_PAGE = 5;

const DailyChallenge = () => {
  const [challenge, setChallenge] = useState(null);
  const [history, setHistory] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [recording, setRecording] = useState(false);
  const [mediaRecorder, setMediaRecorder] = useState(null);
  const [userAudioURL, setUserAudioURL] = useState(null);
  const [dates, setDates] = useState([]);
  const [selectedDate, setSelectedDate] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const chunksRef = useRef([]);

  // Initial fetch
  useEffect(() => {
    fetchChallenge("today");
    fetchHistory();
    fetchDates();
  }, []);

  const fetchChallenge = async (typeOrDate) => {
    try {
      let url = "";
      if (typeOrDate === "today")
        url = `${API_URL}/challenges/today?_t=${Date.now()}`;
      else if (typeOrDate === "random")
        url = `${API_URL}/challenges/random?_t=${Date.now()}`;
      else url = `${API_URL}/${typeOrDate}`;

      const res = await fetch(url);
      const data = await res.json();
      setChallenge(data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchHistory = async () => {
    try {
      const res = await fetch(`${API_URL}/responses/history`);
      if (!res.ok) {
        throw new Error(`Failed to fetch history: ${res.status}`);
      }
      const data = await res.json();
      setHistory(Array.isArray(data) ? data : [data]);
      setCurrentPage(1); // reset page on new fetch
    } catch (err) {
      console.error("❌ fetchHistory error:", err);
      setHistory([]);
    }
  };

  const fetchDates = async () => {
    try {
      const res = await fetch(`${API_URL}/challenges/dates`);
      const data = await res.json();
      setDates(data);
    } catch (err) {
      console.error(err);
    }
  };

  // const handleSearch = async () => {
  //   if (!searchTerm) return;
  //   try {
  //     const res = await fetch(
  //       `${API_URL}/responses/search?query=${encodeURIComponent(searchTerm)}`
  //     );
  //     const data = await res.json();
  //     setSearchResults(data);
  //   } catch (err) {
  //     console.error(err);
  //   }
  // };

  // Recording
  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      setMediaRecorder(recorder);
      chunksRef.current = [];

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: "audio/wav" });
        const url = URL.createObjectURL(blob);
        setUserAudioURL(url);
        uploadRecording(blob);
      };

      recorder.start();
      setRecording(true);
    } catch (err) {
      console.error("Error starting recording", err);
      alert("Could not start recording. Please allow microphone access.");
    }
  };

  const stopRecording = () => {
    if (mediaRecorder) {
      mediaRecorder.stop();
      setRecording(false);
    }
  };

  const uploadRecording = async (blob) => {
    if (!challenge) return;
    const formData = new FormData();
    formData.append("userAudio", blob, "recording.wav");
    formData.append("challengeId", challenge._id);
    formData.append("isPublic", false);

    try {
      await fetch(`${API_URL}/responses`, {
        method: "POST",
        body: formData,
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`, // auth দরকার হলে
        },
      });

      await fetch(`${API_URL}/leaderboard/update`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify({ activityType: "completed-challenge" }),
      });

      alert("✅ Recording uploaded successfully! (+2 points earned)");
      fetchHistory();
    } catch (err) {
      console.error("Upload failed", err);
      alert("❌ Upload failed. Try again.");
    }
  };

  // Pagination
  const indexOfLast = currentPage * ITEMS_PER_PAGE;
  const indexOfFirst = indexOfLast - ITEMS_PER_PAGE;
  const currentHistory = history.slice(indexOfFirst, indexOfLast);
  const totalPages = Math.ceil(history.length / ITEMS_PER_PAGE);

  const goToPage = (page) => {
    if (page < 1 || page > totalPages) return;
    setCurrentPage(page);
  };

  return (
    <div className="max-w-4xl p-6 mx-auto space-y-8">
      {/* Control Buttons */}
      <div className="flex flex-wrap gap-4 mb-6">
        <button
          onClick={() => fetchChallenge("today")}
          className="px-4 py-2 font-semibold text-white bg-[#074c77] rounded hover:bg-indigo-600"
        >
          Today's Challenge
        </button>
        <button
          onClick={() => fetchChallenge("random")}
          className="px-4 py-2 font-semibold text-white bg-[#074c77] rounded hover:bg-purple-600"
        >
          Random Challenge
        </button>
        <div className="flex items-center gap-2">
          <label htmlFor="challenge-date" className="font-medium text-gray-700">
            Pick a Date:
          </label>
          <input
            id="challenge-date"
            type="date"
            value={selectedDate}
            onChange={(e) => {
              setSelectedDate(e.target.value);
              if (e.target.value) fetchChallenge(e.target.value);
            }}
            className="px-4 py-2 border rounded"
            max={new Date().toISOString().split("T")[0]}
          />
        </div>
        {/* <input
          type="text"
          placeholder="Search challenges..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="flex-1 px-4 py-2 border rounded"
        /> */}
        {/* <button
          onClick={handleSearch}
          className="px-4 py-2 font-semibold text-white bg-[#074c77] rounded hover:bg-green-600"
        >
          Search
        </button> */}
      </div>

      {/* Search Results */}
      {searchResults.length > 0 && (
        <div className="p-4 mb-6 border border-gray-200 rounded bg-gray-50">
          <h3 className="mb-2 font-semibold text-gray-700">Search Results:</h3>
          <ul className="space-y-2">
            {searchResults.map((c) => (
              <li
                key={c._id}
                className="p-2 border rounded cursor-pointer hover:bg-gray-100"
                onClick={() => setChallenge(c)}
              >
                {c.title} - {new Date(c.date).toLocaleDateString()}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Current Challenge */}
      {challenge ? (
        <div className="p-6 border border-indigo-100 shadow-lg bg-gradient-to-r from-indigo-50 via-white to-indigo-50 rounded-xl">
          <h2 className="mb-2 text-3xl font-bold text-[#074c77]">
            {challenge.title}
          </h2>
          <p className="mb-4 text-gray-700">{challenge.promptText}</p>

          {/* Recording Controls */}
          <div className="flex gap-4 mb-4">
            {!recording ? (
              <button
                onClick={startRecording}
                className="flex items-center justify-center flex-1 gap-2 px-4 py-2 text-white transition-colors bg-[#074c77] rounded-lg hover:bg-green-600"
              >
                🎙 Start Recording
              </button>
            ) : (
              <button
                onClick={stopRecording}
                className="flex items-center justify-center flex-1 gap-2 px-4 py-2 text-white transition-colors bg-red-500 rounded-lg hover:bg-red-600"
              >
                ⏹ Stop Recording
              </button>
            )}
          </div>

          {/* User Recording Preview */}
          {userAudioURL && (
            <div className="p-4 mt-4 bg-white border border-gray-200 rounded-lg shadow-inner">
              <h3 className="mb-2 font-semibold text-gray-700">
                Your Recording
              </h3>
              <audio controls src={userAudioURL} className="w-full rounded" />
            </div>
          )}
        </div>
      ) : (
        <p className="text-center text-gray-500">Loading challenge...</p>
      )}

      {/* Past Attempts with Pagination */}
      <div className="p-6 bg-white border border-gray-100 shadow-lg rounded-xl">
        <h2 className="mb-4 text-2xl font-bold text-gray-700">
          Previous Attempts
        </h2>
        {currentHistory.length > 0 ? (
          <>
            <ul className="space-y-4">
              {currentHistory.map((item) => (
                <li
                  key={item._id}
                  className="p-4 transition-shadow border border-gray-200 rounded-lg hover:shadow-md"
                >
                  <div className="flex items-center justify-between mb-2">
                    <span
                      className={`px-3 py-1 rounded-full text-white font-semibold ${
                        item.comparison?.overallScore >= 80
                          ? "bg-green-500"
                          : item.comparison?.overallScore >= 50
                          ? "bg-yellow-500"
                          : "bg-red-500"
                      }`}
                    >
                      {item.comparison?.overallScore ?? "N/A"}%
                    </span>
                    <span className="text-sm text-gray-400">
                      {new Date(item.createdAt).toLocaleDateString()}{" "}
                      {new Date(item.createdAt).toLocaleTimeString()}
                    </span>
                  </div>

                  <audio
                    controls
                    src={`http://localhost:8080${item.userAudioURL}`}
                    className="w-full mb-2 rounded"
                  />

                  {item.comparison && (
                    <div className="grid grid-cols-2 gap-2 mt-2 text-sm text-gray-700 md:grid-cols-5">
                      <div>🎵 f0: {item.comparison.f0Score}</div>
                      <div>💡 Intensity: {item.comparison.intensityScore}</div>
                      <div>⚡ Rate: {item.comparison.rateScore}</div>
                      <div>📈 Stability: {item.comparison.stabilityScore}</div>
                      <div>🏆 Overall: {item.comparison.overallScore}</div>
                    </div>
                  )}

                  {item.recommendations?.length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-3">
                      {item.recommendations.map((rec) => (
                        <span
                          key={rec._id}
                          className="px-2 py-1 text-sm text-indigo-700 bg-indigo-100 rounded-full"
                        >
                          {rec.text}
                        </span>
                      ))}
                    </div>
                  )}
                </li>
              ))}
            </ul>

            {/* Pagination Controls */}
            <div className="flex justify-center gap-3 mt-4">
              <button
                onClick={() => goToPage(currentPage - 1)}
                disabled={currentPage === 1}
                className="px-3 py-1 text-white bg-gray-400 rounded disabled:opacity-50"
              >
                Prev
              </button>
              <span className="px-3 py-1 text-gray-700">
                {currentPage} / {totalPages}
              </span>
              <button
                onClick={() => goToPage(currentPage + 1)}
                disabled={currentPage === totalPages}
                className="px-3 py-1 text-white bg-gray-400 rounded disabled:opacity-50"
              >
                Next
              </button>
            </div>
          </>
        ) : (
          <p className="text-gray-500">
            No attempts yet. Start recording to see your attempts here!
          </p>
        )}
      </div>
    </div>
  );
};

export default DailyChallenge;
