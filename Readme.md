Live Demo : https://bitnomads.vercel.app/

# SkillScape

SkillScape is a full-stack AI career guidance application that helps users discover skill gaps, compare them with target roles, analyze resumes and images, chat with an AI career assistant, and track personalized learning roadmaps.

## Features

- User registration, login, logout, and profile management
- Cookie and Bearer-token authentication with JWT
- AI career chat with saved conversation history
- Resume/PDF analysis for skills, interests, and target roles
- Image analysis
- Personalized roadmap creation from AI responses
- Dashboard with roadmap progress and task-completion tracking
- Career and skill-gap overview with in-demand job examples
- Protected roadmap and conversation APIs

## Screenshots

### Home

![SkillScape Home](screenshots/home.png)

### Login

![SkillScape Login](screenshots/login.png)

### Dashboard

![SkillScape Dashboard](screenshots/dashboard.png)

### AI Career Chat

![SkillScape Chat](screenshots/chat.png)

### Resume Analysis

![SkillScape Resume Analysis](screenshots/chat-resume.png)

## Tech Stack

### Frontend

- React 19
- Vite
- React Router
- Axios
- Tailwind CSS
- React Icons
- React Toastify

### Backend

- Node.js
- Express 5
- MongoDB and Mongoose
- JWT and bcrypt
- Multer
- LangChain
- Groq, Google Gemini, and OpenRouter models
- Zod


## Prerequisites

- Node.js 18 or newer
- npm
- A MongoDB database
- API keys for the AI providers you want to use



### Authentication

- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/auth/logout`
- `GET /api/auth/me`
- `PUT /api/auth/update-profile`

### AI and Conversations

- `POST /api/agents/chat`
- `POST /api/agents/image`
- `POST /api/agents/pdf`
- `GET /api/agents/conversations`
- `GET /api/agents/conversations/:id`
- `DELETE /api/agents/conversations/:id`

### Roadmaps

- `POST /api/roadmap/from-message`
- `GET /api/roadmap/list`
- `GET /api/roadmap/:id`
- `PATCH /api/roadmap/:id/tasks/:taskId`
- `DELETE /api/roadmap/:id`

