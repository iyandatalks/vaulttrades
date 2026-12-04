import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "What Are the Five Steps to Follow to Build Your Digital Business?",
  description: "A practical, platform-neutral explanation of five steps for building a digital business, from learning and onboarding to understanding products and serving customers.",
};

const steps = [
  {
    number: "01",
    title: "Get access to the Master Success Seminars",
    intro: "Think of this as your ticket to unlock the doors.",
    paragraphs: [
      "The first thing I would encourage you to do is get access to the Master Success Seminars. Before you start trying to build something, you need to understand what is available, what the opportunity involves and how the process works.",
      "Imagine being invited into a room where the information, the direction and the different possibilities are explained. You would not want to start walking around without first understanding what is in that room. The seminars give you that starting point. Listen, take notes and give yourself the opportunity to understand what is being presented before deciding on your next move."
    ]
  },
  {
    number: "02",
    title: "Join the community or choose mentorship",
    intro: "Decide how you learn best.",
    paragraphs: [
      "The next step is to join the community or choose mentorship. These are two different ways of learning, and you need to be honest with yourself about the kind of support that helps you make progress.",
      "Some people are comfortable teaching themselves. They can go through the material, ask questions when they need to, learn from the community and apply what they have learned at their own pace. Other people prefer to have someone walk them through the process, explain things, give direction and help them stay on track. If that is how you learn, guided mentorship may be more suitable.",
      "Neither approach removes the work you need to do. The important thing is to choose a learning environment that helps you understand the process and keep moving."
    ]
  },
  {
    number: "03",
    title: "Complete your business onboarding",
    intro: "Put the practical foundations in place.",
    paragraphs: [
      "Once you understand the opportunity and have chosen how you are going to learn, the next step is to complete your business onboarding. This is where you move from simply learning about the idea to putting the practical requirements of your business in order.",
      "Depending on the business model, this may include providing your details, completing the required forms, arranging your business identity and online presence, setting up the ways customers can pay you, and taking care of the administrative requirements.",
      "Think about opening a small business in the physical world. You would not expect to start serving customers before you had dealt with the basic arrangements. The same principle applies when you are building online: get the foundations organised so that you can concentrate on learning the product and serving people."
    ]
  },
  {
    number: "04",
    title: "Access the core digital product",
    intro: "Understand what you have before trying to sell it.",
    paragraphs: [
      "The fourth step is to access the core digital product. One of the advantages of starting with an existing product is that you do not necessarily have to create something from nothing before you can begin learning how a digital-products business works.",
      "Let me explain why that matters. You may have seen people purchase a blueprint or a course that tells them they can build a digital business. They receive the outline, but they are left trying to work out the actual details for themselves. They may be told to choose a niche, but they do not know which niche to choose. They may not understand the problem they are solving, who needs the solution or how to turn the information into a product. After spending time and money, they can become frustrated because they have the blueprint but not the practical understanding needed to put it into action.",
      "Having access to a core product that is already prepared can give you something concrete to learn. You can understand what it does, the problem it is intended to address, who may benefit from it and how someone uses it. That does not mean you skip the learning or the work. It means you have an actual product to understand instead of being forced to invent the entire starting point before you have gained experience.",
      "Take the time to experience the product from the customer's point of view. If you do not understand what you are offering, it will be difficult to explain its value clearly to somebody else."
    ]
  },
  {
    number: "05",
    title: "Start building your business",
    intro: "Give yourself time to turn understanding into action.",
    paragraphs: [
      "Now you can start building your business. Do not expect everything to happen in one day. Give yourself enough time to understand the product, identify the people who may need it, explain its value, communicate consistently and follow up with people who show genuine interest.",
      "For example, you might set yourself a business target of reaching one hundred dollars a day. Treat that as a target you are working towards, not as money that is guaranteed to come in. Break the target down into the customer activity and qualifying sales that would be required. Keep records, look at what is working, learn from what is not working and improve your approach.",
      "Building a business takes patience. You are learning how to communicate, how to recognise customer needs and how to create a process that you can repeat. Give yourself room to learn and improve rather than judging the whole business by what happens in the first few days."
    ]
  }
];

