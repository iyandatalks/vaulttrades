"use client";

const steps = [
  {
    number: "01",
    title: "GET ACCESS TO THE MASTER SUCCESS SEMINARS",
    subtitle: "Your entry point to the opportunity",
    body: "Start by securing access to the Master Success Seminars. They introduce the opportunity, explain the business model and help you understand the process before you begin.",
    action: "Confirm your seminar access details and work through the introductory material."
  },
  {
    number: "02",
    title: "JOIN THE COMMUNITY OR CHOOSE MENTORSHIP",
    subtitle: "Choose the learning style that works for you",
    body: "You can learn independently by following the material and participating in the community, or choose guided mentorship if you prefer someone to explain the process and help you stay on track. Mentorship is a learning choice, not a substitute for doing the work.",
    action: "Choose self-paced community learning or the available mentorship pathway."
  },
  {
    number: "03",
    title: "COMPLETE YOUR BUSINESS ONBOARDING",
    subtitle: "Set up the foundations in your Partner Portal",
    body: "Use the onboarding steps in this portal to organise your business setup. Complete the required profile and business details, submit the payment links permitted by your plan, provide your website and domain preferences, and complete the applicable administration.",
    action: "Work through the Partner Onboarding topics and submit each required item accurately."
  },
  {
    number: "04",
    title: "ACCESS THE CORE DIGITAL PRODUCT",
    subtitle: "Start with the product that is already prepared",
    body: "The core digital product is supplied as part of the programme according to your membership access. You do not have to begin by inventing a niche or building a digital product from a blank page. Learn what the product does, who it can help, how customers access it and what your plan includes.",
    action: "Open the Access Your Digital Product topic, review your plan entitlements and learn the customer experience."
  },
  {
    number: "05",
    title: "START BUILDING YOUR BUSINESS",
    subtitle: "Turn learning into consistent business activity",
    body: "Give yourself time to build. Understand the product, identify the people it may serve, communicate its value accurately, share useful content, follow up with interested customers and keep track of completed qualifying sales. Review what works and improve your approach.",
    action: "Create a realistic weekly activity plan and measure progress using actual customer outcomes."
  }
];

export default function FiveStepBusinessBlueprint() {
  return (
    <div className="pt-card vt-five-step-module">
      <style jsx>{`
        .vt-five-step-module{overflow:hidden}
        .vt-five-step-hero{padding:clamp(20px,4vw,34px);margin:-2px -2px 24px;border:1px solid rgba(217,182,92,.34);border-radius:12px;background:radial-gradient(circle at 90% 10%,rgba(217,182,92,.18),transparent 36%),linear-gradient(135deg,#172438,#0b111c)}
        .vt-five-step-eyebrow{color:#e3c16d;font-size:10px;font-weight:950;letter-spacing:.18em}
        .vt-five-step-hero h1{max-width:760px;margin:12px 0;color:#fff;font-size:clamp(28px,4vw,42px);line-height:1.08}
        .vt-five-step-hero p{max-width:760px;margin:0;color:#c4cedb;font-size:14px;line-height:1.8}
        .vt-five-step-list{display:grid;gap:12px}
        .vt-five-step{display:grid;grid-template-columns:54px minmax(0,1fr);gap:15px;padding:18px;border:1px solid rgba(255,255,255,.1);border-radius:11px;background:linear-gradient(145deg,#111b2a,#0a101a)}
        .vt-five-step-number{display:grid;place-items:center;width:48px;height:48px;border:1px solid rgba(217,182,92,.45);border-radius:10px;background:rgba(217,182,92,.1);color:#e8c873;font-size:17px;font-weight:950}
        .vt-five-step h2{margin:1px 0 5px;color:#f7e4b2;font-size:clamp(14px,2vw,17px);line-height:1.4}
        .vt-five-step h3{margin:0 0 9px;color:#e5bd55;font-size:11px;font-weight:800}
        .vt-five-step p{margin:0;color:#c0c9d6;font-size:13px;line-height:1.75}
        .vt-five-step-action{margin-top:11px!important;padding-left:11px;border-left:2px solid #d9b65c;color:#e1e6ee!important;font-size:11px!important}
        .vt-five-step-bottom{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:22px}
        .vt-five-step-panel{padding:17px;border:1px solid rgba(217,182,92,.22);border-radius:10px;background:#0b1421}
        .vt-five-step-panel h2{margin:0 0 8px;color:#e8c873;font-size:15px}
        .vt-five-step-panel p,.vt-five-step-panel li{color:#b9c4d3;font-size:12px;line-height:1.75}
        .vt-five-step-panel ul{padding-left:18px;margin:8px 0 0}
        .vt-five-step-disclaimer{margin-top:18px;padding:14px 16px;border-left:3px solid #d9b65c;background:rgba(217,182,92,.06);color:#9eabba;font-size:11px;line-height:1.7}
        @media(max-width:620px){.vt-five-step{grid-template-columns:40px minmax(0,1fr);gap:11px;padding:14px}.vt-five-step-number{width:38px;height:38px;font-size:14px}.vt-five-step-bottom{grid-template-columns:1fr}}
      `}</style>
      <div className="vt-five-step-hero">
        <span className="vt-five-step-eyebrow">VAULTTRADES · PARTNER LEARNING MODULE</span>
        <h1>The 5 Steps to Building Your Digital Business</h1>
        <p>A practical pathway from getting access and learning the model to setting up your business, understanding the core product and building your customer base.</p>
      </div>
      <div className="vt-five-step-list">
        {steps.map(step => (
          <article className="vt-five-step" key={step.number}>
            <div className="vt-five-step-number">{step.number}</div>
            <div>
              <h2>{step.title}</h2>
              <h3>{step.subtitle}</h3>
              <p>{step.body}</p>
              <p className="vt-five-step-action"><strong>YOUR NEXT ACTION:</strong> {step.action}</p>
            </div>
          </article>
        ))}
      </div>
      <div className="vt-five-step-bottom">
        <section className="vt-five-step-panel">
          <h2>Are you a consumer or a creator?</h2>
          <p><strong>Consumer:</strong> You use an existing digital product, learn how it works and understand the value it offers.</p>
          <p><strong>Creator:</strong> You recognise a problem or gap in a market and develop a useful solution to fill it.</p>
          <p>You can be both: a creator in one area and a consumer of tools, products or services that help you build in another. You do not need to create your own product before you can learn to use and market the core product supplied through this programme.</p>
        </section>
        <section className="vt-five-step-panel">
          <h2>Build with a clear target</h2>
          <p>A target such as $100 per day (approximately R1,700–R1,800 at the indicative conversion discussed in this presentation) can be used as a planning illustration, not a promise or expected result.</p>
          <ul>
            <li>Focus on product understanding and customer value.</li>
            <li>Track actual enquiries and completed qualifying sales.</li>
            <li>Allow time to learn, test and improve your business activity.</li>
          </ul>
        </section>
      </div>
      <p className="vt-five-step-disclaimer">Important: Access to a digital product or business opportunity does not guarantee sales, commissions or daily income. Results depend on customer demand, completed qualifying transactions, your plan eligibility, effort, costs and other factors. Review the applicable programme terms and commission information in this portal.</p>
    </div>
  );
}
