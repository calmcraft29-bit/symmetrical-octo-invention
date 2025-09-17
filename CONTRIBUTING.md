# Contributing to Freelancer Project Management SaaS

Thank you for your interest in contributing to this project! We welcome contributions from the community.

## 🚀 Getting Started

1. **Fork the repository**
2. **Clone your fork**
   ```bash
   git clone https://github.com/your-username/symmetrical-octo-invention.git
   cd symmetrical-octo-invention
   ```
3. **Create a feature branch**
   ```bash
   git checkout -b feature/your-feature-name
   ```

## 🛠️ Development Setup

### Prerequisites
- Node.js (v16 or higher)
- MongoDB Atlas account
- Git

### Installation
1. **Install Backend Dependencies**
   ```bash
   cd backend
   npm install
   ```

2. **Install Frontend Dependencies**
   ```bash
   cd frontend
   npm install
   ```

3. **Environment Setup**
   - Copy `backend/.env.example` to `backend/.env`
   - Fill in your MongoDB Atlas connection string
   - Add your JWT secret and other required variables

4. **Start Development Servers**
   ```bash
   # Terminal 1 - Backend
   cd backend && npm run dev
   
   # Terminal 2 - Frontend
   cd frontend && npm start
   ```

## 📝 Code Style Guidelines

- Use TypeScript for new frontend code
- Follow existing code formatting and structure
- Add comments for complex logic
- Use meaningful variable and function names
- Keep components small and focused

## 🧪 Testing

- Write tests for new features
- Ensure existing tests pass
- Test on multiple browsers for frontend changes

## 📋 Pull Request Process

1. **Update documentation** if needed
2. **Add tests** for new features
3. **Ensure code follows** existing style guidelines
4. **Create a pull request** with:
   - Clear title and description
   - Reference any related issues
   - Screenshots for UI changes

## 🐛 Bug Reports

When reporting bugs, please include:
- Steps to reproduce
- Expected behavior
- Actual behavior
- Browser/environment details
- Screenshots if applicable

## 💡 Feature Requests

For new features:
- Check if similar feature exists
- Describe the use case
- Explain why it would be valuable
- Consider implementation complexity

## 📞 Questions?

Feel free to open an issue for questions or reach out to the maintainers.

Thank you for contributing! 🎉
