import { useState, useRef, useEffect, useCallback } from "react";

import { useSocketContext } from "../context/socketContext";
import { Socket } from "socket.io-client";
import { usePeerContext } from "../context/peerContext";

export const Lobby = () => {
  const [username, setUsername] = useState("");
  const [targetUser, setTargetUser] = useState("");
  const [myStream, setMyStream] = useState(null);
  const [remoteStream, setRemoteStream] = useState(null);
  const [isOnCall, setIsOnCall] = useState(false);

  const localVideoRef = useRef(null);
  const remoteVideoRef = useRef(null);

  const {
    createOffer,
    createAnswer,
    handleRemoteCandidate,
    setRemoteAnswer,
    sendMyStream,
    isPeerTrigger,
    peer,
    stopPeerConnection,
  } = usePeerContext2();
  const { socket } = useSocketContext();

  const handleRegister = () => {
    if (!username || !targetUser || !socket) return;

    socket.emit("register", username.replaceAll(" ", ""));

    localStorage.setItem("targetUser", targetUser.replaceAll(" ", ""));
    localStorage.setItem("loginUser", username.replaceAll(" ", ""));
  };

  const getLocalStorageItem = (itemKey) => {
    const item = localStorage.getItem(itemKey);
    return item;
  };

  const handleVideoCall = async () => {
    try {
      if (isOnCall) return;
      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true,
      });

      setMyStream(stream);

      sendMyStream(stream);

      const offer = await createOffer();

      const targetUser = getLocalStorageItem("targetUser");
      const loginUser = getLocalStorageItem("loginUser");

      if (!targetUser) return;

      console.log(offer);

      socket.emit("call-user", {
        username: targetUser,
        offer: offer,
        from: loginUser,
      });

      setIsOnCall(true);
    } catch (err) {
      console.error("Failed to open camera", err);
    }
  };

  const handleIncomingCall = useCallback(
    async ({ username, offer, from }) => {
      if (isOnCall) return;

      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true,
      });

      setMyStream(stream);
      sendMyStream(stream);

      const ans = await createAnswer(offer);

      setIsOnCall(true);
      socket.emit("call-accepted", { from, answer: ans });
    },
    [createAnswer, peer, socket],
  );

  const handleCallAccepted = useCallback(
    async ({ answer, from }) => {
      await setRemoteAnswer(answer);
    },
    [peer],
  );

  const handleHangupCall = () => {
    if (!isOnCall) return;

    stopPeerConnection({
      myStream,
      localVideoRef,
      setRemoteStream,
      setMyStream,
      remoteVideoRef,
    });

    setIsOnCall(false);

    const targetUser = getLocalStorageItem("targetUser");

    if (!targetUser) return alert("Cant hangup call, something went wrong");
    console.log(targetUser);
    socket.emit("call:ended", { to: targetUser });
  };

  const handleRemoteCallEnded = useCallback(
    ({ callended }) => {
      if (!callended || !isOnCall) return;

      stopPeerConnection({
        myStream,
        localVideoRef,
        setRemoteStream,
        setMyStream,
        remoteVideoRef,
      });
      setIsOnCall(false);
    },
    [isOnCall],
  );

  useEffect(() => {
    if (peer) {
      peer.onicecandidate = (event) => {
        if (!event.candidate) return;

        const targetUser = getLocalStorageItem("targetUser");
        const loginUser = getLocalStorageItem("loginUser");
        if (!targetUser || !loginUser) return;

        socket.emit("ice-candidate", {
          from: loginUser,
          to: targetUser,
          candidate: event.candidate,
        });
      };

      peer.ontrack = (event) => {
        if (event?.streams?.[0]) {
          setRemoteStream(event.streams[0]);
        }
      };
    }

    if (!socket) return;
    socket.on("ice-candidate", handleRemoteCandidate);

    return () => {
      socket.off("ice-candidate", handleRemoteCandidate);
      if (peer) peer.onicecandidate = null;
    };
  }, [peer, socket, handleRemoteCandidate, isPeerTrigger]);

  useEffect(() => {
    if (localVideoRef.current && myStream) {
      localVideoRef.current.srcObject = myStream;
    }
  }, [myStream]);

  useEffect(() => {
    if (remoteVideoRef.current && remoteStream) {
      remoteVideoRef.current.srcObject = remoteStream;
    }
  }, [remoteStream]);

  useEffect(() => {
    socket.on("call-user", handleIncomingCall);
    socket.on("call-accepted", handleCallAccepted);
    socket.on("call:ended", handleRemoteCallEnded);

    return () => {
      socket.off("call-user", handleIncomingCall);
      socket.off("call-accepted", handleCallAccepted);
      socket.off("call:ended", handleRemoteCallEnded);
    };
  }, [handleIncomingCall, handleCallAccepted, handleRemoteCallEnded]);

  return (
    <div className="flex flex-col gap-6 p-4">
      {/* Controls */}
      <div className="flex gap-3">
        <input
          className="bg-zinc-700 text-white px-3 py-2 rounded"
          type="text"
          placeholder="Your name"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
        />
        <input
          className="bg-zinc-700 text-white px-3 py-2 rounded"
          type="text"
          placeholder="User to call"
          value={targetUser}
          onChange={(e) => setTargetUser(e.target.value)}
        />
        <button
          onClick={handleRegister}
          className="bg-zinc-500 text-white px-4 py-2 rounded-xl hover:bg-zinc-600 transition"
        >
          Register
        </button>
      </div>

      {/* Video Screens */}
      <div className="flex flex-col md:flex-row gap-4">
        {/* Local Stream */}
        <div className="video-container h-72 lg:h-100 w-full lg:w-150  bg-zinc-800 rounded-lg overflow-hidden relative">
          <span className="absolute top-2 left-2 bg-black text-white px-2 py-1 text-xs rounded z-10">
            Me (Local)
          </span>
          <video
            ref={localVideoRef}
            playsInline
            autoPlay
            muted // Must be muted locally to prevent echo
            className="h-full w-full object-cover"
          />
        </div>

        {/* Remote Stream */}
        <div className="video-container h-72 lg:h-100 w-full lg:w-150   bg-zinc-800 rounded-lg overflow-hidden relative">
          <span className="absolute top-2 left-2 bg-black text-white px-2 py-1 text-xs rounded z-10">
            Other (Remote)
          </span>
          <video
            ref={remoteVideoRef}
            playsInline
            autoPlay
            muted // Must be muted locally to prevent echo
            className="h-full w-full object-cover"
          />
        </div>
      </div>

      <div className="mt-4 flex gap-5">
        <button
          onClick={handleVideoCall}
          className="px-6 py-3  bg-green-600 hover:bg-green-700 text-white rounded-md shadow-md transition-all font-semibold"
        >
          Start Call
        </button>
        <button
          onClick={handleHangupCall}
          className="px-6 py-3 bg-red-600 hover:bg-red-700 text-white rounded-md shadow-md transition-all font-semibold"
        >
          Hangup Call
        </button>
      </div>
    </div>
  );
};
