# AI Form Validator (Complete)

## Overview
React frontend + Node/Express backend that extracts contact fields from free-text using OpenAI and validates uploaded ID documents (basic AI check).

## Setup

### Backend
1. cd backend
2. cp .env.example .env  (put your OPENAI_API_KEY)
3. npm install
4. npm run dev

### Frontend
1. cd frontend
2. npm install
3. npm run dev

Backend default: http://localhost:5000
Frontend default: http://localhost:5173

## Notes
- Keep your API key secret. Do not commit .env.
- This project uses simple prompt-based extraction; model responses may vary. Use temperature=0 for stability.
