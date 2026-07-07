# Code Validation & Quality Setup

This project includes comprehensive code quality tools to maintain consistent code standards.

## 🛠️ Tools Included

### 1. **ESLint** - Code Linting
- Catches common JavaScript/TypeScript errors
- Enforces code style best practices
- React and React Native specific rules

### 2. **Prettier** - Code Formatter
- Automatic code formatting
- Ensures consistent code style
- Integrated with ESLint

### 3. **Husky** - Git Hooks
- Pre-commit hook: Runs linting on staged files
- Pre-push hook: Runs full validation before pushing

### 4. **lint-staged** - Staged File Linting
- Runs linters only on staged files
- Faster validation process

### 5. **TypeScript** - Type Checking
- Static type checking for JavaScript

## 📋 Available Commands

```bash
# Format code
npm run format

# Check formatting without changes
npm run format:check

# Lint code
npm run lint

# Auto-fix linting errors
npm run lint:fix

# Type check
npm run typecheck

# Run all validations (lint + format + typecheck)
npm run validate
```

## 🔧 Setup Instructions

### 1. Install Dependencies
```bash
npm install
```

### 2. Initialize Husky
```bash
npx husky install
```

### 3. Make hooks executable (Linux/Mac only)
```bash
chmod +x .husky/pre-commit
chmod +x .husky/pre-push
```

## 🎯 Validation Flow

### On Git Commit
- **pre-commit hook** runs `lint-staged`
- Lints and formats only staged files
- Prevents commits with linting errors

### On Git Push
- **pre-push hook** runs `npm run validate`
- Full type check, linting, and formatting check
- Prevents pushing code with validation issues

## 📝 Configuration Files

- `.eslintrc.json` - ESLint rules
- `.prettierrc.json` - Prettier formatting rules
- `.prettierignore` - Files to ignore in formatting
- `.lintstagedrc.json` - lint-staged configuration
- `.husky/` - Git hooks

## ✅ Best Practices

1. **Run before committing:**
   ```bash
   npm run lint:fix
   npm run format
   ```

2. **Check everything before pushing:**
   ```bash
   npm run validate
   ```

3. **Update rules** in `.eslintrc.json` as needed

4. **Never commit unformatted code** - Husky will prevent it

## 🚫 Bypass Hooks (Not Recommended)

If you absolutely need to skip hooks:
```bash
git commit --no-verify
git push --no-verify
```

⚠️ **Use only in emergencies!**

## 📚 Learn More

- [ESLint Documentation](https://eslint.org/docs/rules/)
- [Prettier Documentation](https://prettier.io/docs/en/)
- [Husky Documentation](https://typicode.github.io/husky/)
- [React Native ESLint Plugin](https://github.com/intellicode/eslint-plugin-react-native)
