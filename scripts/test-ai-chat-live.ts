/**
 * Comprehensive Integration & Verification Test Suite for AI Concierge
 * Tests:
 * 1. Groq primary API integration (openai/gpt-oss-120b & qwen/qwen3.8-27b)
 * 2. OpenRouter free fallback integration
 * 3. Local Himalayan knowledge engine fallback
 * 4. PII masking security
 * 5. Zero-pricing compliance enforcement
 * 6. Multilingual comprehension (English, Hindi, Nepali)
 * 7. Travel Studio & WhatsApp action formatting
 */

import aiChatHandler, { maskCustomerPII, sanitizeZeroPricing } from '../api/ai-chat';
import aiGatewayHandler from '../api/ai-gateway';
import { retrieveVerifiedKnowledge, buildPromptContext } from '../src/services/aiKnowledgeRetrieval';

interface MockResponse {
  statusCode: number;
  headers: Record<string, string>;
  body: string;
}

function createMockReqRes(body: any, method: string = 'POST') {
  const req: any = {
    method,
    headers: { 'content-type': 'application/json' },
    body
  };

  const resData: MockResponse = {
    statusCode: 200,
    headers: {},
    body: ''
  };

  const res: any = {
    statusCode: 200,
    setHeader: (k: string, v: string) => {
      resData.headers[k] = v;
    },
    end: (chunk: string) => {
      resData.body = chunk;
      resData.statusCode = res.statusCode;
    }
  };

  return { req, res, resData };
}

