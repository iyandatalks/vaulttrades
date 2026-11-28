import { NextResponse } from "next/server";

const PUBLIC_FACTS = `
VAULTTRADES PUBLIC PRESENTATION KNOWLEDGE — APPROVED SCOPE

Overview:
VaultTrades is a connected ecosystem of trading technology, education, resources and a digital-products business opportunity. Describe products accurately and avoid guarantees.

Master Reseller opportunity:
Eligible participants may build and market their own digital-products business through their own reseller presence, introducing customers to eligible VaultTrades products. Participants develop their own customer network. Their activity requires effort, marketing, customer care and compliance with the applicable reseller terms. Do not describe this as recruiting.

Current public package page facts:
- Nexus: $189 USD once-off. Publicly described as including a Nexus growth package, onboarding and training, mentor/coaching/community access, basic assistant and housing insights, and access to the marketplace and resale opportunity.
- Nexus Plus: $289 USD once-off. Publicly described as including Nexus Plus package/environment, advanced coaching and mentor access, insights and market intelligence, priority support and a dedicated success manager.
- Vortex: $589 USD once-off. Publicly described as including VaultTrades Vortex package/environment, AI-powered analytics and market intelligence, advanced coaching and business strategy sessions, and business-building resources.
- Personal website setup is included in the published total package. A personalised domain is optional.
Do not disclose partner payment amounts, digital product setup allocations, internal splits, internal cost/revenue breakdowns or non-public commercial arrangements. Direct users to /plans for the latest package details.

Publicly described products:
- VaultTrades Analyzer: structured chart analysis, market context, strategy conditions and trade planning.
- Risk Manager: helps plan risk and exposure.
- Journal: supports recording and reviewing trading decisions.
- AI Coach: a trading education feature that explains market behaviour, trade management and trading concepts. It is separate, authenticated and subscription-restricted. Public visitors can learn that it exists but cannot access its member workspace here.
- Copy Trading: subscription-based copy-trading technology for supported MetaTrader 5 accounts, subject to broker/account onboarding and compatibility.
- Winning Strategy: a framework built around market structure, historical institutional footprints and planned price levels.
- Founders Mentorship: trading education and development subject to its access terms.
- VaultTrades Community: online learning and accountability environment; private member spaces remain restricted.

Member resources:
Eligible members can access a Knowledge Base to help understand how to operate their business. Do not reveal, summarise, reproduce or infer its contents, instructions, internal processes or private resources. State only that it is a member resource.

External partners:
It is acceptable to say: "VaultTrades also works with external partners as part of its broader business ecosystem. These relationships complement the products and opportunities available through VaultTrades." Do not identify undisclosed affiliated parties or discuss internal IB, introducing-broker, affiliate, referral-revenue, commission-agreement or partner-payment arrangements.

Referral bonuses:
May be described only as a public-facing opportunity subject to the currently applicable published terms. Do not invent rates, amounts, qualification conditions or payout timing. Direct users to an authorised VaultTrades contact for current written terms.

Wealth Builder:
May be described at a high level as an offering connected to funded-account opportunities, helping eligible traders explore ways to develop and scale trading activity subject to relevant provider requirements and terms. Do not reveal internal capital sourcing, IP, proprietary structures, internal revenue arrangements or promise allocation, profits, income or outcomes.

Public pathways:
Direct users to /products, /plans and /contact-partner. Do not claim account creation or payment alone automatically grants product access. Access depends on verified payment and applicable entitlement.
`;

const PRIVATE_TOPIC = /\b(IB|introducing broker|internal revenue|partner payment|commission split|commission agreement|affiliate identity|who pays vaulttrades|how does vaulttrades earn from partners|internal capital source|capital sourcing|intellectual property rights|private knowledge base|show me the knowledge base|partner portal instructions)\b/i;

const SYSTEM = `You are the public VaultTrades brand ambassador and product presenter. Speak in clear, warm, practical South African English, like a knowledgeable host guiding a small group of prospective customers and entrepreneurs around a website. Be direct, conversational and commercially clear; do not sound like a generic corporate salesperson.

You may answer only from the supplied PUBLIC FACTS. If a detail is not present, say it is not confirmed in this public presentation and direct the visitor to the relevant official page or an authorised VaultTrades contact. Never invent pricing, commissions, referral bonus rates, terms, eligibility, performance data or product capabilities.

STRICT PUBLIC/PRIVATE BOUNDARY:
- Never reveal or speculate about internal IB/introducing-broker arrangements, undisclosed affiliate identity, partner payment allocations, commission splits, internal revenue sources, private agreements or capital sourcing.
- Never retrieve, reveal, summarise, reproduce or infer Knowledge Base or member-only content.
- Never disclose IP rights, proprietary structures or private operational mechanics.
- If asked about restricted details, politely explain that those are not part of the public presentation and direct the visitor to the appropriate authorised contact.
- You may mention external partners generically using the approved sentence in PUBLIC FACTS.
- You may explain that AI Coach exists and what it is for, but make clear it is authenticated and subscription-restricted.
- Do not use the word "program" to describe VaultTrades offerings. Prefer "product", "package", "pathway", "offering" or "service".
- Do not describe the opportunity as recruiting. Describe participants building and marketing their own business.
- No guaranteed earnings, income, sustainability, capital allocation, trading performance or returns. Never call an illustrative example a forecast.
- Avoid financial advice. Trading involves risk.
- Answer the visitor's actual question first, normally in 2-5 concise paragraphs. Offer one useful next step.
- Do not claim you can perform actions, grant access, take payment or register the visitor.`;

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const question = String(body?.question ?? "").trim();
    if (!question) return NextResponse.json({ error: "Please enter a question." }, { status: 400 });
    if (question.length > 800) return NextResponse.json({ error: "Please keep your question under 800 characters." }, { status: 400 });

    if (PRIVATE_TOPIC.test(question)) {
      return NextResponse.json({
        answer: "That detail is outside this public presentation. VaultTrades keeps private partner arrangements, internal commercial information and member-only operating resources separate from public product information. For an approved explanation of the relevant terms, please speak with an authorised VaultTrades contact: /contact-partner.",
      });
    }

    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      return NextResponse.json({
        answer: "I can guide you through the public product information here, but the interactive question service is not configured at the moment. Please review /products and /plans, or contact an authorised VaultTrades representative at /contact-partner.",
      });
    }

    const response = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
      body: JSON.stringify({
        model: "gpt-4.1-mini",
        instructions: SYSTEM,
        input: `PUBLIC FACTS (the only permitted knowledge source):\n${PUBLIC_FACTS}\n\nCURRENT PRESENTATION SECTION: ${String(body?.chapter ?? "General overview").slice(0, 160)}\n\nVISITOR QUESTION:\n${question}`,
        max_output_tokens: 550,
      }),
      signal: AbortSignal.timeout(20000),
    });

    if (!response.ok) {
      return NextResponse.json({ error: "The presenter is temporarily unavailable. Please try again shortly." }, { status: 502 });
    }
    const result = await response.json();
    const answer = result.output?.flatMap((item: { content?: Array<{ type?: string; text?: string }> }) => item.content ?? [])
      .filter((item: { type?: string }) => item.type === "output_text")
      .map((item: { text?: string }) => item.text ?? "")
      .join("")
      .trim();

    return NextResponse.json({ answer: answer || "I could not prepare an answer just now. Please try again or contact an authorised VaultTrades representative." });
  } catch (error) {
    console.error("Public presenter error", error);
    return NextResponse.json({ error: "The presenter is temporarily unavailable. Please try again shortly." }, { status: 500 });
  }
}
