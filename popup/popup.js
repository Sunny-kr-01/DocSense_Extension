const apiKeyInput =
    document.getElementById(
        'apiKeyInput'
    );

const modelSelect =
    document.getElementById(
        'modelSelect'
    );

const customModelInput =
    document.getElementById(
        'customModelInput'
    );

const providerButtons =
    [...document.querySelectorAll('.provider-button')];

const providers = {
    gemini: {
        name: 'Gemini',
        apiKeyUrl: 'https://aistudio.google.com/app/apikey',
        models: [
            { value: 'gemini-2.5-flash', label: 'Gemini 2.5 Flash' },
            { value: 'gemini-2.5-pro', label: 'Gemini 2.5 Pro' },
            { value: 'gemini-3.5-flash', label: 'Gemini 3.5 Flash' },
            { value: 'gemini-3.5-flash-lite', label: 'Gemini 3.5 Flash-Lite' },
            { value: 'gemini-3.6-flash', label: 'Gemini 3.6 Flash' },
            { value: 'gemini-3.1-pro-preview', label: 'Gemini 3.1 Pro Preview' }
        ],
        defaultModel: 'gemini-3.5-flash-lite'
    },
    openai: {
        name: 'ChatGPT',
        apiKeyUrl: 'https://platform.openai.com/api-keys',
        models: [
            { value: 'gpt-6.2-sol', label: 'GPT-6.2 Sol' },
            { value: 'gpt-6.2-astra', label: 'GPT-6.2 Astra' },
            { value: 'gpt-6.1-terra', label: 'GPT-6.1 Terra' },
            { value: 'gpt-6-luna', label: 'GPT-6 Luna' },
            { value: 'gpt-4.1-mini', label: 'GPT-4.1 mini' }
        ],
        defaultModel: 'gpt-6-luna'
    },
    groq: {
        name: 'Groq',
        apiKeyUrl: 'https://console.groq.com/keys',
        models: [
            { value: 'openai/gpt-oss-20b', label: 'GPT-OSS 20B' },
            { value: 'openai/gpt-oss-120b', label: 'GPT-OSS 120B' }
        ],
        defaultModel: 'openai/gpt-oss-20b'
    },
    anthropic: {
        name: 'Claude',
        apiKeyUrl: 'https://console.anthropic.com/settings/keys',
        models: [
            { value: 'claude-sonnet-5-5', label: 'Claude Sonnet 5.5' },
            { value: 'claude-opus-5-5', label: 'Claude Opus 5.5' },
            { value: 'claude-haiku-5-5', label: 'Claude Haiku 5.5' },
            { value: 'claude-fable-5-2', label: 'Claude Fable 5.2' }
        ],
        defaultModel: 'claude-sonnet-5-5'
    }
};

let selectedProvider = 'openai';
let savedApiKeysByProvider = {};
let savedModelsByProvider = {};

function showProvider(providerId) {
    const provider =
        Object.prototype.hasOwnProperty.call(providers, providerId)
            ? providers[providerId]
            : null;

    if (!provider) {
        return;
    }

    selectedProvider = providerId;

    providerButtons.forEach((button) => {
        button.setAttribute(
            'aria-pressed',
            String(button.dataset.provider === providerId)
        );
    });

    modelSelect.replaceChildren();

    provider.models.forEach((model) => {
        const option = document.createElement('option');
        option.value = model.value;
        option.textContent = model.label;
        modelSelect.appendChild(option);
    });

    const customOption = document.createElement('option');
    customOption.value = 'custom';
    customOption.textContent = 'Custom Model...';
    modelSelect.appendChild(customOption);

    const savedModel =
        savedModelsByProvider[providerId] ||
        (providerId === 'gemini' ? localStorageGeminiModel : '') ||
        provider.defaultModel;
    const hasSavedModel =
        [...modelSelect.options]
            .some((option) => option.value === savedModel);

    modelSelect.value = hasSavedModel ? savedModel : 'custom';
    customModelInput.value =
        modelSelect.value === 'custom' ? savedModel : '';
    customModelInput.placeholder = `Enter ${provider.name} model name`;
    customModelInput.style.display =
        modelSelect.value === 'custom' ? 'block' : 'none';

    apiKeyInput.value =
        savedApiKeysByProvider[providerId] ||
        (providerId === 'gemini' ? localStorageGeminiApiKey : '') ||
        '';
    apiKeyInput.placeholder = `Enter ${provider.name} API Key`;
    getApiKeyButton.textContent = `Get ${provider.name} API Key`;
    saveButton.textContent = `Save ${provider.name} Settings`;
}

let localStorageGeminiApiKey = '';
let localStorageGeminiModel = '';

modelSelect.addEventListener(
    'change',
    () => {

        if (modelSelect.value === 'custom') {

            customModelInput.style.display =
                'block';

            customModelInput.focus();

        } else {

            customModelInput.style.display =
                'none';

            customModelInput.value = '';

        }

    }
);

