const steps = [
  { number: "01", title: "Get access to the Master Success Seminars", intro: "Think of this as your ticket to unlock the doors.", paragraphs: [
    "The first thing I would encourage you to do is get access to the Master Success Seminars. Before you start trying to build something, you need to understand what is available, what the opportunity involves and how the process works.",
    "Imagine being invited into a room where the information, the direction and the different possibilities are explained. You would not want to start walking around without first understanding what is in that room. The seminars give you that starting point. Listen, take notes and give yourself the opportunity to understand what is being presented before deciding on your next move."
  ]},
  { number: "02", title: "Join the community or choose mentorship", intro: "Decide how you learn best.", paragraphs: [
    "The next step is to join the community or choose mentorship. These are two different ways of learning, and you need to be honest with yourself about the kind of support that helps you make progress.",
    "Some people are comfortable teaching themselves. They can go through the material, ask questions when they need to, learn from the community and apply what they have learned at their own pace. Other people prefer to have someone walk them through the process, explain things, give direction and help them stay on track. If that is how you learn, guided mentorship may be more suitable.",
    "Neither approach removes the work you need to do. The important thing is to choose a learning environment that helps you understand the process and keep moving."
  ]},
  { number: "03", title: "Complete your business onboarding", intro: "Put the practical foundations in place.", paragraphs: [
    "Once you understand the opportunity and have chosen how you are going to learn, the next step is to complete your business onboarding. This is where you move from simply learning about the idea to putting the practical requirements of your business in order.",
    "Depending on the business model, this may include providing your details, completing the required forms, arranging your business identity and online presence, setting up the ways customers can pay you, and taking care of the administrative requirements.",
    "Think about opening a small business in the physical world. You would not expect to start serving customers before you had dealt with the basic arrangements. The same principle applies when you are building online: get the foundations organised so that you can concentrate on learning the product and serving people."
  ]},
  { number: "04", title: "Access the core digital product", intro: "Understand what you have before trying to sell it.", paragraphs: [
    "The fourth step is to access the core digital product. One of the advantages of starting with an existing product is that you do not necessarily have to create something from nothing before you can begin learning how a digital-products business works.",
    "Let me explain why that matters. You may have seen people purchase a blueprint or a course that tells them they can build a digital business. They receive the outline, but they are left trying to work out the actual details for themselves. They may be told to choose a niche, but they do not know which niche to choose. They may not understand the problem they are solving, who needs the solution or how to turn the information into a product. After spending time and money, they can become frustrated because they have the blueprint but not the practical understanding needed to put it into action.",
    "Having access to a core product that is already prepared can give you something concrete to learn. You can understand what it does, the problem it is intended to address, who may benefit from it and how someone uses it. That does not mean you skip the learning or the work. It means you have an actual product to understand instead of being forced to invent the entire starting point before you have gained experience.",
    "Take the time to experience the product from the customer's point of view. If you do not understand what you are offering, it will be difficult to explain its value clearly to somebody else."
  ]},
  { number: "05", title: "Start building your business", intro: "Give yourself time to turn understanding into action.", paragraphs: [
    "Now you can start building your business. Do not expect everything to happen in one day. Give yourself enough time to understand the product, identify the people who may need it, explain its value, communicate consistently and follow up with people who show genuine interest.",
    "For example, you might set yourself a business target of reaching one hundred dollars a day. Treat that as a target you are working towards, not as money that is guaranteed to come in. Break the target down into the customer activity and qualifying sales that would be required. Keep records, look at what is working, learn from what is not working and improve your approach.",
    "Building a business takes patience. You are learning how to communicate, how to recognise customer needs and how to create a process that you can repeat. Give yourself room to learn and improve rather than judging the whole business by what happens in the first few days."
  ]}
];

