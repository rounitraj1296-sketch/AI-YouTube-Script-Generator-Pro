# 🎬 AI YouTube Script Generator Pro — Creator Studio

> A production-level SaaS tool for YouTube content creators to generate viral scripts, hooks, SEO metadata, and quality scores using AI.

![Creator Studio Banner](https://via.placeholder.com/1200x400/0a0a0b/ff0000?text=Creator+Studio+%E2%80%94+AI+Script+Generator+Pro)

---

## 🌟 Features

| Feature | Description |
|---|---|
| 🎬 **Script Generator** | Full YouTube scripts: Hook → Intro → Sections → Conclusion → CTA |
| 🔥 **Viral Hook Generator** | 5 psychologically-optimized hooks with trigger analysis |
| 📈 **SEO Optimizer** | Titles, descriptions, tags, keyword analysis, thumbnail tips |
| 🏆 **Quality Scorer** | AI scores engagement, clarity, SEO, structure, retention |
| ⏱ **Duration Estimator** | Word count → video length at 150 WPM speaking pace |
| 🎤 **TTS Preview** | Browser speech synthesis for voice preview |
| 🎭 **Tone & Audience Control** | Beginner/Intermediate/Expert × 7 tone styles |

---

## 🖼 Screenshots

> _Add screenshots here after running the project_

| Dashboard | Script Generator |
|---|---|
| `[Dashboard Screenshot]` | `[Script Generator Screenshot]` |

| Hook Generator | SEO Tools |
|---|---|
| `[Hook Generator Screenshot]` | `[SEO Tools Screenshot]` |

---

## 🛠 Tech Stack

**Frontend**
- React 18
- Tailwind CSS
- DM Sans font (Google Fonts)
- Browser Speech Synthesis API (TTS)

**Backend**
- Node.js + Express
- OpenAI GPT-4o-mini API
- Helmet (security)
- express-rate-limit

**Optional**
- MongoDB + Mongoose (script history)
- JWT authentication

---

## 📂 Project Structure

```
yt-script-pro/
├── frontend/
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── App.js              # Main app with all pages + components
│   │   ├── index.js            # React entry point
│   │   └── index.css           # Tailwind base
│   ├── tailwind.config.js
│   └── package.json
│
├── backend/
│   ├── server.js               # Express server with all API routes
│   ├── .env.example            # Environment variables template
│   └── package.json
│
└── README.md
```

---

## 🚀 Installation & Setup

### Prerequisites
- Node.js v18+
- npm or yarn
- OpenAI API key (from https://platform.openai.com)

---

### Step 1: Clone the Repository

```bash
git clone https://github.com/yourusername/yt-script-pro.git
cd yt-script-pro
```

---

### Step 2: Setup Backend

```bash
cd backend
npm install
cp .env.example .env
```

Edit `.env`:
```env
OPENAI_API_KEY=your_openai_api_key_here
PORT=5000
FRONTEND_URL=http://localhost:3000
```

Start backend:
```bash
npm run dev    # Development (with nodemon)
# or
npm start      # Production
```

Backend runs at: `http://localhost:5000`

---

### Step 3: Setup Frontend

```bash
cd ../frontend
npm install
```

> **Note**: The frontend can use either:
> - **Option A**: The Express backend (set `proxy: "http://localhost:5000"` in package.json ✅ already configured)
> - **Option B**: Direct Anthropic API calls (already implemented in App.js via `callClaude()`)

Start frontend:
```bash
npm start
```

Frontend runs at: `http://localhost:3000`

---

### Step 4: Open the App

Navigate to `http://localhost:3000` in your browser.

---

## 🔌 API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/generate-script` | Full script generation |
| `POST` | `/api/generate-hooks` | 5 viral hooks |
| `POST` | `/api/seo-optimize` | SEO metadata |
| `POST` | `/api/score-script` | Quality scoring |
| `GET` | `/api/health` | Health check |

### Example Request — Generate Script

```bash
curl -X POST http://localhost:5000/api/generate-script \
  -H "Content-Type: application/json" \
  -d '{
    "topic": "How to grow on YouTube in 2025",
    "niche": "Technology",
    "tone": "Educational",
    "audienceLevel": "Beginner",
    "duration": "8-10"
  }'
```

---

## 🧠 AI Prompts Used

### Script Generation
```
Write a complete YouTube script about "{topic}".
Tone: {tone}. Audience: {audience}. Target: {duration} minutes.
Return JSON: { hook, introduction, mainContent[], conclusion, cta, estimatedDuration }
```

### Hook Generation  
```
Generate 5 viral hooks using: curiosity gap, shocking stat, bold claim, pain point, transformation.
Return JSON: { hooks: [{ type, hook, psychTrigger, strength }] }
```

### SEO Optimization
```
Optimize YouTube metadata for "{topic}" in {niche} niche.
Return JSON: { titles[], description, tags[], keywords[], thumbnailTips[], bestUploadTime }
```

### Quality Scoring
```
Analyze script across: engagement, clarity, seoFriendly, structure, hook, retention.
Return JSON: { overallScore, grade, breakdown{}, strengths[], improvements[], estimatedRetention }
```

---

## 🌐 Deployment

### Frontend (Vercel/Netlify)

```bash
cd frontend
npm run build
# Deploy the /build folder to Vercel or Netlify
```

### Backend (Railway/Render/Heroku)

```bash
# Set environment variables in your hosting dashboard
# OPENAI_API_KEY=...
# PORT=5000
# FRONTEND_URL=https://your-frontend.vercel.app

cd backend
npm start
```

---

## ⚙️ Environment Variables

| Variable | Required | Description |
|---|---|---|
| `OPENAI_API_KEY` | ✅ Yes | OpenAI API key |
| `PORT` | Optional | Server port (default: 5000) |
| `FRONTEND_URL` | Optional | CORS allowed origin |
| `MONGODB_URI` | Optional | MongoDB for script history |

---

## 🧩 Extending the Project

### Add MongoDB Script History

```bash
cd backend
npm install mongoose
```

```js
// backend/models/Script.js
const mongoose = require('mongoose');
const ScriptSchema = new mongoose.Schema({
  topic: String,
  niche: String,
  tone: String,
  script: Object,
  createdAt: { type: Date, default: Date.now }
});
module.exports = mongoose.model('Script', ScriptSchema);
```

### Add Authentication (JWT)

```bash
npm install jsonwebtoken bcryptjs
```

### Add More AI Features
- Thumbnail text generator
- Shorts script adapter
- Multi-language script translation
- A/B title tester

---

## 📄 License

MIT License — Free for personal and commercial use.

---

## 👨‍💻 Author

Built as a college major project / portfolio piece demonstrating:
- Full-stack React + Node.js architecture
- OpenAI API integration with structured prompting
- Production-grade UI/UX with dark theme and glassmorphism
- Responsive design, component architecture, clean code

---

## ⭐ Give it a Star

If this project helped you, please consider starring the repository!
