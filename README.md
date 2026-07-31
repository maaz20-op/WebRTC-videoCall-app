# 🎥 Binger - Real-Time WebRTC Video Calling & TCP Chat Application

**Binger** is a full-stack, peer-to-peer (P2P) video calling and real-time messaging application built using **WebRTC**, **Socket.io**, and **React**. It establishes direct high-quality audio/video communication with ultra-low latency.

---

## ✨ Features

* 📹 **P2P Video Calling:** High-definition video and audio streaming using WebRTC.
* 🌐 **STUN/TURN Signaling:** Seamless NAT traversal and ICE Candidate discovery.
* 🛑 **Graceful Call Handling:** Clean disconnection flow for both local and remote peers.
* ⚡ **Fast Build System:** Powered by Vite on the frontend.

---

## 🛠️ Tech Stack

* **Frontend:** React.js, Vite, WebRTC API, Socket.io-client
* **Backend:** Node.js, Express.js, Socket.io (TCP Sockets)

---

## 🚀 Port & Environment Specs

| Module | Environment / Command | Default Port |
| :--- | :--- | :--- |
| **Backend Server** | Node / Express App | `3000` |
| **Frontend App** | Vite Dev Server | `5173` |

---

## 📥 Installation & Setup

### 1. Clone the Repository
```bash
git clone [https://github.com/your-username/binger.com.git](https://github.com/your-username/binger.com.git)
cd binger



# Open a new terminal and navigate to client directory
cd client

# Install dependencies
npm install

# Start the Vite development server
npm run dev


# Navigate to server directory
cd server

# Install dependencies
npm install

# Start the Node.js server
npm run dev


User A (Client 1)              Socket.io Server             User B (Client 2)
  [Port 5173]                       [Port 3000]                  [Port 5173]
       |                                 |                              |
       |------ 1. Offer (SDP) ---------->|                              |
       |                                 |------ 2. Forward Offer ----->|
       |                                 |<----- 3. Answer (SDP) -------|
       |<----- 4. Forward Answer --------|                              |
       |                                 |                              |
       |--- 5. ICE Candidate (IP) ------>|                              |
       |                                 |--- 6. Forward Candidate ---->|
       |                                 |                              |
       |=================== 7. Direct P2P Media Stream =================|


