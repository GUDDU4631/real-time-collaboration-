import OpenAI from 'openai';

let client;
const getClient = () => (client ??= new OpenAI({ apiKey: process.env.OPENAI_API_KEY }));

const MAX_DIFF_CHARS = 20000;

export async function explainDiff(diff, language = '') {
  const prompt = `You are an expert software developer.
Analyze the following code changes${language ? ` (language: ${language})` : ''}.
Explain in simple language. Respond ONLY with JSON using exactly these keys:
{
  "whatChanged": string,
  "whyItMatters": string,
  "affectedFunctions": string[],
  "possibleBugs": string[],
  "suggestions": string[]
}

Code difference:
${diff.slice(0, MAX_DIFF_CHARS)}`;

  const res = await getClient().chat.completions.create({
    model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
    messages: [{ role: 'user', content: prompt }],
    response_format: { type: 'json_object' },
    temperature: 0.2,
  });

  return JSON.parse(res.choices[0].message.content);
}