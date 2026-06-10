/**
 * AI YouTube Script Generator Pro — Backend Server
 * Express.js + OpenAI Integration
 */

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const { OpenAI } = require('openai');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// ─── Middleware ────────────────────────────────────────────────────────────────
app.use(helmet());
app.use(cors({ origin: process.env.FRONTEND_URL || 'http://localhost:3000' }));
app.use(express.json({ limit: '10kb' }));

// Rate limiting — 50 requests per 15 minutes per IP
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 50,
  message: { error: 'Too many requests. Please try again later.' },
});
app.use('/api/', limiter);

// ─── OpenAI Client ─────────────────────────────────────────────────────────────
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

// ─── Helper: Call OpenAI ───────────────────────────────────────────────────────
async function callOpenAI(systemPrompt, userPrompt, maxTokens = 1500) {
  const response = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt },
    ],
    max_tokens: maxTokens,
    temperature: 0.8,
  });
  return response.choices[0].message.content;
}

// ─── Routes ────────────────────────────────────────────────────────────────────

/**
 * POST /api/generate-script
 * Full YouTube script generation
 */
app.post('/api/generate-script', async (req, res) => {
  try {
    const { topic, niche, tone, audienceLevel, duration } = req.body;

    if (!topic || !niche || !tone) {
      return res.status(400).json({ error: 'topic, niche, and tone are required.' });
    }

    const systemPrompt = `You are a world-class YouTube script writer specializing in viral content.
You write for ${audienceLevel || 'intermediate'} audiences.
Tone: ${tone}. Niche: ${niche}.
Always structure your response as valid JSON with the exact keys requested.`;

    const userPrompt = `Write a complete YouTube script about "${topic}".
Target duration: ${duration || '8-10'} minutes.

Return ONLY valid JSON (no markdown) with this structure:
{
  "hook": "Compelling first 5 seconds that grabs attention immediately",
  "introduction": "30-60 second intro that establishes credibility and previews value",
  "mainContent": [
    { "section": "Section Title", "content": "Detailed script for this section", "duration": "2 min" }
  ],
  "conclusion": "Strong wrap-up summarizing key points",
  "cta": "Clear call-to-action (subscribe, comment, next video)",
  "totalWordCount": 1200,
  "estimatedDuration": "8 minutes"
}`;

    const raw = await callOpenAI(systemPrompt, userPrompt, 2000);
    const cleaned = raw.replace(/```json|```/g, '').trim();
    const script = JSON.parse(cleaned);

    res.json({ success: true, data: script });
  } catch (err) {
    console.error('Script generation error:', err.message);
    res.status(500).json({ error: 'Failed to generate script. Please try again.' });
  }
});

/**
 * POST /api/generate-hooks
 * Generate 5 viral hooks for a topic
 */
app.post('/api/generate-hooks', async (req, res) => {
  try {
    const { topic, tone, niche } = req.body;

    if (!topic) return res.status(400).json({ error: 'topic is required.' });

    const systemPrompt = `You are a viral content strategist. Generate punchy, scroll-stopping YouTube hooks.
Tone: ${tone || 'engaging'}. Niche: ${niche || 'general'}.
Return only valid JSON, no markdown.`;

    const userPrompt = `Generate 5 unique viral hooks for a YouTube video about: "${topic}"

Each hook should use a different psychological trigger:
1. Curiosity gap
2. Shocking statistic or fact
3. Bold controversial claim
4. Relatable problem/pain point
5. Promise of transformation

Return ONLY valid JSON:
{
  "hooks": [
    { "type": "Curiosity Gap", "hook": "...", "psychTrigger": "Why this works" },
    { "type": "Shocking Stat", "hook": "...", "psychTrigger": "Why this works" },
    { "type": "Bold Claim", "hook": "...", "psychTrigger": "Why this works" },
    { "type": "Pain Point", "hook": "...", "psychTrigger": "Why this works" },
    { "type": "Transformation", "hook": "...", "psychTrigger": "Why this works" }
  ]
}`;

    const raw = await callOpenAI(systemPrompt, userPrompt, 800);
    const cleaned = raw.replace(/```json|```/g, '').trim();
    const hooks = JSON.parse(cleaned);

    res.json({ success: true, data: hooks });
  } catch (err) {
    console.error('Hook generation error:', err.message);
    res.status(500).json({ error: 'Failed to generate hooks. Please try again.' });
  }
});

