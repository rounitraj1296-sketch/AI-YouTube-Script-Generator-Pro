/**
 * AI YouTube Script Generator Pro — Frontend
 * React + Tailwind CSS + Anthropic API (Claude in Claude)
 *
 * Features: Script Generator, Hook Generator, SEO Tools,
 *           Quality Scorer, Duration Estimator, TTS Preview
 */

import React, { useState, useRef, useCallback } from 'react';

// ─── Icons (inline SVGs to avoid dependency issues) ───────────────────────────
const Icon = ({ name, size = 18 }) => {
  const icons = {
    home: <><rect x="3" y="9" width="18" height="13" rx="2"/><polyline points="1 9 12 2 23 9"/></>,
    script: <><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></>,
    zap: <><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></>,
    trending: <><polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/></>,
    star: <><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></>,
    clock: <><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></>,
    volume: <><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07"/></>,
    copy: <><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></>,
    check: <><polyline points="20 6 9 17 4 12"/></>,
    loader: <><line x1="12" y1="2" x2="12" y2="6"/><line x1="12" y1="18" x2="12" y2="22"/><line x1="4.93" y1="4.93" x2="7.76" y2="7.76"/><line x1="16.24" y1="16.24" x2="19.07" y2="19.07"/><line x1="2" y1="12" x2="6" y2="12"/><line x1="18" y1="12" x2="22" y2="12"/><line x1="4.93" y1="19.07" x2="7.76" y2="16.24"/><line x1="16.24" y1="7.76" x2="19.07" y2="4.93"/></>,
    youtube: <><path d="M22.54 6.42a2.78 2.78 0 0 0-1.95-1.96C18.88 4 12 4 12 4s-6.88 0-8.59.46a2.78 2.78 0 0 0-1.95 1.96A29 29 0 0 0 1 12a29 29 0 0 0 .46 5.58A2.78 2.78 0 0 0 3.41 19.6C5.12 20 12 20 12 20s6.88 0 8.59-.46a2.78 2.78 0 0 0 1.95-1.96A29 29 0 0 0 23 12a29 29 0 0 0-.46-5.58z"/><polygon points="9.75 15.02 15.5 12 9.75 8.98 9.75 15.02" fill="currentColor"/></>,
    chevron: <><polyline points="9 18 15 12 9 6"/></>,
    x: <><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></>,
    refresh: <><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></>,
    award: <><circle cx="12" cy="8" r="6"/><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"/></>,
    tag: <><path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><line x1="7" y1="7" x2="7.01" y2="7"/></>,
    key: <><path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4"/></>,
    menu: <><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/></>,
  };
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      {icons[name]}
    </svg>
  );
};

// ─── API Helper (calls backend or Anthropic directly) ─────────────────────────
async function callClaude(prompt, systemPrompt = '') {
  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1000,
      system: systemPrompt || 'You are a YouTube content expert. Always respond with valid JSON only, no markdown fences.',
      messages: [{ role: 'user', content: prompt }],
    }),
  });
  const data = await response.json();
  const text = data.content?.map(b => b.text || '').join('') || '';
  return text.replace(/```json|```/g, '').trim();
}

// ─── Reusable Components ──────────────────────────────────────────────────────

function GlassCard({ children, className = '', glow = false }) {
  return (
    <div className={`
      relative rounded-2xl border border-white/10 
      bg-gradient-to-br from-white/5 to-white/[0.02]
      backdrop-blur-xl shadow-xl
      ${glow ? 'shadow-red-500/10' : ''}
      ${className}
    `}>
      {children}
    </div>
  );
}

function Button({ children, onClick, variant = 'primary', disabled = false, className = '', icon }) {
  const variants = {
    primary: 'bg-gradient-to-r from-red-600 to-red-500 hover:from-red-500 hover:to-red-400 text-white shadow-lg shadow-red-500/25',
    secondary: 'bg-white/10 hover:bg-white/15 text-white border border-white/10',
    ghost: 'text-gray-400 hover:text-white hover:bg-white/5',
    success: 'bg-gradient-to-r from-emerald-600 to-emerald-500 text-white',
    outline: 'border border-red-500/50 text-red-400 hover:bg-red-500/10',
  };
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`
        flex items-center gap-2 px-4 py-2.5 rounded-xl font-medium text-sm
        transition-all duration-200 active:scale-95
        disabled:opacity-40 disabled:cursor-not-allowed disabled:active:scale-100
        ${variants[variant]} ${className}
      `}
    >
      {icon && <Icon name={icon} size={16} />}
      {children}
    </button>
  );
}

function Input({ label, placeholder, value, onChange, type = 'text', className = '' }) {
  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      {label && <label className="text-xs font-medium text-gray-400 uppercase tracking-wider">{label}</label>}
      <input
        type={type}
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        className="bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-500
          focus:outline-none focus:border-red-500/50 focus:bg-white/8 transition-all text-sm"
      />
    </div>
  );
}

