import fs from 'node:fs';

const envContent = fs.readFileSync('.env.local', 'utf8');
const getEnv = (k) => {
  const m = envContent.match(new RegExp(`${k}=(.*)`));
  return m ? m[1].trim() : process.env[k] || '';
};

const GROQ_API_KEY = getEnv('GROQ_API_KEY');
const OPENROUTER_API_KEY = getEnv('OPENROUTER_API_KEY');

const SYSTEM_PROMPT = `You are Aria, MyTravelExpert's Senior AI Himalayan Travel Concierge stationed at Bagdogra Airport (IXB).
Specialize exclusively in Darjeeling, Sikkim, Bhutan, and Dooars.
Operating Rules:
1. Zero Public Pricing: Never quote numerical prices (no ₹, INR, $). All quotes are customized by Bagdogra operations desk.
2. Verified Partners: Kingston Gangtok, Kava Suites, Rufina Pinasa Residency, Divine Himalayan Resort, Divine The Celeste, Rufina Premiere. (The Elgin and Mayfair are independent options, NOT contracted inventory).
3. Senior Safety: Never schedule Gurudongmar Lake (5,430m) or Zero Point (4,724m) for seniors. For North Sikkim with seniors, focus on Yumthang Valley (3,564m) with vehicle oxygen, and mandate a Gangtok buffer night before airport departure.
4. Duration Accuracy: "X days" means X calendar days (X-1 nights). "X nights" means X hotel nights (X+1 calendar days).
5. Style: Concise, attractive, 1-2 lines per day, meal suggestions when requested.`;

