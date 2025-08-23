# 🤖 Logic Builder Coach

An AI-powered Chrome extension that helps developers build logic and problem-solving skills on popular competitive programming platforms.

## ✨ Features

- **🎯 Smart Problem Analysis**: Get AI-powered breakdowns of programming problems
- **📋 Structured Guidance**: Receive organized insights including:
  - Input/Output format analysis
  - Constraints and edge cases
  - Step-by-step logical plans
  - Common mistakes to avoid
- **🚀 Starter Code Generation**: Get partial code snippets to kickstart your solution
- **🌐 Multi-Platform Support**: Works seamlessly across major coding platforms
- **⚡ One-Click Access**: Floating action button for instant coaching
- **🎨 Modern UI**: Clean, responsive interface with dark mode code highlighting

## 🌍 Supported Platforms

- **LeetCode** (leetcode.com)
- **GeeksforGeeks** (geeksforgeeks.org)
- **HackerRank** (hackerrank.com)
- **Codeforces** (codeforces.com)
- **CodeChef** (codechef.com)

## 🚀 Installation

### From Chrome Web Store (Recommended)
*Coming soon - extension pending review*

### Manual Installation (Developer Mode)

1. **Clone or download this repository**
   ```bash
   git clone https://github.com/yourusername/logic-builder-coach.git
   cd logic-builder-coach
   ```

2. **Open Chrome Extensions page**
   - Navigate to `chrome://extensions/`
   - Enable "Developer mode" in the top right

3. **Load the extension**
   - Click "Load unpacked"
   - Select the project directory
   - The extension will be installed and active

4. **Configure API Key**
   - Click the extension icon in the toolbar
   - Enter your OpenRouter API key (get one at [openrouter.ai](https://openrouter.ai))
   - Click "Save"

## 🔧 Setup

### Getting an API Key

1. Visit [OpenRouter.ai](https://openrouter.ai)
2. Sign up for an account
3. Navigate to your API keys section
4. Create a new API key
5. Copy the key and paste it in the extension popup

### First Use

1. Navigate to any supported coding platform
2. Open a problem page
3. Look for the floating "🤖 Coach" button in the bottom-right corner
4. Click it to get AI-powered analysis!

## 📖 How to Use

### Getting Problem Analysis

1. **Navigate to a problem**: Go to any problem page on supported platforms
2. **Click the Coach button**: The floating "🤖 Coach" button appears automatically
3. **View analysis**: Get structured breakdown in a clean modal dialog
4. **Get starter code**: Click "What should I do first?" for partial code snippets

### Customization

Access the extension popup to:
- Configure your OpenRouter API key
- Enable/disable the floating action button
- View supported platforms

## 🛠️ Technical Details

### Architecture

- **Content Script**: Injected into problem pages for UI and problem extraction
- **Background Script**: Handles API calls to OpenRouter
- **Popup Interface**: Configuration and settings management

### Technologies Used

- **Manifest V3**: Latest Chrome extension standard
- **Vanilla JavaScript**: No external dependencies
- **OpenRouter API**: GPT-4o-mini for AI analysis
- **Modern CSS**: Gradient designs with smooth animations

### File Structure

```
logic-builder-coach/
├── manifest.json          # Extension configuration
├── background.js           # Service worker for API calls
├── content.js             # Content script for UI injection
├── popup.html             # Extension popup interface
├── popup.js               # Popup functionality
├── popup.css              # Popup styling
├── ui.css                 # Injected UI styles
├── icon16.png             # Extension icons
├── icon48.png
├── icon128.png
├── README.md              # This file
└── LICENSE                # MIT License
```

## 🔐 Privacy & Security

- **No Data Collection**: The extension doesn't collect or store personal data
- **Local Storage Only**: API keys are stored locally in your browser
- **Secure API Calls**: All requests use HTTPS encryption
- **Problem Text Only**: Only problem descriptions are sent to AI (no personal info)

## 🤝 Contributing

Contributions are welcome! Please feel free to submit issues and pull requests.

### Development Setup

1. Clone the repository
2. Make your changes
3. Test locally using Chrome's developer mode
4. Submit a pull request with detailed description

### Reporting Issues

Please report bugs and feature requests through GitHub Issues. Include:
- Chrome version
- Extension version
- Platform where issue occurred
- Steps to reproduce
- Expected vs actual behavior

## 📝 Changelog

### Version 1.0.0
- Initial release
- Support for 5 major coding platforms
- AI-powered problem analysis
- Starter code generation
- Modern responsive UI
- Configurable floating action button

## 🎯 Roadmap

- [ ] Support for more coding platforms
- [ ] Custom AI prompts
- [ ] Solution hints and tips
- [ ] Offline mode for cached analyses
- [ ] Code explanation features

## ⚡ Performance

- **Lightweight**: Minimal impact on page loading
- **Fast Analysis**: Typical response time < 3 seconds
- **Efficient**: Only activates on supported problem pages
- **Memory Friendly**: Cleans up resources automatically

## 🔧 Troubleshooting

### Common Issues

**Extension not showing on problem pages?**
- Ensure you're on a supported platform
- Check if the FAB is enabled in settings
- Try refreshing the page

**API errors?**
- Verify your OpenRouter API key is correct
- Check your internet connection
- Ensure you have API credits available

**Problem not detected?**
- Try logging into the platform
- Refresh the page
- Some platforms require specific page URLs

**UI looks broken?**
- The extension uses high-specificity CSS to avoid conflicts
- Report platform-specific issues on GitHub

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **OpenRouter**: For providing access to state-of-the-art AI models
- **Coding Platforms**: LeetCode, GeeksforGeeks, HackerRank, Codeforces, and CodeChef
- **Community**: Thanks to all beta testers and contributors

**Made with ❤️ for competitive programmers**