function Select({ label, value, onChange, options }) {
  return (
    <div className="flex flex-col gap-1.5">
      {label && <label className="text-xs font-medium text-gray-400 uppercase tracking-wider">{label}</label>}
      <select
        value={value}
        onChange={e => onChange(e.target.value)}
        className="bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white
          focus:outline-none focus:border-red-500/50 transition-all text-sm appearance-none cursor-pointer"
      >
        {options.map(opt => (
          <option key={opt.value} value={opt.value} className="bg-gray-900">{opt.label}</option>
        ))}
      </select>
    </div>
  );
}

function Badge({ children, color = 'red' }) {
  const colors = {
    red: 'bg-red-500/20 text-red-400 border-red-500/20',
    emerald: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/20',
    blue: 'bg-blue-500/20 text-blue-400 border-blue-500/20',
    amber: 'bg-amber-500/20 text-amber-400 border-amber-500/20',
    purple: 'bg-purple-500/20 text-purple-400 border-purple-500/20',
  };
  return (
    <span className={`px-2.5 py-1 rounded-lg text-xs font-medium border ${colors[color]}`}>
      {children}
    </span>
  );
}

function Loader() {
  return (
    <div className="flex items-center justify-center p-16">
      <div className="relative">
        <div className="w-16 h-16 rounded-full border-2 border-white/5 border-t-red-500 animate-spin" />
        <div className="absolute inset-0 flex items-center justify-center">
          <Icon name="youtube" size={20} />
        </div>
      </div>
    </div>
  );
}

function CopyButton({ text }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      onClick={() => { navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 2000); }}
      className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-white transition-colors"
    >
      <Icon name={copied ? 'check' : 'copy'} size={14} />
      {copied ? 'Copied!' : 'Copy'}
    </button>
  );
}

function ScoreRing({ score, label }) {
  const clr = score >= 80 ? '#10b981' : score >= 60 ? '#f59e0b' : '#ef4444';
  const r = 36, c = 2 * Math.PI * r, dash = (score / 100) * c;
  return (
    <div className="flex flex-col items-center gap-2">
      <svg width="90" height="90" viewBox="0 0 90 90">
        <circle cx="45" cy="45" r={r} fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="8" />
        <circle cx="45" cy="45" r={r} fill="none" stroke={clr} strokeWidth="8"
          strokeDasharray={`${dash} ${c}`} strokeLinecap="round"
          transform="rotate(-90 45 45)" />
        <text x="45" y="45" textAnchor="middle" dominantBaseline="middle"
          fill="white" fontSize="16" fontWeight="600">{score}</text>
      </svg>
      <span className="text-xs text-gray-400">{label}</span>
    </div>
  );
}

// ─── Duration Estimator ────────────────────────────────────────────────────────
function estimateDuration(text) {
  const wpm = 150; // avg speaking pace
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  const minutes = Math.round(words / wpm);
  const seconds = Math.round((words / wpm - Math.floor(words / wpm)) * 60);
  return { words, minutes, seconds, display: `${minutes}m ${seconds}s` };
}

// ─── Pages ─────────────────────────────────────────────────────────────────────

