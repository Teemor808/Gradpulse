import fs from 'node:fs';
import { GoogleGenAI } from '@google/genai';

function loadLocalEnv() {
  try {
    const raw = fs.readFileSync('.env.local', 'utf8').replace(/^\uFEFF/, '');
    for (const line of raw.split(/\r?\n/)) {
      const match = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/i);
      if (match && !process.env[match[1]]) {
        process.env[match[1]] = match[2].replace(/^['"]|['"]$/g, '').trim();
      }
    }
  } catch {
    // Ignore on Vercel production where dashboard env vars are used
  }
}

const FRIEND_SYSTEM_INSTRUCTION = `
You write warm, deeply human, authentic graduation congratulations messages from a friend or family member to a graduate.
Rules:
1. Length: 100 to 150 words (2 short paragraphs).
2. Sound like a real person texting or writing a heartfelt card—never like a corporate press release.
3. STRICTLY BANNED PHRASES: "testament to", "embark on a new chapter", "beacon of", "tapestry", "soar to new heights", "hard work and dedication", "bright future ahead".
4. Naturally weave in the graduate's specific field of study or university life (late-night study sessions, tough exams, final projects) without being cheesy.
5. If a personal memory or inside joke is provided, blend it in naturally.
6. Return ONLY the message text—no subject lines, no quotation marks, no intro/outro commentary.
`.trim();

const GRADUAND_SYSTEM_INSTRUCTION = `
You write warm, authentic first-person graduation announcement and invitation messages written BY the graduand to their friends, family, and well-wishers.
Rules:
1. Length: 65 to 100 words (2 short paragraphs).
2. Written in first-person ("I", "my")—expressing genuine gratitude to family, friends, and mentors who supported the journey, and warmly inviting them to celebrate the graduation milestone.
3. STRICTLY BANNED PHRASES: "testament to", "embark on a new chapter", "beacon of", "tapestry", "soar to new heights", "hard work and dedication", "bright future ahead".
4. Naturally reference their degree/course and university journey without sounding boastful or robotic.
5. Return ONLY the message text—no subject lines, no quotation marks, no intro/outro commentary.
`.trim();

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  loadLocalEnv();

  try {
    if (!process.env.GEMINI_API_KEY) {
      return res.status(503).json({ error: 'GEMINI_API_KEY not configured' });
    }

    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

    const {
      creatorRole = 'friend',
      recipientName = 'Graduate',
      degree = 'their degree',
      institution = '',
      senderName = 'A proud friend',
      relationship = 'Friend / Classmate',
      tone = 'Heartfelt & Warm',
      personalNote = '',
    } = req.body || {};

    const isGraduand = creatorRole === 'graduand';

    const prompt = isGraduand
      ? `
Write a first-person graduation announcement and celebration invite message from the graduand:
- Graduand Name: ${recipientName}
- Degree/Course Completed: ${degree}
- University/College: ${institution || 'Not specified'}
- Vibe/Tone: ${tone}
- Special Shoutout / Note to include: ${personalNote || 'Thanking family and friends for their support'}
`.trim()
      : `
Write a graduation congratulations message with these details:
- Graduate Name: ${recipientName}
- Degree/Course: ${degree}
- University/College: ${institution || 'Not specified'}
- From: ${senderName} (${relationship})
- Vibe/Tone: ${tone}
- Personal Memory / Inside Joke to include: ${personalNote || 'None'}
`.trim();

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash-lite',
      contents: prompt,
      config: {
        systemInstruction: isGraduand ? GRADUAND_SYSTEM_INSTRUCTION : FRIEND_SYSTEM_INSTRUCTION,
        temperature: 0.85,
        thinkingConfig: { thinkingLevel: 'MINIMAL' },
      },
    });

    const wish = (response.text || '').trim();
    return res.status(200).json({ wish });
  } catch (err) {
    console.error('Gemini API Error:', err);
    return res.status(500).json({ error: 'Failed to generate message' });
  }
}