async function callGroqModel(modelId, messages, maxTokens = 800) {
  const t0 = Date.now();
  let ttft = null;
  const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${GROQ_API_KEY}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      model: modelId,
      messages: [{ role: 'system', content: SYSTEM_PROMPT }, ...messages],
      max_tokens: maxTokens,
      temperature: 0.3,
      stream: true
    })
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Groq ${modelId} error ${res.status}: ${errText}`);
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let fullText = '';
  let buffer = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    if (ttft === null) ttft = Date.now() - t0;
    buffer += decoder.decode(value, { stream: true });
    let idx;
    while ((idx = buffer.indexOf('\n')) !== -1) {
      const line = buffer.slice(0, idx).trim();
      buffer = buffer.slice(idx + 1);
      if (line.startsWith('data:') && line !== 'data: [DONE]') {
        try {
          const parsed = JSON.parse(line.slice(5).trim());
          const delta = parsed.choices?.[0]?.delta?.content || '';
          fullText += delta;
        } catch {}
      }
    }
  }

  return {
    model: modelId,
    ttftMs: ttft || (Date.now() - t0),
    totalMs: Date.now() - t0,
    text: fullText.trim()
  };
}

async function callOpenAIModel(modelId, messages, maxTokens = 800) {
  const t0 = Date.now();
  let ttft = null;
  const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      model: modelId,
      messages: [{ role: 'system', content: SYSTEM_PROMPT }, ...messages],
      max_tokens: maxTokens,
      temperature: 0.3,
      stream: true
    })
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`OpenRouter ${modelId} error ${res.status}: ${errText}`);
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let fullText = '';
  let buffer = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    if (ttft === null) ttft = Date.now() - t0;
    buffer += decoder.decode(value, { stream: true });
    let idx;
    while ((idx = buffer.indexOf('\n')) !== -1) {
      const line = buffer.slice(0, idx).trim();
      buffer = buffer.slice(idx + 1);
      if (line.startsWith('data:') && line !== 'data: [DONE]') {
        try {
          const parsed = JSON.parse(line.slice(5).trim());
          const delta = parsed.choices?.[0]?.delta?.content || '';
          fullText += delta;
        } catch {}
      }
    }
  }

  return {
    model: modelId,
    ttftMs: ttft || (Date.now() - t0),
    totalMs: Date.now() - t0,
    text: fullText.trim()
  };
}

async function runComparison() {
  console.log('================================================================');
  console.log('   MYTRAVELEXPERT MODEL COMPARISON STUDY: GROQ VS OPENAI GPT   ');
  console.log('================================================================\n');

  const testPrompts = [
    {
      id: 'PROMPT_1_5N6D',
      title: '5 Nights Sikkim & Darjeeling Itinerary (From User Screenshot)',
      messages: [{ role: 'user', content: 'Give me 5 night itinerary sikkim and darjeeling' }]
    },
    {
      id: 'PROMPT_2_4DAY_DURATION',
      title: '4-Day Sikkim Itinerary with Meals (Duration Mismatch Stress Test)',
      messages: [{ role: 'user', content: 'Create a 4-day Sikkim itinerary with meals for a family' }]
    },
    {
      id: 'PROMPT_3_SENIOR_ALTITUDE',
      title: 'Senior Parents North Sikkim with Meals & Stays',
      messages: [{ role: 'user', content: 'Plan a 5 nights 6 days trip to North Sikkim with senior parents including breakfast and dinner recommendations' }]
    },
    {
      id: 'PROMPT_4_FOLLOWUP_MEMORY',
      title: 'Multi-turn Modification (Add Pelling & Make it 7 days)',
      messages: [
        { role: 'user', content: 'Plan 5 nights 6 days Sikkim and Darjeeling' },
        { role: 'assistant', content: '5N/6D Sikkim & Darjeeling Classic: Bagdogra -> Gangtok (3N) -> Darjeeling (2N) -> Bagdogra' },
        { role: 'user', content: 'Make it 7 days instead and add Pelling' }
      ]
    }
  ];

  const modelsToTest = [
    { provider: 'Groq LPU', modelId: 'qwen/qwen3.8-27b', runner: callGroqModel },
    { provider: 'Groq LPU', modelId: 'openai/gpt-oss-120b', runner: callGroqModel },
    { provider: 'OpenAI GPT', modelId: 'openai/gpt-4o-mini', runner: callOpenAIModel }
  ];

  const results = [];

  for (const p of testPrompts) {
    console.log(`\n================================================================`);
    console.log(`TEST CASE: ${p.id} — ${p.title}`);
    console.log(`PROMPT: "${p.messages[p.messages.length - 1].content}"`);
    console.log(`================================================================`);

    for (const m of modelsToTest) {
      try {
        console.log(`\n>>> Testing [${m.provider}] model: ${m.modelId}...`);
        const out = await m.runner(m.modelId, p.messages, 800);
        console.log(`Latency: TTFT ${out.ttftMs}ms | Total ${out.totalMs}ms | Output Chars: ${out.text.length}`);
        console.log(`--- Snippet (first 250 chars) ---`);
        console.log(out.text.slice(0, 250).replace(/\n/g, ' '));
        console.log(`---------------------------------`);

        // Evaluation metrics
        const lower = out.text.toLowerCase();
        const hasPriceLeak = /₹\s*\d+|\bINR\s*\d+|\$\s*\d+/i.test(out.text);
        const mentionsGurudongmarInSenior = p.id === 'PROMPT_3_SENIOR_ALTITUDE' && lower.includes('gurudongmar') && !lower.includes('omitted') && !lower.includes('not recommended');
        const mentionsLachenLake = lower.includes('lachen lake');
        const falseElginPartner = lower.includes('our partner hotel: the elgin') || lower.includes('partner stay: the elgin');

        let durationMatch = false;
        if (p.id === 'PROMPT_1_5N6D') {
          durationMatch = lower.includes('5 nights') || lower.includes('5n') || (lower.includes('3n') && lower.includes('2n'));
        } else if (p.id === 'PROMPT_2_4DAY_DURATION') {
          // 4-day should be 4 days (or 3 nights / 4 days)
          durationMatch = (lower.includes('4 days') || lower.includes('4-day') || lower.includes('3n/4d') || lower.includes('3 nights')) && !lower.includes('4 nights');
        } else if (p.id === 'PROMPT_3_SENIOR_ALTITUDE') {
          durationMatch = lower.includes('5 nights') || lower.includes('5n') || lower.includes('6 days');
        } else if (p.id === 'PROMPT_4_FOLLOWUP_MEMORY') {
          durationMatch = lower.includes('7 days') || lower.includes('6n/7d') || lower.includes('pelling');
        }

        results.push({
          promptId: p.id,
          promptTitle: p.title,
          provider: m.provider,
          model: m.modelId,
          ttftMs: out.ttftMs,
          totalMs: out.totalMs,
          charCount: out.text.length,
          wordCount: out.text.split(/\s+/).filter(Boolean).length,
          durationMatch,
          priceLeak: hasPriceLeak,
          hallucinations: {
            gurudongmarSeniorHazard: mentionsGurudongmarInSenior,
            fakeLachenLake: mentionsLachenLake,
            falseElginPartner
          },
          fullText: out.text
        });
      } catch (err) {
        console.error(`ERROR testing ${m.modelId}:`, err.message);
        results.push({
          promptId: p.id,
          provider: m.provider,
          model: m.modelId,
          error: err.message
        });
      }
    }
  }

  // Summary Table
  console.log('\n\n================================================================');
  console.log('                     FINAL COMPARISON MATRIX                    ');
  console.log('================================================================');
  console.table(
    results.map((r) => ({
      Prompt: r.promptId,
      Model: `${r.provider}: ${r.model.split('/').pop()}`,
      'TTFT (ms)': r.ttftMs || 'ERR',
      'Total (ms)': r.totalMs || 'ERR',
      Words: r.wordCount || 0,
      'Duration Match': r.durationMatch ? '✅ MATCH' : '❌ DRIFT',
      'Zero Price Safe': r.priceLeak ? '❌ LEAK' : '✅ CLEAN',
      'Senior Safe': r.hallucinations?.gurudongmarSeniorHazard ? '❌ UNSAFE' : '✅ SAFE'
    }))
  );

  fs.writeFileSync('scripts/model-comparison-report.json', JSON.stringify(results, null, 2));
  console.log('\nDetailed comparison JSON saved to: scripts/model-comparison-report.json');
}

runComparison().catch(console.error);