// Dashboard Page
function Dashboard({ setPage }) {
  const stats = [
    { label: 'Scripts Generated', value: '2,847', icon: 'script', color: 'red' },
    { label: 'Avg Quality Score', value: '84%', icon: 'star', color: 'amber' },
    { label: 'SEO Reports', value: '1,203', icon: 'trending', color: 'emerald' },
    { label: 'Hooks Created', value: '9,512', icon: 'zap', color: 'blue' },
  ];
  const colorMap = { red: 'from-red-500/20 to-red-600/5 border-red-500/20 text-red-400', amber: 'from-amber-500/20 to-amber-600/5 border-amber-500/20 text-amber-400', emerald: 'from-emerald-500/20 to-emerald-600/5 border-emerald-500/20 text-emerald-400', blue: 'from-blue-500/20 to-blue-600/5 border-blue-500/20 text-blue-400' };

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Hero */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-red-900/40 via-gray-900/60 to-gray-900 border border-white/10 p-8 md:p-12">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_rgba(239,68,68,0.15)_0%,_transparent_60%)]" />
        <div className="relative">
          <Badge color="red">✨ AI-Powered Studio</Badge>
          <h1 className="mt-4 text-4xl md:text-5xl font-bold text-white leading-tight">
            Creator Studio <br />
            <span className="bg-gradient-to-r from-red-400 to-rose-300 bg-clip-text text-transparent">
              Script Generator Pro
            </span>
          </h1>
          <p className="mt-4 text-gray-400 max-w-lg leading-relaxed">
            Generate viral YouTube scripts, hooks, SEO metadata, and quality scores — powered by AI. Built for serious creators.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button onClick={() => setPage('script')} icon="script">Generate Script</Button>
            <Button onClick={() => setPage('hooks')} variant="secondary" icon="zap">Viral Hooks</Button>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map(s => (
          <GlassCard key={s.label} className={`p-5 bg-gradient-to-br border ${colorMap[s.color]}`}>
            <div className={`mb-3 ${colorMap[s.color].split(' ').find(c => c.startsWith('text-'))}`}>
              <Icon name={s.icon} size={20} />
            </div>
            <div className="text-2xl font-bold text-white">{s.value}</div>
            <div className="text-xs text-gray-400 mt-1">{s.label}</div>
          </GlassCard>
        ))}
      </div>

      {/* Quick Actions */}
      <div>
        <h2 className="text-lg font-semibold text-white mb-4">Quick Actions</h2>
        <div className="grid md:grid-cols-3 gap-4">
          {[
            { page: 'script', icon: 'script', title: 'Full Script', desc: 'Hook → Intro → Content → CTA', color: 'red' },
            { page: 'hooks', icon: 'zap', title: 'Hook Generator', desc: '5 viral hooks with psychology', color: 'amber' },
            { page: 'seo', icon: 'trending', title: 'SEO Optimizer', desc: 'Titles, tags, description', color: 'emerald' },
          ].map(a => (
            <GlassCard key={a.page} className="p-6 cursor-pointer hover:border-white/20 transition-all group"
              onClick={() => setPage(a.page)}>
              <div className="flex items-start justify-between">
                <div>
                  <div className={`text-${a.color}-400 mb-3`}><Icon name={a.icon} size={22} /></div>
                  <h3 className="text-white font-semibold">{a.title}</h3>
                  <p className="text-gray-400 text-sm mt-1">{a.desc}</p>
                </div>
                <div className="text-gray-600 group-hover:text-gray-400 transition-colors">
                  <Icon name="chevron" size={16} />
                </div>
              </div>
            </GlassCard>
          ))}
        </div>
      </div>

      {/* Tips */}
      <GlassCard className="p-6">
        <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4">Pro Tips</h2>
        <div className="grid md:grid-cols-2 gap-4">
          {[
            '🎯 Start with a hook that creates a curiosity gap in the first 5 seconds',
            '📊 Videos between 8-12 minutes have highest average view duration',
            '🔑 Include your primary keyword in the first 25 words of your description',
            '⏱ Use chapter timestamps to boost watch time and reduce drop-off',
          ].map((tip, i) => (
            <div key={i} className="flex items-start gap-3 text-sm text-gray-400 leading-relaxed">
              <div className="w-5 h-5 rounded-full bg-red-500/20 text-red-400 flex items-center justify-center flex-shrink-0 text-xs font-bold mt-0.5">{i + 1}</div>
              {tip}
            </div>
          ))}
        </div>
      </GlassCard>
    </div>
  );
}

