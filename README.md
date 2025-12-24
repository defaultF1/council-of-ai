# LLM Council 🎯

**LLM Council** is a multi-model AI deliberation platform where leading AI models debate, critique each other, and collaboratively arrive at the best answer through structured discussion.

![LLM Council](public/assets/logo.png)

## ✨ Features

- **Multi-Model Debates**: Claude, ChatGPT, Gemini, Grok, and DeepSeek debate in real-time
- **Custom AI Models**: Add your own AI models to the council
- **Flexible API Integration**: 
  - Use OpenRouter for unified access
  - Or connect directly with provider API keys
- **Model Version Selection**: Choose specific model versions (GPT-5.2, Claude 4.5, Gemini 3, etc.)
- **Beautiful UI**: Modern, glassmorphic design with smooth animations
- **Debate History**: Save and revisit past debates
- **Customizable**: Adjust debate intensity, rounds, and active models

## 🚀 Quick Start

### Prerequisites
- Node.js 16+ 
- npm or yarn

### Installation

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
```

### Configuration

1. Go to **Settings** → **API Configuration**
2. Choose your preferred mode:
   - **OpenRouter** (recommended for beginners)
   - **Direct API Keys** (for advanced users)
3. Enter your API key(s)
4. Select your preferred AI models

## 🌐 Deployment

### Deploy to Vercel (Recommended)

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/YOUR_USERNAME/llm-council)

1. Push to GitHub
2. Import to Vercel
3. Deploy!

**Why Vercel?** The app includes serverless API routes (`/api/*`) that bypass CORS restrictions, enabling all 5 AI providers to work seamlessly.

### Local Deployment

```bash
npm run preview
```

⚠️ **Note**: When running locally, Claude, DeepSeek, and xAI may not work due to CORS restrictions. Deploy to Vercel for full functionality.

## 🔑 API Keys

Get your API keys from:
- [OpenRouter](https://openrouter.ai/) - Unified access to all models
- [Anthropic](https://console.anthropic.com/) - Claude models
- [OpenAI](https://platform.openai.com/) - ChatGPT models
- [Google AI Studio](https://aistudio.google.com/) - Gemini models
- [xAI](https://console.x.ai/) - Grok models
- [DeepSeek](https://platform.deepseek.com/) - DeepSeek models

## 🛠️ Tech Stack

- **Frontend**: React + TypeScript + Vite
- **Styling**: CSS with CSS Variables
- **Animations**: Framer Motion
- **API Integration**: Direct API + Vercel Serverless Functions
- **State Management**: React Hooks + LocalStorage

## 📦 Project Structure

```
llm-council/
├── api/                  # Vercel serverless functions
│   ├── anthropic.js
│   ├── openai.js
│   ├── google.js
│   ├── xai.js
│   └── deepseek.js
├── public/
│   └── assets/          # Static assets
├── src/
│   ├── components/      # React components
│   ├── hooks/           # Custom hooks
│   ├── pages/           # Page components
│   ├── services/        # API services
│   ├── styles/          # Global styles & theme
│   └── types/           # TypeScript types
└── vercel.json          # Vercel configuration
```

## 🎨 Available Models (December 2025)

### Claude (Anthropic)
- Claude Opus 4.5, Sonnet 4.5, Haiku 4.5

### ChatGPT (OpenAI)
- GPT-5.2, GPT-5.2 Pro, GPT-5 Mini, GPT-4.1

### Gemini (Google)
- Gemini 3 Pro, 2.5 Pro, 2.5 Flash

### Grok (xAI)
- Grok 4, Grok 4 Fast Reasoning, Grok 3

### DeepSeek
- V3.2, V3.2 Speciale, R1, Coder

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📝 License

MIT License - feel free to use this project for personal or commercial purposes.

## 💝 Credits

Built with ❤️ by **Akash Gaurav**

---

## 🔒 Security & Privacy

- **No API keys stored on server** - All keys are stored locally in your browser
- **Secure transmission** - Keys are sent per-request over HTTPS
- **Open source** - Audit the code yourself

## 🐛 Known Issues

- Some providers (Claude, DeepSeek) have CORS restrictions when running locally
- Solution: Deploy to Vercel to use serverless API routes

## 📚 Documentation

For detailed documentation, visit the [Wiki](https://github.com/YOUR_USERNAME/llm-council/wiki) (coming soon)

---

**Star ⭐ this repo if you find it useful!**
