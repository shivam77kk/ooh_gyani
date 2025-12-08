export const getTTSUrl = async (req, res) => {
    try {
        const { text, lang = 'en', speed = 1 } = req.body;

        if (!text) {
            return res.status(400).json({ success: false, error: 'Text is required' });
        }

        // Google Translate TTS (unofficial but widely used for demos/hackathons)
        // For production, use Google Cloud Text-to-Speech API
        const encodedText = encodeURIComponent(text);
        const url = `https://translate.google.com/translate_tts?ie=UTF-8&q=${encodedText}&tl=${lang}&client=tw-ob&ttsspeed=${speed}`;

        res.json({
            success: true,
            data: {
                url,
                text,
                lang
            }
        });
    } catch (error) {
        res.status(500).json({ success: false, error: 'TTS generation failed' });
    }
};