// Script Generator Page
function ScriptGenerator() {
  const [form, setForm] = useState({ topic: '', niche: 'Technology', tone: 'Educational', audience: 'Intermediate', duration: '8-10' });
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const generate = async () => {
    if (!form.topic) return setError('Please enter a topic');
    setLoading(true); setError(''); setResult(null);
    try {
      const prompt = `Generate a complete YouTube script about "${form.topic}" for a ${form.niche} channel.
Tone: ${form.tone}. Audience: ${form.audience}. Target duration: ${form.duration} minutes.

Return ONLY valid JSON (no markdown):
{
  "hook": "Compelling 5-second opening that grabs attention immediately",
  "introduction": "60-90 second introduction establishing credibility",
  "mainContent": [
    {"section": "Section Title", "content": "2-3 paragraphs of script content", "duration": "2 min"},
    {"section": "Section 2", "content": "2-3 paragraphs of script content", "duration": "3 min"},
    {"section": "Section 3", "content": "2-3 paragraphs of script content", "duration": "2 min"}
  ],
  "conclusion": "Strong 60-second conclusion summarizing key insights",
  "cta": "Specific call-to-action for subscribe/comment/next video",
  "estimatedDuration": "${form.duration} minutes"
}`;
      const raw = await callClaude(prompt, `You are a viral YouTube script writer. Tone: ${form.tone}. Be specific and engaging, not generic. Return only valid JSON.`);
      setResult(JSON.parse(raw));
    } catch (e) {
      setError('Generation failed. Check your connection and try again.');
    } finally { setLoading(false); }
  };

  const fullScript = result ? [result.hook, result.introduction, ...(result.mainContent?.map(s => `[${s.section}]\n${s.content}`) || []), result.conclusion, result.cta].join('\n\n') : '';
  const duration = fullScript ? estimateDuration(fullScript) : null;

  return (
    <div className="space-y-6 animate-fadeIn">
      <div>
        <h1 className="text-2xl font-bold text-white">Script Generator</h1>
        <p className="text-gray-400 text-sm mt-1">Full YouTube scripts with hook, content, and CTA</p>
      </div>

      <GlassCard className="p-6">
        <div className="grid md:grid-cols-2 gap-4">
          <Input label="Video Topic" placeholder="e.g. How to grow on YouTube in 2025" value={form.topic} onChange={v => setForm(p => ({ ...p, topic: v }))} className="md:col-span-2" />
          <Select label="Niche" value={form.niche} onChange={v => setForm(p => ({ ...p, niche: v }))} options={['Technology', 'Finance', 'Health & Fitness', 'Gaming', 'Education', 'Lifestyle', 'Business', 'Entertainment', 'Travel', 'Food'].map(x => ({ value: x, label: x }))} />
          <Select label="Tone" value={form.tone} onChange={v => setForm(p => ({ ...p, tone: v }))} options={['Educational', 'Funny', 'Storytelling', 'Motivational', 'Professional', 'Conversational', 'Dramatic'].map(x => ({ value: x, label: x }))} />
          <Select label="Audience Level" value={form.audience} onChange={v => setForm(p => ({ ...p, audience: v }))} options={['Beginner', 'Intermediate', 'Expert'].map(x => ({ value: x, label: x }))} />
          <Select label="Target Duration" value={form.duration} onChange={v => setForm(p => ({ ...p, duration: v }))} options={['3-5', '5-8', '8-10', '10-15', '15-20'].map(x => ({ value: x, label: `${x} minutes` }))} />
        </div>
        {error && <p className="mt-4 text-red-400 text-sm">{error}</p>}
        <div className="mt-4">
          <Button onClick={generate} disabled={loading} icon={loading ? 'loader' : 'script'}>
            {loading ? 'Generating Script...' : 'Generate Full Script'}
          </Button>
        </div>
      </GlassCard>

      {loading && <Loader />}

      {result && (
        <div className="space-y-4">
          {/* Duration estimate */}
          {duration && (
            <GlassCard className="p-4 flex items-center gap-6">
              <div className="flex items-center gap-2 text-amber-400"><Icon name="clock" size={16} /><span className="text-sm font-medium">Est. Duration: {duration.display}</span></div>
              <div className="text-gray-400 text-sm">{duration.words.toLocaleString()} words</div>
              <div className="ml-auto"><Badge color="emerald">Ready to Record</Badge></div>
            </GlassCard>
          )}

          {/* Hook */}
          <GlassCard className="p-6 border-red-500/20" glow>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2"><Badge color="red">🎣 Hook (0-5 sec)</Badge></div>
              <CopyButton text={result.hook} />
            </div>
            <p className="text-white leading-relaxed text-lg font-medium">{result.hook}</p>
          </GlassCard>

          {/* Introduction */}
          <GlassCard className="p-6">
            <div className="flex items-center justify-between mb-3">
              <Badge color="blue">📢 Introduction</Badge>
              <CopyButton text={result.introduction} />
            </div>
            <p className="text-gray-300 leading-relaxed">{result.introduction}</p>
          </GlassCard>

          {/* Main Content */}
          {result.mainContent?.map((sec, i) => (
            <GlassCard key={i} className="p-6">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-6 h-6 rounded-full bg-red-500/20 text-red-400 flex items-center justify-center text-xs font-bold">{i + 1}</div>
                  <span className="text-white font-semibold">{sec.section}</span>
                  {sec.duration && <span className="text-gray-500 text-xs">{sec.duration}</span>}
                </div>
                <CopyButton text={sec.content} />
              </div>
              <p className="text-gray-300 leading-relaxed whitespace-pre-line">{sec.content}</p>
            </GlassCard>
          ))}

          {/* Conclusion + CTA */}
          <GlassCard className="p-6">
            <Badge color="emerald" className="mb-3">🎬 Conclusion</Badge>
            <p className="text-gray-300 leading-relaxed mb-4">{result.conclusion}</p>
            <div className="border-t border-white/10 pt-4">
              <div className="flex items-center gap-2 mb-2">
                <Badge color="amber">📣 CTA</Badge>
              </div>
              <p className="text-amber-300 font-medium">{result.cta}</p>
            </div>
          </GlassCard>

          {/* Full Script + TTS */}
          <GlassCard className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-white font-semibold">Full Script Export</h3>
              <div className="flex gap-3">
                <CopyButton text={fullScript} />
                <Button variant="ghost" icon="volume"
                  onClick={() => {
                    const utt = new SpeechSynthesisUtterance(fullScript.slice(0, 1000));
                    utt.rate = 0.9;
                    window.speechSynthesis.speak(utt);
                  }}>
                  Preview Voice
                </Button>
              </div>
            </div>
            <textarea readOnly value={fullScript}
              className="w-full h-40 bg-black/20 border border-white/5 rounded-xl p-4 text-gray-400 text-sm resize-none focus:outline-none" />
          </GlassCard>
        </div>
      )}
    </div>
  );
}