export default function FiveStepsBusinessPage() {
  return (
    <main className="five-business-page">
      <style jsx>{`
        .five-business-page{min-height:100vh;padding:clamp(28px,5vw,72px) 20px 90px;background:#f5f3ed;color:#202631}
        .five-wrap{width:min(980px,100%);margin:0 auto}
        .five-hero{padding:clamp(28px,5vw,56px);border:1px solid #ded5c1;border-radius:18px;background:linear-gradient(135deg,#fffdf8,#eee9dc);box-shadow:0 18px 50px rgba(36,30,18,.07)}
        .five-eyebrow{color:#8a6415;font-size:10px;font-weight:900;letter-spacing:.19em;text-transform:uppercase}
        .five-hero h1{max-width:800px;margin:17px 0;font-size:clamp(36px,6vw,64px);line-height:1.04;letter-spacing:-.05em;color:#171b24}
        .five-hero p{max-width:760px;margin:0;color:#515b68;font-size:17px;line-height:1.85}
        .five-intro{max-width:790px;margin:36px auto;color:#424b59;font-size:15px;line-height:1.9}
        .five-step-list{display:grid;gap:18px}
        .five-step{display:grid;grid-template-columns:72px minmax(0,1fr);gap:22px;padding:clamp(22px,4vw,36px);border:1px solid #ded8ca;border-radius:15px;background:#fffdf8;box-shadow:0 8px 24px rgba(36,30,18,.045)}
        .five-number{display:grid;place-items:center;width:58px;height:58px;border-radius:14px;background:#171f2d;color:#e8c66f;font-size:18px;font-weight:900}
        .five-step h2{margin:0 0 7px;color:#171b24;font-size:clamp(21px,3vw,29px);line-height:1.2;letter-spacing:-.025em}
        .five-step h3{margin:0 0 18px;color:#8a6415;font-size:13px;font-weight:800}
        .five-step p,.five-closing p{margin:0 0 14px;color:#4c5664;font-size:14px;line-height:1.9}
        .five-step p:last-child,.five-closing p:last-child{margin-bottom:0}
        .five-closing{margin-top:28px;padding:clamp(24px,4vw,38px);border:1px solid #cfc4a9;border-radius:16px;background:#eee9dc}
        .five-closing h2{margin:0 0 15px;color:#171b24;font-size:clamp(27px,4vw,39px);line-height:1.1;letter-spacing:-.035em}
        .five-closing h3{margin:24px 0 8px;color:#8a6415;font-size:17px}
        .five-closing strong{color:#202631}
        .five-highlight{margin:20px 0;padding:18px 20px;border-left:3px solid #b48a32;background:#fffdf8;color:#424b59;font-size:14px;line-height:1.85}
        .five-final{margin:26px 0 0;color:#68717e;font-size:11px;line-height:1.75}
        .five-back{display:inline-flex;margin-top:28px;color:#76550f;font-size:12px;font-weight:850;text-decoration:none}
        @media(max-width:620px){.five-step{grid-template-columns:44px minmax(0,1fr);gap:13px;padding:19px}.five-number{width:42px;height:42px;border-radius:10px;font-size:14px}.five-step p,.five-closing p{font-size:13px;line-height:1.8}.five-hero p{font-size:15px}}
        @media print{.five-business-page{padding:0;background:#fff}.five-hero,.five-step,.five-closing{box-shadow:none;break-inside:avoid}.five-back{display:none}}
      `}</style>
      <div className="five-wrap">
        <header className="five-hero">
          <span className="five-eyebrow">A practical guide to building online</span>
          <h1>What Are the Five Steps to Follow to Build Your Digital Business?</h1>
          <p>Let me take you on a journey through five steps you can follow as you begin building a digital business. The idea is to understand the process, put the right foundations in place and give yourself the time to grow.</p>
        </header>
        <p className="five-intro">As you go through these steps, remember that building a business is a process. You are not expected to know everything from the beginning. You need to be willing to learn, understand what you are working with and take the next step with purpose.</p>
        <section className="five-step-list" aria-label="The five steps">
          {steps.map(step => (
            <article className="five-step" key={step.number}>
              <div className="five-number">{step.number}</div>
              <div>
                <h2>{step.title}</h2>
                <h3>{step.intro}</h3>
                {step.paragraphs.map((paragraph, index) => <p key={index}>{paragraph}</p>)}
              </div>
            </article>
          ))}
        </section>
        <section className="five-closing">
          <span className="five-eyebrow">An important distinction</span>
          <h2>Are you a consumer or a creator?</h2>
          <p>When you look at the digital world around you, ask yourself this question: <strong>Am I operating as a consumer, a creator, or both?</strong> Understanding the difference can change the way you look at digital products and business opportunities.</p>
          <h3>First, understand the consumer.</h3>
          <p>A consumer is someone who uses a product or service that already exists. You may purchase a digital course because you want to learn something. You may use software because it helps you do your work. You may buy equipment because you need it to carry out a particular task. You are consuming something that another person or business has created because it serves a purpose for you.</p>
          <h3>Now, understand the creator.</h3>
          <p>A creator is someone who identifies a gap, a need or a problem in a particular industry, market or niche and then develops something to address it. The important part is recognising the gap. If you do not recognise that something is missing, you may never think about creating the solution that could fill that space.</p>
          <div className="five-highlight">For example, imagine that people in a particular industry are struggling with a problem, but there is no simple product that addresses it. Once you recognise that gap, you can work on creating the missing link: a product, resource or service that helps solve the problem. That is the shift from simply using what is available to creating something that adds value.</div>
          <h3>You can be both a consumer and a creator.</h3>
          <p>These two roles do not cancel each other out. You can be a creator in one area and still be a consumer in another. Even when you are building your own digital product, you may need to purchase or use other people's tools, software, equipment, training or services to help you prepare, develop and deliver what you are creating.</p>
          <p>Think about someone who creates an online learning product. That person may still use a camera, editing software, a website service, design tools or other resources that were created by somebody else. In those areas, that person is a consumer. But when they identify a need in their chosen field and develop a product to meet it, they are the creator.</p>
          <p>So do not assume that being a consumer means you cannot be a creator. You can use existing digital products to learn, solve problems and build your knowledge, while also developing the ability to recognise gaps and create solutions of your own.</p>
          <h3>Why this matters when you are starting.</h3>
          <p>You do not have to begin by creating a product before you understand the market. You can start by becoming a knowledgeable consumer of a product that already exists. Learn what it does, understand the value it provides and recognise the people it may help. As your understanding grows, you may also begin to identify gaps and opportunities to create something of your own.</p>
          <p>That is the bigger picture: sometimes you are the consumer, sometimes you are the creator, and sometimes you are both. What matters is understanding the role you are playing and the value you are bringing to other people.</p>
        </section>
        <p className="five-final">A business target is a planning tool, not a guaranteed result. Income depends on customer demand, the value of the offer, completed sales, costs and many other factors. Give yourself time to learn, apply and improve.</p>
        <Link className="five-back" href="/">← Back to the main site</Link>
      </div>
    </main>
  );
}
