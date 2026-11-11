# MyTravelExpert — Communication & Integration API Contract
**Author:** Antigravity (Coordination & Communication Interface)  
**Coordinating Agents:** OpenCode (Backend/API & Serverless), Qoder (Technical Coordination)  
**Status:** Coordinated & Ready for Implementation  
**Base URL:** `/api`  

---

## 1. Compliance & Security Invariants

1. **Price Mention Policy:** Customer-facing marketing and chatbot responses **MUST NOT mention package prices**. Automated bots and marketing copies must direct guests to the Bagdogra desk for tailored quotes based on dates, party size, and permits.
2. **Authoritative Contact Data:** Only verified business contact details may be returned or referenced:
   - **Corporate Office / Desk:** `Bagdogra Bhujiapani, M.E.S. Colony, P.O. & P.S. Bagdogra, Darjeeling, West Bengal - 734014`
   - **Phone / WhatsApp:** `+91 8001247778`
   - **WhatsApp Link:** `https://wa.me/918001247778`
   - **Email:** `infomytravelexpert4306@gmail.com`
   - **Hours:** Monday – Saturday: `8:00 AM - 8:00 PM IST` (Sunday Closed)
3. **No Live Payment Credentials:** Live payment keys or production credit card processing must never be used or checked into source code.
4. **No Direct Production Deployments:** Local and worktree testing only; PR targets `development`.

---

## 2. API Endpoints

### Endpoint 1: `POST /api/enquiry`

Receives customer enquiries and booking requests for package tours, partner stays, mountain taxi transfers, custom trip plans, or general queries.

#### Request Headers
```http
Content-Type: application/json
```

#### Request Body Schema (`EnquiryApiRequest`)
```typescript
interface EnquiryApiRequest {
  id?: string;
  category: 'package' | 'hotel' | 'taxi' | 'planner' | 'general_contact' | 'shortlist';
  customer: {
    name: string;
    phone: string;        // 10 to 15 digits
    email: string;
  };
  details: {
    titleOrItem: string;
    destination?: string;
    duration?: string;
    travelDates?: {
      startDate?: string;
      endDate?: string;
      flexible?: boolean;
    };
    party?: {
      adults: number;
      children?: number;
      rooms?: number;
    };
    logistics?: {
      pickupHub?: string;
      dropDestination?: string;
      vehicleClass?: string;
    };
    specialRequests?: string;
  };
  preferredChannel: 'whatsapp' | 'email' | 'web';
  sourceUrl?: string;
  clientTimestamp: string;
}
```

#### Example Request
```json
{
  "category": "package",
  "customer": {
    "name": "Arun Kumar",
    "phone": "+91 9876543210",
    "email": "arun.kumar@example.com"
  },
  "details": {
    "titleOrItem": "Sikkim Grand Circuit",
    "destination": "Gangtok, Lachen, Lachung, Pelling",
    "duration": "5N/6D",
    "travelDates": {
      "startDate": "2026-11-20",
      "flexible": false
    },
    "party": {
      "adults": 2,
      "children": 1
    },
    "logistics": {
      "pickupHub": "Bagdogra Airport (IXB)"
    },
    "specialRequests": "Vegetarian meal preference, permit support for Nathula Pass."
  },
  "preferredChannel": "whatsapp",
  "sourceUrl": "https://mytravelexpert.me/packages/sikkim-grand-circuit",
  "clientTimestamp": "2026-11-12T03:30:00+05:30"
}
```

#### Success Response (`200 OK`)
```json
{
  "success": true,
  "enquiryId": "MTE-ENQ-2026-8492",
  "status": "received",
  "message": "Enquiry received. Bagdogra operations desk will verify permits and room allocation within 24 hours.",
  "dispatchUrls": {
    "whatsapp": "https://wa.me/918001247778?text=...",
    "mailto": "mailto:infomytravelexpert4306@gmail.com?subject=...&body=..."
  },
  "verifiedContact": {
    "deskPhone": "+91 8001247778",
    "deskEmail": "infomytravelexpert4306@gmail.com",
    "deskOffice": "Bagdogra Bhujiapani, M.E.S. Colony, Darjeeling, West Bengal - 734014",
    "operatingHours": "Mon-Sat 8:00 AM - 8:00 PM IST (Sunday Closed)"
  }
}
```

#### Error Response (`400 Bad Request`)
```json
{
  "success": false,
  "enquiryId": "",
  "status": "validation_error",
  "message": "Enquiry validation failed.",
  "errors": [
    "Valid 10-15 digit phone or WhatsApp number is required."
  ]
}
```

---

### Endpoint 2: `POST /api/ai-gateway` (Himalayan Travel Assistant)

Handles conversational user assistance regarding destinations, weather, permits, and routes.

#### Request Body Schema (`ChatbotApiRequest`)
```typescript
interface ChatbotApiRequest {
  sessionId: string;
  messages: Array<{
    role: 'user' | 'assistant' | 'system';
    content: string;
    timestamp: string;
  }>;
  userQuery: string;
  context?: {
    currentPage?: string;
    selectedPackage?: string;
    selectedDestination?: string;
  };
}
```

#### Critical Prompt Guardrail for OpenCode's Backend:
```markdown
SYSTEM PROMPT CONSTRAINT:
You are the MyTravelExpert Himalayan Travel Assistant.
You assist travellers with Eastern Himalayas destinations (Darjeeling, Sikkim, Dooars, Bhutan),
weather, permits (Sikkim ILP, Nathula Pass, Bhutan SDF), and mountain vehicle transfers.

MANDATORY RULE:
You MUST NEVER mention or invent package prices, costs, or fixed tariffs.
If a customer asks about prices, answer:
"All tour package and taxi quotations at MyTravelExpert are customized transparently by our Bagdogra operations desk based on your specific travel dates, group size, vehicle preference, and seasonal permit verification. We do not provide automated or fixed package prices in chat. You can connect directly with our desk on WhatsApp (+91 8001247778) or email (infomytravelexpert4306@gmail.com) for a tailored, itemized quotation."
```

#### Success Response (`200 OK`)
```json
{
  "replyMessage": "For Nathula Pass, Indian nationals require an Inner Line Permit arranged at least 24–48 hours prior at Gangtok with photo ID and passport photos. Our Bagdogra desk coordinates permit issuance and syndicate vehicle deployment.",
  "suggestedActions": [
    {
      "label": "Chat with Bagdogra Desk on WhatsApp",
      "type": "open_whatsapp",
      "target": "https://wa.me/918001247778?text=Hello%20MyTravelExpert!%20I%20have%20a%20question%20about%20Nathula%20Pass%20permits."
    },
    {
      "label": "Email Desk",
      "type": "open_email",
      "target": "mailto:infomytravelexpert4306@gmail.com?subject=Enquiry%20about%20Nathula%20Pass%20Permits"
    }
  ],
  "escalationAvailable": true,
  "deskContact": {
    "whatsappLink": "https://wa.me/918001247778",
    "emailMailto": "mailto:infomytravelexpert4306@gmail.com",
    "phone": "+91 8001247778"
  }
}
```

---

## 3. Client-Side Service Location
Frontend helper functions, enquiry template builders, and safe URL generators are published in:
`src/services/businessCommunication.ts`
All frontend components must import and use these helpers.