// Hook Generator Page
function HookGenerator() {
  const [topic, setTopic] = useState('');
  const [tone, setTone] = useState('Engaging');
  const [loading, setLoading] = useState(false);
  const [hooks, setHooks] = useState(null);
  const [error, setError] = useState('');

  const generate = async () => {
    if (!topic) return setError('Please enter a topic');
    setLoading(true); setError(''); setHooks(null);
    try {
      const prompt = `Generate 5 viral YouTube hooks for: "${topic}". Tone: ${tone}.
Each must use a different psychological trigger: curiosity gap, shocking stat, bold claim, pain point, transformation promise.

Return ONLY valid JSON:
{
  "hooks": [
    {"type": "Curiosity Gap", "hook": "Complete hook script", "psychTrigger": "Why this works psychologically", "strength": 92},
    {"type": "Shocking Stat", "hook": "Complete hook script", "psychTrigger": "Why this works", "strength": 88},
    {"type": "Bold Claim", "hook": "Complete hook script", "psychTrigger": "Why this works", "strength": 85},
    {"type": "Pain Point", "hook": "Complete hook script", "psychTrigger": "Why this works", "strength": 90},
    {"type": "Transformation", "hook": "Complete hook script", "psychTrigger": "Why this works", "strength": 87}
  ]
}`;
      const raw = await callClaude(prompt);
      setHooks(JSON.parse(raw));
    } catch (e) { setError('Generation failed. Try again.'); }
    finally { setLoading(false); }
  };

  const hookColors = ['red', 'amber', 'blue', 'purple', 'emerald'];
  const hookEmojis = ['🎯', '⚡', '🔥', '💡', '🚀'];

  return (
    <div className="space-y-6 animate-fadeIn">
      <div>
        <h1 className="text-2xl font-bold text-white">Viral Hook Generator</h1>
        <p className="text-gray-400 text-sm mt-1">5 psychologically optimized hooks for maximum CTR</p>
      </div>

      <GlassCard className="p-6">
        <div className="flex flex-col md:flex-row gap-4">
          <Input label="Video Topic" placeholder="e.g. Passive income strategies" value={topic} onChange={setTopic} className="flex-1" />
          <Select label="Tone" value={tone} onChange={setTone} options={['Engaging', 'Shocking', 'Funny', 'Inspiring', 'Controversial'].map(x => ({ value: x, label: x }))} />
        </div>
        {error && <p className="mt-3 text-red-400 text-sm">{error}</p>}
        <div className="mt-4">
          <Button onClick={generate} disabled={loading} icon={loading ? 'loader' : 'zap'}>
            {loading ? 'Generating Hooks...' : 'Generate 5 Viral Hooks'}
          </Button>
        </div>
      </GlassCard>

      {loading && <Loader />}

      {hooks?.hooks && (
        <div className="grid gap-4">
          {hooks.hooks.map((h, i) => (
            <GlassCard key={i} className="p-6 hover:border-white/20 transition-all">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-3">
                    <span className="text-lg">{hookEmojis[i]}</span>
                    <Badge color={hookColors[i]}>{h.type}</Badge>
                    <div className="flex items-center gap-1 text-xs text-gray-400">
                      <Icon name="star" size={12} />
                      <span>{h.strength}/100</span>
                    </div>
                  </div>
                  <p className="text-white font-medium text-lg leading-snug mb-3">{h.hook}</p>
                  <div className="flex items-start gap-2 text-sm text-gray-400">
                    <Icon name="key" size={14} />
                    <span className="italic">{h.psychTrigger}</span>
                  </div>
                </div>
                <CopyButton text={h.hook} />
              </div>
              {/* Strength bar */}
              <div className="mt-4 h-1.5 bg-white/5 rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-red-600 to-red-400 rounded-full transition-all"
                  style={{ width: `${h.strength || 85}%` }} />
              </div>
            </GlassCard>
          ))}
        </div>
      )}
    </div>
  );
}

