import { useState } from "react";
import { Network } from "lucide-react";

interface LoginProps {
  onLogin: (username: string, roomId: string) => void;
}

export default function Login({ onLogin }: LoginProps) {
  const [username, setUsername] = useState("");
  const [roomId, setRoomId] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (username.trim() && roomId.trim()) {
      onLogin(username.trim(), roomId.trim());
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#181A20]">
      <div className="w-full max-w-sm bg-white rounded-xl shadow-xl p-8 flex flex-col items-center">
        <div className="mb-4 flex flex-col items-center">
          <Network className="w-10 h-10 text-blue-500 mb-2" />
          <h2 className="text-2xl font-bold text-gray-800 mb-1">
            Login / Join Room
          </h2>
          <p className="text-sm text-gray-400">
            Enter your username and room ID to join
          </p>
        </div>
        <form className="w-full space-y-5" onSubmit={handleSubmit}>
          <div>
            <label
              className="block text-gray-500 font-medium mb-1"
              htmlFor="username"
            >
              Username
            </label>
            <input
              id="username"
              type="text"
              className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-400 text-lg text-gray-800 bg-white"
              placeholder="Your name"
              value={username}
              onChange={e => setUsername(e.target.value)}
              autoFocus
            />
          </div>
          <div>
            <label
              className="block text-gray-500 font-medium mb-1"
              htmlFor="roomId"
            >
              Room ID
            </label>
            <input
              id="roomId"
              type="text"
              className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-400 text-lg text-gray-800 bg-white"
              placeholder="e.g. Room 101"
              value={roomId}
              onChange={e => setRoomId(e.target.value)}
            />
          </div>
          <button
            type="submit"
            className="w-full py-3 rounded-lg bg-blue-500 hover:bg-blue-600 text-white font-semibold text-lg shadow-md transition"
          >
            Join Room
          </button>
        </form>
        <div className="mt-6 text-xs text-gray-400 text-center">
          <span>CyberNetSim &copy; 2025</span>
        </div>
      </div>
    </div>
  );
}