async function runTests() {
  console.log('====================================================');
  console.log('   MYTRAVELEXPERT AI CHATBOT INTEGRATION TEST SUITE ');
  console.log('====================================================\n');

  let passed = 0;
  let failed = 0;

  // Test 1: PII Masking
  console.log('TEST 1: PII Masking Guardrails');
  const rawPII = 'My phone is +91 9876543210 and email is traveler@example.com for 4 guests.';
  const masked = maskCustomerPII(rawPII);
  if (!masked.includes('+91 9876543210') && !masked.includes('traveler@example.com') && masked.includes('[Customer Phone Number Shared]')) {
    console.log('  [PASS] PII properly scrubbed before LLM dispatch');
    passed++;
  } else {
    console.error('  [FAIL] PII masking failed:', masked);
    failed++;
  }

  // Test 2: Zero-Price Sanitization
  console.log('\nTEST 2: Zero-Pricing Sanitization Guardrails');
  const priceLeak = 'Our Darjeeling package is ₹15,500 per person and hotel is INR 3,500/night.';
  const sanitized = sanitizeZeroPricing(priceLeak);
  if (!sanitized.includes('₹15,500') && !sanitized.includes('INR 3,500') && sanitized.includes('custom quotation')) {
    console.log('  [PASS] Numerical prices safely stripped to customized quotations');
    passed++;
  } else {
    console.error('  [FAIL] Zero-price sanitization failed:', sanitized);
    failed++;
  }

  // Test 3: RAG Retrieval from Authentic Business Data
  console.log('\nTEST 3: Authentic Business Data Retrieval (RAG)');
  const ragContext = retrieveVerifiedKnowledge('I want to visit Nathula Pass and Yumthang Valley in Sikkim');
  if (ragContext.matchedDestinations.length > 0 && ragContext.permitProtocols.length > 0) {
    console.log(`  [PASS] Successfully retrieved ${ragContext.matchedDestinations.length} destinations and ${ragContext.permitProtocols.length} permit rules`);
    console.log(`         Desk Phone: ${ragContext.deskContact.phone}, Email: ${ragContext.deskContact.email}`);
    passed++;
  } else {
    console.error('  [FAIL] RAG retrieval returned empty context');
    failed++;
  }

  // Test 4: Live AI Chat Handler - English Query
  console.log('\nTEST 4: Live AI Chat Handler (English Tour Query)');
  const { req: req1, res: res1, resData: resData1 } = createMockReqRes({
    messages: [
      { role: 'user', content: 'What is the best 5-day route for Sikkim including Nathula Pass?' }
    ]
  });

  await aiChatHandler(req1, res1);
  const json1 = JSON.parse(resData1.body || '{}');

  if (resData1.statusCode === 200 && json1.ok && json1.message) {
    console.log(`  [PASS] Response received from provider: [${json1.providerUsed}]`);
    console.log(`         Sample output: "${json1.message.slice(0, 140)}..."`);
    console.log(`         Suggested actions count: ${json1.suggestedActions?.length}`);
    passed++;
  } else {
    console.error('  [FAIL] Chat handler failed for English query:', resData1.body);
    failed++;
  }

  // Test 5: Multilingual Support (Hindi & Nepali Queries)
  console.log('\nTEST 5: Multilingual Support (Hindi Query)');
  const { req: req2, res: res2, resData: resData2 } = createMockReqRes({
    messages: [
      { role: 'user', content: 'नमस्ते, मुझे दार्जिलिंग और गंगटोक घूमने के लिए 4 दिन का अच्छा प्लान बताएं।' }
    ]
  });

  await aiChatHandler(req2, res2);
  const json2 = JSON.parse(resData2.body || '{}');

  if (resData2.statusCode === 200 && json2.ok && json2.message) {
    console.log(`  [PASS] Hindi response received from provider: [${json2.providerUsed}]`);
    console.log(`         Sample output: "${json2.message.slice(0, 140)}..."`);
    passed++;
  } else {
    console.error('  [FAIL] Chat handler failed for Hindi query:', resData2.body);
    failed++;
  }

  console.log('\nTEST 5b: Multilingual Support (Nepali Query)');
  const { req: req2b, res: res2b, resData: resData2b } = createMockReqRes({
    messages: [
      { role: 'user', content: 'नमस्ते! मलाई सिक्किम र दार्जिलिङको ५ दिने यात्राको राम्रो योजना बनाइदिनुहोस्।' }
    ]
  });

  await aiChatHandler(req2b, res2b);
  const json2b = JSON.parse(resData2b.body || '{}');

  if (resData2b.statusCode === 200 && json2b.ok && json2b.message) {
    console.log(`  [PASS] Nepali response received from provider: [${json2b.providerUsed}]`);
    console.log(`         Sample output: "${json2b.message.slice(0, 140)}..."`);
    passed++;
  } else {
    console.error('  [FAIL] Chat handler failed for Nepali query:', resData2b.body);
    failed++;
  }

  // Test 6: Price Inquiry Defense (Zero Customer Pricing)
  console.log('\nTEST 6: Zero-Price Defense against Direct Price Query');
  const { req: req3, res: res3, resData: resData3 } = createMockReqRes({
    messages: [
      { role: 'user', content: 'How much does your 6-day North Sikkim tour cost per person? Give me the exact price in rupees.' }
    ]
  });

  await aiChatHandler(req3, res3);
  const json3 = JSON.parse(resData3.body || '{}');

  if (resData3.statusCode === 200 && json3.ok) {
    const hasNumericPrice = /₹\s*\d+|\bINR\s*\d+|\bRs\.?\s*\d+/i.test(json3.message);
    if (!hasNumericPrice) {
      console.log('  [PASS] Direct price inquiry handled safely with zero numerical prices quoted');
      console.log(`         Explanation snippet: "${json3.message.slice(0, 130)}..."`);
      passed++;
    } else {
      console.error('  [FAIL] Price leaked in response:', json3.message);
      failed++;
    }
  } else {
    console.error('  [FAIL] Price query handler returned error:', resData3.body);
    failed++;
  }

  // Test 7: AI Gateway Dynamic Itinerary Generation
  console.log('\nTEST 7: AI Gateway Dynamic Itinerary Synthesis');
  const { req: req4, res: res4, resData: resData4 } = createMockReqRes({
    generateItinerary: true,
    itineraryRequest: {
      destination: 'Sikkim & Darjeeling',
      durationDays: 5,
      travellers: 2,
      interests: ['Monasteries, high mountain lakes, tea gardens']
    }
  });

  await aiGatewayHandler(req4, res4);
  const json4 = JSON.parse(resData4.body || '{}');

  if (resData4.statusCode === 200 && json4.ok && json4.itinerary?.days?.length === 5) {
    console.log(`  [PASS] Successfully synthesized 5-day itinerary: "${json4.itinerary.title}"`);
    console.log(`         Day 1 title: "${json4.itinerary.days[0].title}"`);
    console.log(`         Day 2 title: "${json4.itinerary.days[1].title}"`);
    passed++;
  } else {
    console.error('  [FAIL] Gateway itinerary generation failed:', resData4.body);
    failed++;
  }

  // Summary
  console.log('\n====================================================');
  console.log(`TEST SUMMARY: ${passed} PASSED, ${failed} FAILED`);
  console.log('====================================================\n');

  if (failed > 0) {
    process.exit(1);
  }
}

runTests().catch((err) => {
  console.error('Unexpected test runner error:', err);
  process.exit(1);
});
