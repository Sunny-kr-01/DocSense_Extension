async function askGemini(
    prompt,
    apiKey,
    model = 'gemini-3.5-flash-lite'
) {
    const makeRequest = async () => {
        const response = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
            {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    contents: [
                        {
                            parts: [
                                {
                                    text: prompt
                                }
                            ]
                        }
                    ]
                })
            }
        );

        return response.json();
    };

    try {
        const data = await makeRequest();
        const errorMessage =
            data?.error?.message?.toLowerCase() || '';
        const shouldRetry =
            errorMessage.includes('503') ||
            errorMessage.includes('busy') ||
            errorMessage.includes('overloaded') ||
            errorMessage.includes('unavailable');

        if (shouldRetry) {
            await new Promise((resolve) => setTimeout(resolve, 3000));
            return await makeRequest();
        }

        return data;
    } catch (error) {
        console.error('Gemini API Error:', error);
        return {
            error: {
                message: error.message
            }
        };
    }
}

function formatAIResponse(text) {
    return {
        candidates: [
            {
                content: {
                    parts: [
                        {
                            text
                        }
                    ]
                }
            }
        ]
    };
}

async function askOpenAICompatible(
    providerName,
    endpoint,
    prompt,
    apiKey,
    model
) {
    try {
        const response = await fetch(endpoint, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${apiKey}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                model,
                messages: [
                    {
                        role: 'user',
                        content: prompt
                    }
                ]
            })
        });
        const data = await response.json();

        if (!response.ok) {
            return {
                error: {
                    message:
                        data?.error?.message ||
                        `${providerName} API request failed (HTTP ${response.status}).`
                }
            };
        }

        const text = data?.choices?.[0]?.message?.content;
        if (typeof text !== 'string' || !text.trim()) {
            return {
                error: {
                    message: `${providerName} returned an empty response.`
                }
            };
        }

        return formatAIResponse(text);
    } catch (error) {
        console.error(`${providerName} API Error:`, error);
        return {
            error: {
                message: error.message
            }
        };
    }
}

async function askOpenAI(
    prompt,
    apiKey,
    model = 'gpt-6-luna'
) {
    try {
        const response = await fetch(
            'https://api.openai.com/v1/responses',
            {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${apiKey}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    model,
                    input: prompt
                })
            }
        );
        const data = await response.json();

        if (!response.ok) {
            return {
                error: {
                    message:
                        data?.error?.message ||
                        `ChatGPT API request failed (HTTP ${response.status}).`
                }
            };
        }

        const text =
            data?.output_text ||
            data?.output
                ?.flatMap((item) => item.content || [])
                .filter((item) => item.type === 'output_text')
                .map((item) => item.text)
                .join('\n');

        if (typeof text !== 'string' || !text.trim()) {
            return {
                error: {
                    message: 'ChatGPT returned an empty response.'
                }
            };
        }

        return formatAIResponse(text);
    } catch (error) {
        console.error('ChatGPT API Error:', error);
        return {
            error: {
                message: error.message
            }
        };
    }
}

async function askGroq(
    prompt,
    apiKey,
    model = 'openai/gpt-oss-20b'
) {
    return askOpenAICompatible(
        'Groq',
        'https://api.groq.com/openai/v1/chat/completions',
        prompt,
        apiKey,
        model
    );
}

async function askAnthropic(
    prompt,
    apiKey,
    model = 'claude-sonnet-5-5'
) {
    try {
        const response = await fetch(
            'https://api.anthropic.com/v1/messages',
            {
                method: 'POST',
                headers: {
                    'x-api-key': apiKey,
                    'anthropic-version': '2023-06-01',
                    'anthropic-dangerous-direct-browser-access': 'true',
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    model,
                    max_tokens: 4096,
                    messages: [
                        {
                            role: 'user',
                            content: prompt
                        }
                    ]
                })
            }
        );
        const data = await response.json();

        if (!response.ok) {
            return {
                error: {
                    message:
                        data?.error?.message ||
                        `Claude API request failed (HTTP ${response.status}).`
                }
            };
        }

        const text = Array.isArray(data?.content)
            ? data.content
                .filter((block) => block.type === 'text')
                .map((block) => block.text)
                .join('\n')
            : '';

        if (!text.trim()) {
            return {
                error: {
                    message: 'Claude returned an empty response.'
                }
            };
        }

        return formatAIResponse(text);
    } catch (error) {
        console.error('Claude API Error:', error);
        return {
            error: {
                message: error.message
            }
        };
    }
}

