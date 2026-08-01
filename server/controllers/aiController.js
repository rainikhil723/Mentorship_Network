const Groq = require("groq-sdk");

const buildFallbackAdvice = (prompt) => {
    const trimmedPrompt = (prompt || '').trim();
    const skillsMatch = trimmedPrompt.match(/skills are: (.+)/i) || trimmedPrompt.match(/skills: (.+)/i);
    const skills = skillsMatch ? skillsMatch[1] : '';
    const skillList = skills
        ? skills.split(',').map((skill) => skill.trim()).filter(Boolean).slice(0, 4).join(', ')
        : 'problem solving and collaboration';

    return `I am a driven and adaptable professional with a strong interest in mentorship, growth, and building meaningful connections. My background is shaped by ${skillList}, and I bring a thoughtful, proactive approach to learning and helping others succeed.`;
};

exports.getAIAdvice = async (req, res) => {
    try {
        const { prompt } = req.body;

        if (!prompt || typeof prompt !== 'string' || !prompt.trim()) {
            return res.status(400).json({ success: false, message: 'Prompt is required.' });
        }

        if (!process.env.GROQ_API_KEY) {
            const fallbackAdvice = buildFallbackAdvice(prompt);
            return res.json({ success: true, advice: fallbackAdvice, source: 'fallback' });
        }

        try {
            const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });
            const chatCompletion = await groq.chat.completions.create({
                messages: [
                    {
                        role: 'system',
                        content: 'You are a professional profile writer. Give direct answers without any conversational filler.'
                    },
                    {
                        role: 'user',
                        content: prompt
                    }
                ],
                model: 'llama-3.1-8b-instant'
            });

            const response = chatCompletion.choices[0]?.message?.content || 'Could not generate bio.';
            return res.json({ success: true, advice: response.trim(), source: 'groq' });
        } catch (providerError) {
            console.error('Groq AI Error:', providerError);
            const fallbackAdvice = buildFallbackAdvice(prompt);
            return res.json({ success: true, advice: fallbackAdvice, source: 'fallback' });
        }
    } catch (error) {
        console.error('AI controller error:', error);
        return res.status(500).json({ success: false, message: 'AI generation failed.' });
    }
};

// controllers/aiController.js

exports.enhanceChatMessage = async (req, res) => {
    try {
        const { draftText, tone } = req.body;

        if (!draftText || typeof draftText !== 'string' || !draftText.trim()) {
            return res.status(400).json({ success: false, message: 'Message draft is required.' });
        }

        // Agar user ne tone select nahi kiya, toh default 'Professional' use karenge
        const selectedTone = tone || 'Professional';

        if (!process.env.GROQ_API_KEY) {
            return res.json({ success: true, enhancedText: draftText, source: 'fallback' });
        }

        try {
            // Groq Initialize kiya (Make sure upar const Groq = require("groq-sdk"); likha ho)
            const Groq = require("groq-sdk");
            const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });
            
            const chatCompletion = await groq.chat.completions.create({
                messages: [
                    {
                        role: 'system',
                        content: `You are an AI communication assistant in a professional mentorship application. Your task is to rewrite the user's chat message to perfectly match the requested tone: "${selectedTone}". Keep it natural, concise, and suitable for a chat app. DO NOT output any extra conversational filler, quotes, or introductory text. Output ONLY the rewritten message.`
                    },
                    {
                        role: 'user',
                        content: draftText
                    }
                ],
                // Wahi working model use kar rahe hain
                model: 'llama-3.1-8b-instant' 
            });

            const response = chatCompletion.choices[0]?.message?.content || draftText;
            
            return res.json({ success: true, enhancedText: response.trim(), source: 'groq' });
        } catch (providerError) {
            console.error('Groq Chat AI Error:', providerError);
            return res.status(500).json({ success: false, message: 'AI failed to enhance message.' });
        }

    } catch (error) {
        console.error('Chat controller error:', error);
        return res.status(500).json({ success: false, message: 'Server error during AI enhancement.' });
    }
};