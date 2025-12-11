# AI Form Validator (Complete)

## Overview
React frontend + Node/Express backend that extracts contact fields from free-text using OpenAI and validates uploaded ID documents (basic AI check).

## Setup

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn
- OpenAI API key

### Backend Setup
1. Navigate to backend directory:
   ```bash
   cd backend
   ```
2. Copy environment file and add your OpenAI API key:
   ```bash
   cp .env.example .env
   ```
   Edit `.env` and add your `OPENAI_API_KEY`
3. Install dependencies:
   ```bash
   npm install
   ```
4. Start the development server:
   ```bash
   npm run dev
   ```

### Frontend Setup
1. Navigate to frontend directory:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```

Backend default: http://localhost:5000
Frontend default: http://localhost:5173

## Features
- **AI-powered form extraction**: Extracts contact information from free-text input using OpenAI
- **Document validation**: Basic AI-powered validation of uploaded ID documents
- **React frontend**: Modern, responsive user interface
- **Express backend**: RESTful API with file upload capabilities

## API Endpoints
- `POST /api/extract-contact` - Extract contact information from text
- `POST /api/upload` - Upload and validate ID documents

## Security Notes
- Keep your API key secret. Never commit `.env` files.
- The `.env` file is included in `.gitignore` for security.
- This project uses simple prompt-based extraction; model responses may vary. Use temperature=0 for stability.

## Contributing
1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request
