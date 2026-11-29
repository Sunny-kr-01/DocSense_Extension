importScripts('./ai.js');

chrome.runtime.onConnect.addListener((port) => {
    if (port.name !== 'ASK_AI_STREAM') return;

    const controller = new AbortController();
    let requestStarted = false;

    port.onDisconnect.addListener(() => {
        controller.abort();
    });

    port.onMessage.addListener(async (message) => {
        if (requestStarted || message.type !== 'ASK_AI_STREAM') return;
        requestStarted = true;

        try {
            const result = await streamAI(
                message.provider,
                message.prompt,
                message.apiKey,
                message.model,
                (text) => port.postMessage({ type: 'chunk', text }),
                controller.signal
            );

            if (controller.signal.aborted) return;

            if (result.error) {
                port.postMessage({
                    type: 'error',
                    error: result.error
                });
                return;
            }

            port.postMessage({ type: 'complete' });
        } catch (error) {
            if (controller.signal.aborted) return;

            console.error('Background streaming error:', error);
            port.postMessage({
                type: 'error',
                error: { message: error.message }
            });
        }
    });
});

chrome.runtime.onMessage.addListener(

    async (message, sender, sendResponse) => {

        if (
            message.type === 'ASK_AI' ||
            message.type === 'ASK_GEMINI'
        ) {

            try {

                const provider = message.provider ||
                    (message.type === 'ASK_GEMINI' ? 'gemini' : 'openai');
                const providers = {
                    gemini: askGemini,
                    openai: askOpenAI,
                    groq: askGroq,
                    anthropic: askAnthropic
                };
                const requestAI =
                    Object.prototype.hasOwnProperty.call(providers, provider)
                        ? providers[provider]
                        : null;

                if (!requestAI) {
                    sendResponse({
                        error: {
                            message: `Unsupported AI provider: ${provider}`
                        }
                    });
                    return true;
                }

                const aiResponse = await requestAI(
                    message.prompt,
                    message.apiKey,
                    message.model
                );


                sendResponse(aiResponse);

            }

            catch (error) {

                console.error(
                    'Background Error:',
                    error
                );



                sendResponse({

                    error: {
                        message: error.message
                    }

                });

            }

        }



        // IMPORTANT
        return true;

    }

);