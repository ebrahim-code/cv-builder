const express = require('express');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const authMiddleware = require('../middleware/auth');
const router = express.Router();

// Get the API key from environment
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

router.post('/generate-about', authMiddleware, async (req, res) => {
  try {
    const { prompt } = req.body;
    if (!prompt) return res.status(400).json({ message: 'Prompt is required' });

    // Ensure we are using the new genai SDK syntax
    // According to standard Google Gen AI docs for standard models:
    const model = genAI.getGenerativeModel({ model: "gemini-pro" });
    
    const fullPrompt = `Write a professional "About Me" summary for a CV based on this input: "${prompt}". Keep it under 4 sentences. Tone should be professional, confident, and action-oriented. Do not include any introductory text, just the summary itself.`;
    
    const result = await model.generateContent(fullPrompt);
    const response = await result.response;
    const text = response.text();

    res.json({ result: text.trim() });
  } catch (error) {
    console.error('AI Generation Error:', error);
    res.status(500).json({ message: 'Failed to generate AI content', error: error.message });
  }
});

router.post('/generate-experience', authMiddleware, async (req, res) => {
  try {
    const { prompt } = req.body;
    if (!prompt) return res.status(400).json({ message: 'Prompt is required' });

    const model = genAI.getGenerativeModel({ model: "gemini-pro" });
    
    const fullPrompt = `Write 3 professional bullet points describing work experience for a CV based on this input: "${prompt}". Focus on achievements, metrics, and action verbs. Output only the bullet points.`;

    
    const result = await model.generateContent(fullPrompt);
    const response = await result.response;
    const text = response.text();

    res.json({ result: text.trim() });
  } catch (error) {
    console.error('AI Generation Error:', error);
    res.status(500).json({ message: 'Failed to generate AI content', error: error.message });
  }
});

module.exports = router;