async function streamAI(
    provider,
    prompt,
    apiKey,
    model,
    onText,
    signal,
    retryGemini = true
) {
    let endpoint;
    let headers;
    let body;

    switch (provider) {
        case 'gemini':
            endpoint =
                `https://generativelanguage.googleapis.com/v1beta/models/${model}:streamGenerateContent?alt=sse&key=${encodeURIComponent(apiKey)}`;
            headers = {
                'Content-Type': 'application/json'
            };
            body = {
                contents: [{ parts: [{ text: prompt }] }]
            };
            break;
        case 'openai':
            endpoint = 'https://api.openai.com/v1/responses';
            headers = {
                'Authorization': `Bearer ${apiKey}`,
                'Content-Type': 'application/json'
            };
            body = {
                model,
                input: prompt,
                stream: true
            };
            break;
        case 'groq':
            endpoint = 'https://api.groq.com/openai/v1/chat/completions';
            headers = {
                'Authorization': `Bearer ${apiKey}`,
                'Content-Type': 'application/json'
            };
            body = {
                model,
                messages: [{ role: 'user', content: prompt }],
                stream: true
            };
            break;
        case 'anthropic':
            endpoint = 'https://api.anthropic.com/v1/messages';
            headers = {
                'x-api-key': apiKey,
                'anthropic-version': '2023-06-01',
                'anthropic-dangerous-direct-browser-access': 'true',
                'Content-Type': 'application/json'
            };
            body = {
                model,
                max_tokens: 4096,
                messages: [{ role: 'user', content: prompt }],
                stream: true
            };
            break;
        default:
            return {
                error: {
                    message: `Unsupported AI provider: ${provider}`
                }
            };
    }

    try {
        const response = await fetch(endpoint, {
            method: 'POST',
            headers,
            body: JSON.stringify(body),
            signal
        });

        if (!response.ok) {
            const errorText = await response.text();
            let errorMessage = errorText;

            try {
                const errorData = JSON.parse(errorText);
                errorMessage =
                    errorData?.error?.message ||
                    errorData?.message ||
                    errorText;
            } catch {
                // Keep the response text when the provider doesn't return JSON.
            }

            const retryMessage = errorMessage.toLowerCase();
            if (
                provider === 'gemini' &&
                retryGemini &&
                (
                    response.status === 503 ||
                    retryMessage.includes('busy') ||
                    retryMessage.includes('overloaded') ||
                    retryMessage.includes('unavailable')
                )
            ) {
                await new Promise((resolve) => setTimeout(resolve, 3000));
                return streamAI(
                    provider,
                    prompt,
                    apiKey,
                    model,
                    onText,
                    signal,
                    false
                );
            }

            return {
                error: {
                    message: errorMessage ||
                        `AI API request failed (HTTP ${response.status}).`
                }
            };
        }

        if (!response.body) {
            return {
                error: {
                    message: 'The AI provider did not return a readable stream.'
                }
            };
        }

        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';
        let receivedText = false;

        const handleEvent = (line) => {
            if (!line.startsWith('data:')) return;

            const data = line.slice(5).trim();
            if (!data || data === '[DONE]') return;

            let event;
            try {
                event = JSON.parse(data);
            } catch (error) {
                throw new Error(
                    `Could not parse a ${provider} streaming event: ${error.message}`
                );
            }

            const eventError =
                event.error?.message ||
                event.response?.error?.message;
            if (eventError) {
                throw new Error(eventError);
            }

            let text = '';
            if (provider === 'gemini') {
                text = event.candidates?.[0]?.content?.parts
                    ?.map((part) => part.text || '')
                    .join('') || '';
            } else if (provider === 'openai') {
                text = event.type === 'response.output_text.delta'
                    ? event.delta || ''
                    : '';
            } else if (provider === 'groq') {
                const content = event.choices?.[0]?.delta?.content;
                text = typeof content === 'string'
                    ? content
                    : Array.isArray(content)
                        ? content.map((part) => part.text || '').join('')
                        : '';
            } else if (
                provider === 'anthropic' &&
                event.type === 'content_block_delta'
            ) {
                text = event.delta?.text || '';
            }

            if (text) {
                receivedText = true;
                onText(text);
            }
        };

        try {
            while (true) {
                const { value, done } = await reader.read();
                buffer += decoder.decode(value || new Uint8Array(), {
                    stream: !done
                });

                const lines = buffer.split(/\r?\n/);
                buffer = lines.pop() || '';
                lines.forEach(handleEvent);

                if (done) break;
            }

            if (buffer) handleEvent(buffer);
        } finally {
            reader.releaseLock();
        }

        if (!receivedText) {
            return {
                error: {
                    message: 'The AI provider returned an empty response.'
                }
            };
        }

        return {};
    } catch (error) {
        if (signal?.aborted) return {};

        const providerName = provider === 'anthropic' ? 'Claude' : provider;
        console.error(`${providerName} streaming API error:`, error);
        return {
            error: {
                message: error.message
            }
        };
    }
}
