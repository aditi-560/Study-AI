# 🎓 AI Study Assistant - Fluxora

A modern, AI-powered study assistant web application specifically designed to help students with their studies. Features include homework help, concept explanations, study plans, practice problems, and more.

## ✨ Features

### 🤖 AI Study Assistant
- **Subject-Specific Help**: Math, Science, Programming, Languages, History, Literature
- **Multiple Study Modes**:
  - 💬 Chat Mode - Conversational learning
  - 🧠 Explain Mode - Detailed concept explanations
  - ✅ Quiz Mode - Practice questions and feedback
  - 📅 Study Plan - Structured learning schedules
- **Real-time AI Responses** - Powered by Google Gemini AI
- **Beautiful Modern UI** - Dark theme with smooth animations
- **Responsive Design** - Works on desktop, tablet, and mobile

### 🏠 Landing Page
- Animated homepage with gradient effects
- Smooth scroll animations
- Modern glassmorphism design
- Floating gradient orbs background

## 🚀 Getting Started

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn
- Google Gemini API Key (optional but recommended - app works in demo mode without it)

### Installation

1. **Clone the repository**
```bash
cd web_app
```

2. **Install Frontend Dependencies**
```bash
cd frontend
npm install
```

3. **Install Backend Dependencies**
```bash
cd ../backend
npm install
```

4. **Configure Environment Variables (Recommended)**

Create a `.env` file in the `backend` directory:
```bash
cd backend
cp .env.example .env
```

Get your **FREE** Gemini API key from [Google AI Studio](https://makersuite.google.com/app/apikey)

Edit `backend/.env` and add your Gemini API key:
```
GEMINI_API_KEY=your_api_key_here
PORT=3000
```

> **Note**: The app will work in demo mode without an API key, but you'll get much better responses with Gemini! See `backend/GEMINI_SETUP.md` for detailed setup instructions.

### Running the Application

You need to run both the frontend and backend servers:

**Terminal 1 - Backend Server**
```bash
cd backend
npm start
```

**Terminal 2 - Frontend Development Server**
```bash
cd frontend
npm run dev
```

The application will be available at:
- Frontend: `http://localhost:5173`
- Backend API: `http://localhost:3000`

## 📖 Usage

### Accessing the Study AI

1. Open your browser to `http://localhost:5173`
2. Click the "Study AI" button in the header
3. Select your subject from the sidebar
4. Choose a study mode
5. Start asking questions!

### Example Questions to Try

**Mathematics**:
- "Explain the quadratic formula step by step"
- "Help me solve this algebra problem"
- "Create a study plan for calculus"

**Programming**:
- "Explain how recursion works"
- "Help me debug this Python code"
- "What are the differences between var, let, and const?"

**Science**:
- "Explain photosynthesis in simple terms"
- "What is the theory of relativity?"
- "Help me understand chemical bonding"

**Study Planning**:
- "Create a 2-week study plan for my finals"
- "How should I organize my study schedule?"
- "What are effective study techniques?"

## 🛠️ Technology Stack

### Frontend
- **React 19** - UI framework
- **React Router** - Navigation
- **Vite** - Build tool and dev server
- **Tailwind CSS v4** - Utility-first styling with futuristic design

### Backend
- **Node.js** - Runtime
- **Express** - Web framework
- **OpenAI API** - AI responses
- **CORS** - Cross-origin support
- **dotenv** - Environment configuration

## 🎨 Features Breakdown

### Subject-Specific Learning
The AI adapts its teaching style based on the selected subject:
- Math: Step-by-step problem solving
- Science: Real-world examples and experiments
- Programming: Code examples and best practices
- Languages: Grammar, vocabulary, cultural context
- History: Timelines and cause-effect relationships
- Literature: Themes, characters, literary devices

### Study Modes
1. **Chat Mode**: Conversational Q&A for general questions
2. **Explain Mode**: Detailed explanations with examples and analogies
3. **Quiz Mode**: Interactive practice with immediate feedback
4. **Study Plan**: Structured learning schedules with actionable steps

## 🔒 Privacy & Security

- No user data is stored permanently
- Conversations are not logged
- API keys are stored securely in environment variables
- CORS is configured for security
- Uses Google Gemini API (free tier available)

## 🤝 Contributing

This is a student project. Feel free to:
- Report bugs
- Suggest features
- Submit pull requests

## 📝 License

This project is open source and available under the MIT License.

## 🙏 Acknowledgments

- Google for Gemini AI API
- React team for the amazing framework
- All the open-source contributors

## 💡 Tips for Best Results

1. **Be Specific**: The more detailed your question, the better the AI can help
2. **Provide Context**: Include relevant information about your level and goals
3. **Break Down Complex Topics**: Ask about one concept at a time
4. **Use Study Modes**: Switch modes based on your learning needs
5. **Create Study Plans**: Use the planning mode to organize your learning

## 🐛 Troubleshooting

**Backend won't start:**
- Make sure port 3000 is not in use
- Check that all dependencies are installed: `npm install`

**Frontend won't connect to backend:**
- Verify backend is running on port 3000
- Check browser console for CORS errors
- Ensure both servers are running

**AI responses are basic:**
- You might be in demo mode (no API key configured)
- Get a free Gemini API key from [Google AI Studio](https://makersuite.google.com/app/apikey)
- Add your Gemini API key to `backend/.env`
- Restart the backend server after adding the key
- See `backend/GEMINI_SETUP.md` for detailed instructions

## 📧 Support

For questions or issues, please open an issue on GitHub or contact the development team.

---

Built with ❤️ for students, by students.