providerButtons.forEach((button) => {
    button.addEventListener('click', () => {
        const providerId = button.dataset.provider;
        showProvider(providerId);
        statusText.innerText = '';

        chrome.storage.local.set(
            { selectedAiProvider: providerId },
            () => {
                if (chrome.runtime.lastError) {
                    statusText.innerText =
                        `Could not select provider: ${chrome.runtime.lastError.message}`;
                    return;
                }

                statusText.innerText =
                    `${providers[providerId].name} selected`;
            }
        );
    });
});

const saveButton =
    document.getElementById(
        'saveButton'
    );

const activateButton =
    document.getElementById(
        'activateButton'
    );

const getApiKeyButton =
    document.getElementById(
        'getApiKeyButton'
    );

const statusText =
    document.getElementById(
        'statusText'
    );

chrome.storage.local.get(

    [
        'selectedAiProvider',
        'apiKeysByProvider',
        'modelsByProvider',
        'geminiApiKey',
        'geminiModel'
    ],

    (result) => {

        savedApiKeysByProvider =
            result.apiKeysByProvider || {};
        savedModelsByProvider =
            result.modelsByProvider || {};
        localStorageGeminiApiKey =
            result.geminiApiKey || '';
        localStorageGeminiModel =
            result.geminiModel || '';

        showProvider(
            Object.prototype.hasOwnProperty.call(
                providers,
                result.selectedAiProvider
            )
                ? result.selectedAiProvider
                : 'openai'
        );

    }

);

getApiKeyButton.addEventListener(

    'click',

    () => {

        chrome.tabs.create({

            url:
                providers[selectedProvider].apiKeyUrl

        });

    }

);

saveButton.addEventListener(

    'click',

    () => {

        const apiKey =
            apiKeyInput.value.trim();

        if (!apiKey) {

            statusText.innerText =
                'Please enter an API key';

            return;

        }

        const selectedModel =
            modelSelect.value === 'custom'
                ? customModelInput.value.trim()
                : modelSelect.value;

        if (!selectedModel) {

            statusText.innerText =
                'Please enter a custom model name';

            return;
        }

        savedApiKeysByProvider = {
            ...savedApiKeysByProvider,
            [selectedProvider]: apiKey
        };
        savedModelsByProvider = {
            ...savedModelsByProvider,
            [selectedProvider]: selectedModel
        };

        const settings = {
            selectedAiProvider: selectedProvider,
            apiKeysByProvider: savedApiKeysByProvider,
            modelsByProvider: savedModelsByProvider
        };

        if (selectedProvider === 'gemini') {
            settings.geminiApiKey = apiKey;
            settings.geminiModel = selectedModel;
            localStorageGeminiApiKey = apiKey;
            localStorageGeminiModel = selectedModel;
        }

        chrome.storage.local.set(settings, () => {
            if (chrome.runtime.lastError) {
                statusText.innerText =
                    `Could not save settings: ${chrome.runtime.lastError.message}`;
                return;
            }

            const providerName = providers[selectedProvider].name;
            statusText.innerText = `${providerName} settings saved`;
        });

    }

);

activateButton.addEventListener(
    'click',
    async () => {

        try {

            const [tab] =
                await chrome.tabs.query({

                    active: true,

                    currentWindow: true

                });

            await chrome.scripting.executeScript({

                target: {

                    tabId: tab.id

                },

                files: [

                    'libs/marked.min.js',
                    'libs/katex/katex.min.js',
                    'libs/katex/contrib/auto-render.min.js',
                    'scripts/content.js'

                ]

            });

            statusText.innerText =
                `Docsense activated on page using ${providers[selectedProvider].name}`;

        } catch (error) {

            console.error(
                'Docsense activation failed:',
                error
            );

            statusText.innerText =
                'Could not activate Docsense on this page.';

        }

    }
);

const cheatModeToggle =
    document.getElementById('cheatModeToggle');

function updateCheatModeButton(enabled) {
    cheatModeToggle.classList.toggle('active', enabled);

    cheatModeToggle.setAttribute(
        'aria-pressed',
        String(enabled)
    );

    cheatModeToggle.title = enabled
        ? 'Disable Cheat Mode'
        : 'Enable Cheat Mode';
}

chrome.storage.local.get(
    ['docsenseCheatModeEnabled'],
    (result) => {
        updateCheatModeButton(
            result.docsenseCheatModeEnabled === true
        );
    }
);

cheatModeToggle.addEventListener('click', () => {
    chrome.storage.local.get(
        ['docsenseCheatModeEnabled'],
        (result) => {
            const enabled =
                result.docsenseCheatModeEnabled !== true;

            chrome.storage.local.set(
                { docsenseCheatModeEnabled: enabled },
                () => {
                    updateCheatModeButton(enabled);
                    statusText.innerText = enabled
                        ? 'Cheat Mode enabled'
                        : 'Cheat Mode disabled';
                }
            );
        }
    );
});