/**
 * POST /api/seo-optimize
 * Generate YouTube SEO metadata
 */
app.post('/api/seo-optimize', async (req, res) => {
  try {
    const { topic, niche, script } = req.body;

    if (!topic) return res.status(400).json({ error: 'topic is required.' });

    const systemPrompt = `You are a YouTube SEO expert with deep knowledge of algorithm optimization.
Niche: ${niche || 'general'}. Return only valid JSON.`;

    const userPrompt = `Optimize YouTube metadata for the topic: "${topic}"
${script ? `Script excerpt: "${script.substring(0, 300)}..."` : ''}

Return ONLY valid JSON:
{
  "titles": [
    { "title": "...", "score": 92, "reason": "Why this title works" },
    { "title": "...", "score": 88, "reason": "..." },
    { "title": "...", "score": 85, "reason": "..." }
  ],
  "description": "Full 200-300 word YouTube description with natural keyword integration",
  "tags": ["tag1", "tag2", "tag3", "...up to 20 tags"],
  "keywords": [
    { "keyword": "main keyword", "searchVolume": "High", "competition": "Medium" },
    { "keyword": "long-tail keyword", "searchVolume": "Medium", "competition": "Low" }
  ],
  "thumbnailIdeas": ["Idea 1", "Idea 2", "Idea 3"],
  "bestUploadTime": "Thursday 2-4 PM EST"
}`;

    const raw = await callOpenAI(systemPrompt, userPrompt, 1200);
    const cleaned = raw.replace(/```json|```/g, '').trim();
    const seo = JSON.parse(cleaned);

    res.json({ success: true, data: seo });
  } catch (err) {
    console.error('SEO optimization error:', err.message);
    res.status(500).json({ error: 'Failed to optimize SEO. Please try again.' });
  }
});

/**
 * POST /api/score-script
 * Analyze and score script quality
 */
app.post('/api/score-script', async (req, res) => {
  try {
    const { script } = req.body;

    if (!script) return res.status(400).json({ error: 'script text is required.' });

    const systemPrompt = `You are a YouTube content quality analyst. Score scripts objectively. Return only valid JSON.`;

    const userPrompt = `Analyze this YouTube script and provide detailed quality scoring:

"${script.substring(0, 1500)}"

Return ONLY valid JSON:
{
  "overallScore": 78,
  "breakdown": {
    "engagement": { "score": 80, "feedback": "Specific actionable feedback" },
    "clarity": { "score": 75, "feedback": "Specific actionable feedback" },
    "seo": { "score": 70, "feedback": "Specific actionable feedback" },
    "structure": { "score": 85, "feedback": "Specific actionable feedback" },
    "hook": { "score": 90, "feedback": "Specific actionable feedback" }
  },
  "strengths": ["strength 1", "strength 2", "strength 3"],
  "improvements": ["improvement 1", "improvement 2", "improvement 3"],
  "estimatedRetention": "65%",
  "grade": "B+"
}`;

    const raw = await callOpenAI(systemPrompt, userPrompt, 800);
    const cleaned = raw.replace(/```json|```/g, '').trim();
    const score = JSON.parse(cleaned);

    res.json({ success: true, data: score });
  } catch (err) {
    console.error('Script scoring error:', err.message);
    res.status(500).json({ error: 'Failed to score script. Please try again.' });
  }
});

// ─── Health Check ──────────────────────────────────────────────────────────────
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// ─── 404 Handler ──────────────────────────────────────────────────────────────
app.use((req, res) => res.status(404).json({ error: 'Route not found.' }));

// ─── Error Handler ─────────────────────────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Internal server error.' });
});

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
