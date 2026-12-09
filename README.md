
<div align="center">
 
# 💬 ChitChat

### Connect. Chat. Stay in the loop.

A real-time messaging application built with the **MERN Stack** and **Socket.IO**.

<br/>

<a href="https://chit-chat-eight-psi.vercel.app">
  <img src="https://img.shields.io/badge/🚀_Live_Demo-Visit_ChitChat-6C5CE7?style=for-the-badge" />
</a>

<a href="https://github.com/Zakee73/ChitChat">
  <img src="https://img.shields.io/badge/GitHub-Repository-181717?style=for-the-badge&logo=github" />
</a>

<br/>

**Real-Time Messaging • Secure Authentication • Modern UI**

</div>

---

## ✨ About ChitChat

**ChitChat** is a full-stack real-time chat application designed to make communication simple, fast, and seamless.

Users can create accounts, discover other registered users, and exchange messages in real time.

Built using modern web technologies, ChitChat focuses on delivering a smooth messaging experience with persistent conversations and responsive design.

## 🚀 Features

- 🔐 **User Authentication** – Secure registration and login.
- 👤 **User Profiles** – Profile image upload and management.
- 🔍 **Discover Users** – Find and connect with registered users.
- 💬 **Real-Time Messaging** – Instant communication using Socket.IO.
- 🗂️ **Chat History** – Persistent messages stored in MongoDB.
- ⚡ **State Management** – Efficient global state using Zustand.
- 🔔 **Toast Notifications** – Instant feedback using Sonner.
- 📱 **Responsive Design** – Works across different screen sizes.
- 📲 **PWA Support** – Installable on supported devices.

## 🛠️ Tech Stack

### Frontend
![React](https://img.shields.io/badge/React-20232A?style=flat&logo=react&logoColor=61DAFB)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=flat&logo=vite&logoColor=white)
![TailwindCSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=flat&logo=tailwind-css&logoColor=white)
![Zustand](https://img.shields.io/badge/Zustand-State_Management-orange?style=flat)
![Axios](https://img.shields.io/badge/Axios-671DDF?style=flat&logo=axios&logoColor=white)

### Backend
![Node.js](https://img.shields.io/badge/Node.js-339933?style=flat&logo=node.js&logoColor=white)
![Express](https://img.shields.io/badge/Express.js-000000?style=flat&logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-47A248?style=flat&logo=mongodb&logoColor=white)
![Socket.IO](https://img.shields.io/badge/Socket.IO-010101?style=flat&logo=socket.io&logoColor=white)
![JWT](https://img.shields.io/badge/JWT-Authentication-black?style=flat&logo=jsonwebtokens)

### Services & Deployment
- ☁️ Cloudinary – Image storage
- 🚀 Vercel – Frontend deployment
- 🌐 Render – Backend deployment
- 🍃 MongoDB Atlas – Cloud database

## 📂 Project Structure

```text
ChitChat/
│
├── Frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── store/
│   │   └── ...
│   ├── package.json
│   └── vite.config.js
│
├── Backend/
│   ├── controllers/
│   ├── models/
│   ├── routes/
│   ├── middleware/
│   ├── ...
│   └── package.json
│
└── README.md
```

## ⚙️ Installation & Setup

### 1. Clone the Repository

```bash
git clone https://github.com/Zakee73/ChitChat.git

cd ChitChat
```

### 2. Setup Backend

```bash
cd Backend

npm install
```

Create a `.env` file inside the Backend directory:

```env
PORT=8081
MONGO_URI=your_mongodb_uri
JWT_SECRET=your_jwt_secret
FRONTEND_URL=http://localhost:5173

CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

Start the backend:

```bash
npm run dev
```

### 3. Setup Frontend

Open another terminal:

```bash
cd Frontend

npm install
```

Create a `.env` file:

```env
VITE_API_URL=http://localhost:8081
```

Start the frontend:

```bash
npm run dev
```

Open:

```text
http://localhost:5173
```

> **Note:** Environment variable names must match your source code. Never push `.env` files or secret credentials to GitHub.

## 🌍 Live Deployment

| Service | Platform |
|---|---|
| Frontend | Vercel |
| Backend | Render |
| Database | MongoDB Atlas |
| Image Storage | Cloudinary |

🔗 **Live Application:** https://chit-chat-eight-psi.vercel.app

## 📲 Install as an App

ChitChat supports Progressive Web App (PWA) functionality.

1. Open ChitChat in a supported browser.
2. Open the browser menu.
3. Select **Install App** or **Add to Home Screen**.
4. Launch ChitChat directly from your device.

## 🔮 Future Improvements

- [ ] 📷 Image sharing
- [ ] 📁 PDF and document sharing
- [ ] 😍 Emoji support
- [ ] ✅ Message read receipts
- [ ] 🟢 Online/offline status
- [ ] 👥 Group conversations
- [ ] 📞 Audio and video calling

## 🤝 Contributing

Contributions are always welcome!

1. Fork the repository.
2. Create a new branch.
3. Make your changes.
4. Commit your changes.
5. Push to your branch.
6. Open a Pull Request.

## 👨‍💻 Author

<div align="center">

### Mohd Zakee

[![GitHub](https://img.shields.io/badge/GitHub-Zakee73-181717?style=for-the-badge&logo=github)](https://github.com/Zakee73)

*Built with ❤️ and a passion for development.*

</div>

---

<div align="center">

### ⭐ If you like ChitChat, don't forget to star the repository!

**Thanks for visiting ChitChat! 💬**

</div>
