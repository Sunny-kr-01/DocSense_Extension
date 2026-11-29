# DocSenseAI

**Your AI-powered documentation assistant for developers.**

DocSenseAI helps you understand technical documentation faster without leaving the page. Explore APIs, understand complex concepts, get code explanations, and ask questions about documentation with contextual AI assistance directly inside your browser.

## Features

- **Multiple AI Providers** — Choose between Gemini, ChatGPT, Groq, and Claude. Select the provider and model that best suit your needs.
- **Ask Questions About Documentation** — Ask questions about the current documentation page and get context-aware answers.
- **Contextual AI Explanations** — Understand technical concepts using relevant content from the documentation you're viewing.
- **One-Click Section Explanations** — Get explanations of documentation sections without manually copying content.
- **Explain Selected Text** — Select text to get AI-powered explanations of unfamiliar concepts.
- **Code Explanations** — Understand code examples with clear, context-aware explanations.
- **Documentation Search Assistant** — Find relevant sections based on what you're looking for and jump directly to them.
- **Custom Prompt** — Provide your own instructions to explain, summarize, clarify, or analyze documentation according to your needs.
- **Cheat Mode** — Switch to a minimal interface with a small selection dot for quick, concise AI responses based on selected text.
- **Markdown and Math Rendering** — Read formatted AI responses with Markdown and KaTeX-rendered mathematical expressions.
- **Expandable and Maximizable Popups** — Enlarge explanation windows for easier reading while keeping the original documentation page accessible.

## Supported Sites

DocSenseAI is designed to work across documentation websites, including:

- MDN Web Docs
- Node.js Documentation
- npm Documentation
- Express Documentation
- Discord.js Documentation
- Other documentation websites

## Setup

### 1. Choose an AI provider

Open the DocSenseAI popup and choose your preferred provider:

- Gemini
- ChatGPT
- Groq
- Claude

Click **Get API Key** to open the selected provider's API-key page. Generate a key and paste it into the extension.

Each provider requires its own API key.

### 2. Configure DocSenseAI

1. Open the DocSenseAI popup.
2. Select an AI provider and model.
3. Paste the API key for that provider.
4. Click **Save [provider] Settings** (the button name reflects your selected provider).
5. Click **Activate DocSenseAI** on the page where you want to use it.

Requests use the selected provider and model. Your saved provider and model preferences are retained. After updating or reloading the extension, refresh documentation tabs that already had DocSenseAI activated, then activate it again.

### 3. Load the extension manually (if installing from source)

1. Open Chrome.
2. Navigate to `chrome://extensions`.
3. Enable **Developer mode**.
4. Click **Load unpacked**.
5. Select the DocSenseAI extension folder.

## How to Use

### Ask Questions About a Page

Open the floating DocSenseAI search assistant and ask questions about the current page.

### Explain a Section

Click the DocSenseAI button beside a heading to get an explanation of that section.

### Explain Selected Text

Enable Selection Mode, highlight the text you want to understand, and use the available actions to explain it or ask a question about it. DocSenseAI uses the selected content and available page context to help form its response.

### Explain Code

Use the explanation button available with supported code blocks to understand code examples in context.

### Use Custom Prompt

Enter your own instructions to guide how DocSenseAI explains, summarizes, clarifies, or analyzes the selected documentation content.

### Use Cheat Mode

1. Toggle **Cheat Mode** on in the DocSenseAI popup.
2. Select the text you want help with.
3. Click the small dot that appears beside your selection.
4. DocSenseAI displays a concise response.

Cheat Mode is intended for educational use, practice, and learning. Use it responsibly and follow the rules of any assessment or examination.

## AI Providers and API Keys

DocSenseAI supports Gemini, ChatGPT, Groq, and Claude. You must provide your own API key for the provider you choose. DocSenseAI does not provide API keys or cover API usage costs.

API keys are stored locally in the browser. Prompts and relevant documentation content are sent to the AI provider selected in the popup to generate responses. Review the selected provider's terms and privacy policy before using its API.

## Tech Stack

- JavaScript
- Chrome Extension Manifest V3
- Gemini, ChatGPT, Groq, and Claude APIs
- Marked.js
- KaTeX

## Roadmap

- Better section matching
- Improved search ranking
- Support for more documentation websites

## License

Copyright © 2026 Sunny Kumar. All Rights Reserved.

The source code of DocSenseAI is publicly available for viewing and reference purposes only. Copying, modifying, redistributing, or using substantial portions of the source code in other projects is not permitted without explicit written permission.

See the [LICENSE](LICENSE) file for the full license terms.