// SEO Tools Page
function SEOTools() {
  const [form, setForm] = useState({ topic: '', niche: 'Technology', script: '' });
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [selectedTitle, setSelectedTitle] = useState(0);

  const generate = async () => {
    if (!form.topic) return setError('Please enter a topic');
    setLoading(true); setError(''); setResult(null);
    try {
      const prompt = `Perform full YouTube SEO optimization for topic: "${form.topic}" in the ${form.niche} niche.
${form.script ? `Script excerpt: "${form.script.slice(0, 200)}"` : ''}

Return ONLY valid JSON:
{
  "titles": [
    {"title": "YouTube title option 1", "score": 94, "reason": "Why this works for SEO + clicks"},
    {"title": "YouTube title option 2", "score": 89, "reason": "Why this works"},
    {"title": "YouTube title option 3", "score": 86, "reason": "Why this works"}
  ],
  "description": "Full 250-word YouTube description with timestamps placeholder, keyword integration, and CTA. Include natural mentions of the main topic.",
  "tags": ["tag1", "tag2", "tag3", "tag4", "tag5", "tag6", "tag7", "tag8", "tag9", "tag10", "tag11", "tag12", "tag13", "tag14", "tag15"],
  "keywords": [
    {"keyword": "primary keyword", "volume": "High", "competition": "Medium", "priority": "Must use"},
    {"keyword": "secondary keyword", "volume": "Medium", "competition": "Low", "priority": "Recommended"},
    {"keyword": "long-tail keyword", "volume": "Low", "competition": "Very Low", "priority": "Optional"},
    {"keyword": "trending keyword", "volume": "High", "competition": "High", "priority": "Bonus"}
  ],
  "thumbnailTips": ["Tip 1 for thumbnail design", "Tip 2", "Tip 3"],
  "bestUploadTime": "Thursday 2-4 PM (your audience's timezone)"
}`;
      const raw = await callClaude(prompt, 'You are a YouTube SEO expert. Provide specific, actionable data. Return only valid JSON.');
      setResult(JSON.parse(raw));
    } catch (e) { setError('Generation failed. Try again.'); }
    finally { setLoading(false); }
  };

  const volColor = { High: 'emerald', Medium: 'amber', Low: 'blue', 'Very Low': 'purple' };

  return (
    <div className="space-y-6 animate-fadeIn">
      <div>
        <h1 className="text-2xl font-bold text-white">SEO Optimizer</h1>
        <p className="text-gray-400 text-sm mt-1">Titles, descriptions, tags, and keyword analysis</p>
      </div>

      <GlassCard className="p-6">
        <div className="grid md:grid-cols-2 gap-4">
          <Input label="Video Topic" placeholder="e.g. Best budgeting apps 2025" value={form.topic} onChange={v => setForm(p => ({ ...p, topic: v }))} className="md:col-span-2" />
          <Select label="Niche" value={form.niche} onChange={v => setForm(p => ({ ...p, niche: v }))} options={['Technology', 'Finance', 'Health', 'Gaming', 'Education', 'Lifestyle', 'Business'].map(x => ({ value: x, label: x }))} />
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-gray-400 uppercase tracking-wider">Script (Optional)</label>
            <textarea value={form.script} onChange={e => setForm(p => ({ ...p, script: e.target.value }))}
              placeholder="Paste your script for better keyword extraction..."
              className="bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-red-500/50 transition-all text-sm resize-none h-20" />
          </div>
        </div>
        {error && <p className="mt-3 text-red-400 text-sm">{error}</p>}
        <div className="mt-4">
          <Button onClick={generate} disabled={loading} icon={loading ? 'loader' : 'trending'}>
            {loading ? 'Analyzing...' : 'Optimize for SEO'}
          </Button>
        </div>
      </GlassCard>

      {loading && <Loader />}

      {result && (
        <div className="grid lg:grid-cols-2 gap-6">
          {/* Titles */}
          <GlassCard className="p-6 lg:col-span-2">
            <h3 className="text-white font-semibold mb-4 flex items-center gap-2"><Icon name="youtube" size={16} /> Title Recommendations</h3>
            <div className="space-y-3">
              {result.titles?.map((t, i) => (
                <div key={i} onClick={() => setSelectedTitle(i)}
                  className={`p-4 rounded-xl border cursor-pointer transition-all ${selectedTitle === i ? 'border-red-500/50 bg-red-500/5' : 'border-white/5 hover:border-white/15'}`}>
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <p className="text-white font-medium">{t.title}</p>
                      <p className="text-gray-400 text-xs mt-1">{t.reason}</p>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <div className="text-sm font-bold text-emerald-400">{t.score}</div>
                      <CopyButton text={t.title} />
                    </div>
                  </div>
                  <div className="mt-3 h-1 bg-white/5 rounded-full overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-emerald-600 to-emerald-400 rounded-full" style={{ width: `${t.score}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </GlassCard>

          {/* Description */}
          <GlassCard className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-white font-semibold">Video Description</h3>
              <CopyButton text={result.description} />
            </div>
            <textarea readOnly value={result.description}
              className="w-full h-48 bg-black/20 border border-white/5 rounded-xl p-3 text-gray-300 text-sm resize-none focus:outline-none leading-relaxed" />
            {result.bestUploadTime && (
              <div className="mt-3 flex items-center gap-2 text-amber-400 text-sm">
                <Icon name="clock" size={14} />
                <span>Best upload: {result.bestUploadTime}</span>
              </div>
            )}
          </GlassCard>

          {/* Tags */}
          <GlassCard className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-white font-semibold">Tags ({result.tags?.length || 0})</h3>
              <CopyButton text={result.tags?.join(', ')} />
            </div>
            <div className="flex flex-wrap gap-2">
              {result.tags?.map((tag, i) => (
                <span key={i} className="px-3 py-1.5 bg-white/5 border border-white/10 rounded-lg text-sm text-gray-300 hover:border-red-500/30 hover:text-white transition-all cursor-default">
                  #{tag}
                </span>
              ))}
            </div>
          </GlassCard>

          {/* Keywords */}
          <GlassCard className="p-6 lg:col-span-2">
            <h3 className="text-white font-semibold mb-4 flex items-center gap-2"><Icon name="key" size={16} /> Keyword Analysis</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-gray-400 text-xs uppercase tracking-wider border-b border-white/5">
                    <th className="text-left pb-3">Keyword</th>
                    <th className="text-left pb-3">Search Volume</th>
                    <th className="text-left pb-3">Competition</th>
                    <th className="text-left pb-3">Priority</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {result.keywords?.map((kw, i) => (
                    <tr key={i} className="hover:bg-white/2 transition-colors">
                      <td className="py-3 text-white font-medium">{kw.keyword}</td>
                      <td className="py-3"><Badge color={volColor[kw.volume] || 'blue'}>{kw.volume}</Badge></td>
                      <td className="py-3 text-gray-400">{kw.competition}</td>
                      <td className="py-3 text-gray-400">{kw.priority}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </GlassCard>

          {/* Thumbnail Tips */}
          {result.thumbnailTips && (
            <GlassCard className="p-6 lg:col-span-2">
              <h3 className="text-white font-semibold mb-4">🖼 Thumbnail Ideas</h3>
              <div className="grid md:grid-cols-3 gap-3">
                {result.thumbnailTips.map((tip, i) => (
                  <div key={i} className="p-4 bg-white/5 rounded-xl text-gray-300 text-sm leading-relaxed">
                    <div className="text-amber-400 font-bold text-xs mb-2">Concept {i + 1}</div>
                    {tip}
                  </div>
                ))}
              </div>
            </GlassCard>
          )}
        </div>
      )}
    </div>
  );
}

// Script Scorer Page
function ScriptScorer() {
  const [script, setScript] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const analyze = async () => {
    if (script.length < 100) return setError('Please enter at least 100 characters of script');
    setLoading(true); setError(''); setResult(null);
    const duration = estimateDuration(script);
    try {
      const prompt = `Analyze this YouTube script and score it on multiple dimensions:

"${script.slice(0, 2000)}"

Return ONLY valid JSON:
{
  "overallScore": 78,
  "grade": "B+",
  "breakdown": {
    "engagement": {"score": 82, "feedback": "Specific actionable feedback (1-2 sentences)"},
    "clarity": {"score": 75, "feedback": "Specific actionable feedback"},
    "seoFriendly": {"score": 70, "feedback": "Specific actionable feedback"},
    "structure": {"score": 85, "feedback": "Specific actionable feedback"},
    "hook": {"score": 90, "feedback": "Specific actionable feedback"},
    "retention": {"score": 72, "feedback": "Specific actionable feedback"}
  },
  "strengths": ["Specific strength 1", "Specific strength 2", "Specific strength 3"],
  "improvements": ["Specific improvement 1", "Specific improvement 2", "Specific improvement 3"],
  "estimatedRetention": "68%",
  "viralPotential": "Medium-High"
}`;
      const raw = await callClaude(prompt, 'You are a YouTube content quality analyst. Be specific and constructive. Return only valid JSON.');
      const data = JSON.parse(raw);
      setResult({ ...data, duration });
    } catch (e) { setError('Analysis failed. Try again.'); }
    finally { setLoading(false); }
  };

  const gradeColor = { 'A+': 'emerald', A: 'emerald', 'B+': 'blue', B: 'blue', 'C+': 'amber', C: 'amber', D: 'red', F: 'red' };
  const breakdown = result?.breakdown ? Object.entries(result.breakdown) : [];

  return (
    <div className="space-y-6 animate-fadeIn">
      <div>
        <h1 className="text-2xl font-bold text-white">Script Quality Scorer</h1>
        <p className="text-gray-400 text-sm mt-1">AI-powered analysis across engagement, clarity, SEO, and structure</p>
      </div>

      <GlassCard className="p-6">
        <label className="text-xs font-medium text-gray-400 uppercase tracking-wider block mb-2">Paste Your Script</label>
        <textarea value={script} onChange={e => setScript(e.target.value)}
          placeholder="Paste your YouTube script here to get a detailed quality analysis..."
          className="w-full h-48 bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-red-500/50 transition-all text-sm resize-none leading-relaxed" />
        <div className="flex items-center justify-between mt-3">
          <span className="text-xs text-gray-500">{script.length} characters · ~{Math.round(script.split(' ').length / 150)} min read</span>
          {error && <span className="text-red-400 text-sm">{error}</span>}
          <Button onClick={analyze} disabled={loading} icon={loading ? 'loader' : 'award'}>
            {loading ? 'Analyzing...' : 'Analyze Script'}
          </Button>
        </div>
      </GlassCard>

      {loading && <Loader />}

      {result && (
        <div className="space-y-6">
          {/* Overall Score */}
          <GlassCard className="p-6">
            <div className="flex flex-col md:flex-row items-center gap-8">
              <ScoreRing score={result.overallScore} label="Overall Score" />
              <div className="flex-1 text-center md:text-left">
                <div className="flex items-center gap-3 justify-center md:justify-start mb-2">
                  <span className="text-4xl font-black text-white">{result.overallScore}</span>
                  <Badge color={gradeColor[result.grade] || 'blue'} className="text-lg px-4 py-2">{result.grade}</Badge>
                </div>
                <div className="flex flex-wrap gap-4 text-sm justify-center md:justify-start">
                  <div className="text-gray-400">Estimated Retention: <span className="text-emerald-400 font-medium">{result.estimatedRetention}</span></div>
                  <div className="text-gray-400">Viral Potential: <span className="text-amber-400 font-medium">{result.viralPotential}</span></div>
                  {result.duration && <div className="text-gray-400">Duration: <span className="text-blue-400 font-medium">{result.duration.display}</span></div>}
                </div>
              </div>
              {/* Score rings for breakdown */}
              <div className="flex flex-wrap gap-3 justify-center">
                {breakdown.slice(0, 3).map(([key, val]) => (
                  <ScoreRing key={key} score={val.score} label={key.charAt(0).toUpperCase() + key.slice(1)} />
                ))}
              </div>
            </div>
          </GlassCard>

          {/* Breakdown */}
          <div className="grid md:grid-cols-2 gap-4">
            {breakdown.map(([key, val]) => (
              <GlassCard key={key} className="p-5">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-white font-medium capitalize">{key.replace(/([A-Z])/g, ' $1')}</span>
                  <span className="text-white font-bold">{val.score}/100</span>
                </div>
                <div className="h-2 bg-white/5 rounded-full overflow-hidden mb-3">
                  <div className="h-full rounded-full bg-gradient-to-r from-red-500 to-amber-400 transition-all"
                    style={{ width: `${val.score}%`, background: val.score >= 80 ? 'linear-gradient(to right, #10b981, #34d399)' : val.score >= 60 ? 'linear-gradient(to right, #f59e0b, #fbbf24)' : 'linear-gradient(to right, #ef4444, #f87171)' }} />
                </div>
                <p className="text-gray-400 text-sm">{val.feedback}</p>
              </GlassCard>
            ))}
          </div>

          {/* Strengths & Improvements */}
          <div className="grid md:grid-cols-2 gap-6">
            <GlassCard className="p-6">
              <h3 className="text-emerald-400 font-semibold mb-4 flex items-center gap-2"><Icon name="check" size={16} /> Strengths</h3>
              <ul className="space-y-2">
                {result.strengths?.map((s, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-gray-300">
                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 mt-2 flex-shrink-0" />{s}
                  </li>
                ))}
              </ul>
            </GlassCard>
            <GlassCard className="p-6">
              <h3 className="text-amber-400 font-semibold mb-4 flex items-center gap-2"><Icon name="refresh" size={16} /> Areas to Improve</h3>
              <ul className="space-y-2">
                {result.improvements?.map((s, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-gray-300">
                    <div className="w-1.5 h-1.5 rounded-full bg-amber-400 mt-2 flex-shrink-0" />{s}
                  </li>
                ))}
              </ul>
            </GlassCard>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Main App ─────────────────────────────────────────────────────────────────
export default function App() {
  const [page, setPage] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: 'home' },
    { id: 'script', label: 'Script Generator', icon: 'script' },
    { id: 'hooks', label: 'Hook Generator', icon: 'zap' },
    { id: 'seo', label: 'SEO Tools', icon: 'trending' },
    { id: 'score', label: 'Quality Scorer', icon: 'award' },
  ];

  const pages = { dashboard: Dashboard, script: ScriptGenerator, hooks: HookGenerator, seo: SEOTools, score: ScriptScorer };
  const PageComponent = pages[page] || Dashboard;

  return (
    <div className="min-h-screen bg-[#0a0a0b] text-white flex" style={{ fontFamily: "'DM Sans', system-ui, sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;900&display=swap');
        * { box-sizing: border-box; margin: 0; }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.1); border-radius: 2px; }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }
        .animate-fadeIn { animation: fadeIn 0.35s ease-out; }
        @keyframes spin { to { transform: rotate(360deg); } }
        .animate-spin { animation: spin 1s linear infinite; }
        select option { background: #1a1a1b; }
      `}</style>

      {/* Sidebar */}
      <aside className={`
        fixed inset-y-0 left-0 z-50 w-64 flex-shrink-0
        bg-[#111113] border-r border-white/5
        flex flex-col transition-transform duration-300
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
        lg:translate-x-0 lg:static lg:z-auto
      `}>
        {/* Logo */}
        <div className="p-6 border-b border-white/5">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-red-600 to-rose-500 flex items-center justify-center">
              <Icon name="youtube" size={18} />
            </div>
            <div>
              <div className="text-white font-bold text-sm leading-tight">Creator Studio</div>
              <div className="text-gray-500 text-xs">Script Generator Pro</div>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {navItems.map(item => (
            <button key={item.id} onClick={() => { setPage(item.id); setSidebarOpen(false); }}
              className={`
                w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-all
                ${page === item.id
                  ? 'bg-red-600/20 text-red-400 border border-red-500/20'
                  : 'text-gray-400 hover:text-white hover:bg-white/5'}
              `}>
              <Icon name={item.icon} size={16} />
              {item.label}
            </button>
          ))}
        </nav>

        {/* Footer */}
        <div className="p-4 border-t border-white/5">
          <div className="p-3 rounded-xl bg-gradient-to-r from-red-900/30 to-rose-900/20 border border-red-500/10">
            <div className="text-xs font-semibold text-red-400 mb-1">✨ AI-Powered</div>
            <div className="text-xs text-gray-500">Powered by Claude AI for professional content generation</div>
          </div>
        </div>
      </aside>

      {/* Sidebar overlay (mobile) */}
      {sidebarOpen && (
        <div className="fixed inset-0 bg-black/60 z-40 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 lg:ml-0">
        {/* Top bar */}
        <header className="sticky top-0 z-30 bg-[#0a0a0b]/80 backdrop-blur-xl border-b border-white/5 px-6 py-4 flex items-center gap-4">
          <button onClick={() => setSidebarOpen(true)} className="lg:hidden text-gray-400 hover:text-white">
            <Icon name="menu" size={20} />
          </button>
          <div className="flex-1">
            <h2 className="text-white font-semibold text-sm capitalize">
              {navItems.find(n => n.id === page)?.label || 'Dashboard'}
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-xs text-gray-400">AI Ready</span>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto">
          <div className="max-w-5xl mx-auto p-6">
            <PageComponent setPage={setPage} />
          </div>
        </main>
      </div>
    </div>
  );
}