export default function FiveStepBusinessBlueprint() {
  return <div className="pt-card pt-five-guide">
    <style jsx>{`
      .pt-five-guide{background:#f5f3ed!important;color:#202631!important;border:1px solid #ded5c1!important}
      .pt-five-guide .five-hero{padding:clamp(22px,4vw,38px);border:1px solid #ded5c1;border-radius:13px;background:linear-gradient(135deg,#fffdf8,#eee9dc)}
      .pt-five-guide .five-eyebrow{color:#8a6415;font-size:10px;font-weight:900;letter-spacing:.16em;text-transform:uppercase}
      .pt-five-guide .five-hero h1{margin:13px 0;font-size:clamp(27px,4vw,43px);line-height:1.08;color:#171b24}
      .pt-five-guide .five-hero p,.pt-five-guide .five-intro{color:#515b68;font-size:13px;line-height:1.8}
      .pt-five-guide .five-intro{margin:22px 2px}
      .pt-five-guide .five-step-list{display:grid;gap:12px}
      .pt-five-guide .five-step{display:grid;grid-template-columns:48px minmax(0,1fr);gap:15px;padding:20px;border:1px solid #ded8ca;border-radius:11px;background:#fffdf8}
      .pt-five-guide .five-number{display:grid;place-items:center;width:42px;height:42px;border-radius:10px;background:#171f2d;color:#e8c66f;font-size:14px;font-weight:900}
      .pt-five-guide .five-step h2{margin:0 0 6px;color:#171b24;font-size:clamp(18px,2.5vw,24px);line-height:1.2}
      .pt-five-guide .five-step h3,.pt-five-guide .five-closing h3{margin:0 0 12px;color:#8a6415;font-size:12px;font-weight:850}
      .pt-five-guide .five-step p,.pt-five-guide .five-closing p{margin:0 0 12px;color:#4c5664;font-size:13px;line-height:1.8}
      .pt-five-guide .five-closing{margin-top:16px;padding:22px;border:1px solid #cfc4a9;border-radius:12px;background:#eee9dc}
      .pt-five-guide .five-closing h2{margin:8px 0 13px;color:#171b24;font-size:clamp(23px,3vw,32px)}
      .pt-five-guide .five-closing h3{margin-top:20px}
      .pt-five-guide .five-closing strong{color:#202631}
      .pt-five-guide .five-highlight{margin:16px 0;padding:15px;border-left:3px solid #b48a32;background:#fffdf8;color:#424b59;font-size:13px;line-height:1.8}
      .pt-five-guide .five-note{margin:16px 0 0;color:#68717e;font-size:11px;line-height:1.7}
      @media(max-width:560px){.pt-five-guide .five-step{grid-template-columns:36px minmax(0,1fr);gap:10px;padding:14px}.pt-five-guide .five-number{width:34px;height:34px;font-size:12px}.pt-five-guide .five-step p,.pt-five-guide .five-closing p{font-size:12px}}
    `}</style>
    <div className="five-hero">
      <span className="five-eyebrow">Partner resource · Marketing & Advertising</span>
      <h1>What Are the Five Steps to Follow to Build Your Digital Business?</h1>
      <p>Use this guide to explain the journey clearly to a prospective customer. It is a general, platform-neutral explanation of building a digital business online.</p>
    </div>
    <p className="five-intro">As you go through these steps, remember that building a business is a process. You are not expected to know everything from the beginning. You need to be willing to learn, understand what you are working with and take the next step with purpose.</p>
    <section className="five-step-list" aria-label="The five steps">
      {steps.map(step => <article className="five-step" key={step.number}>
        <div className="five-number">{step.number}</div><div><h2>{step.title}</h2><h3>{step.intro}</h3>{step.paragraphs.map((paragraph,index)=><p key={index}>{paragraph}</p>)}</div>
      </article>)}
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
    <p className="five-note">A business target is a planning tool, not a guaranteed result. Income depends on customer demand, the value of the offer, completed sales, costs and many other factors. Give yourself time to learn, apply and improve.</p>
  </div>;
}
