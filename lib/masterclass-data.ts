export type PromptField = {
  key: string
  label: string
  placeholder: string
  hint?: string
  type: 'text' | 'textarea' | 'select'
  options?: string[]
}

export type LessonConcept = {
  title: string
  body: string
}

export type LessonExample = {
  label: string
  content: string
}

export type Lesson = {
  lesson: number
  title: string
  duration: string
  intro: string
  concepts: LessonConcept[]
  examples: LessonExample[]
  insight: string
  practiceTip: string
}

export type PromptStep = {
  step: number
  title: string
  fields: PromptField[]
}

export type MasterClass = {
  id: string
  title: string
  emoji: string
  tagline: string
  description: string
  lessons: Lesson[]
  steps: PromptStep[]
  promptTemplate: (values: Record<string, string>) => string
}

// Serializable version safe to pass to Client Components
export type MasterClassData = Omit<MasterClass, 'promptTemplate'>

export const MASTERCLASSES: MasterClass[] = [
  {
    id: 'ai-drama-series',
    title: 'AI Drama Series',
    emoji: 'ðŸŽ­',
    tagline: 'Create compelling drama scripts with AI',
    description: 'Build full drama series scripts â€” characters, conflict, dialogue â€” using AI prompts.',
    lessons: [
      {
        lesson: 1,
        title: 'What Makes a Drama Addictive',
        duration: '5 min read',
        intro: 'Before you write a single line, you need to understand why people can\'t stop watching drama series. It\'s not the budget or the actors â€” it\'s the structure.',
        concepts: [
          { title: 'The Emotional Hook', body: 'Every great drama opens with a question the audience desperately wants answered. Not a plot question â€” an emotional one. "Will she forgive him?" "Can he escape his past?" This is called the dramatic question and it must be established in the first scene.' },
          { title: 'Conflict is the Engine', body: 'Drama without conflict is just people talking. There are 4 types: Person vs Person, Person vs Self, Person vs Society, Person vs Fate. The best dramas layer all four. Think of a character who fights her family (person vs person), doubts herself (vs self), faces poverty (vs society), and is dying (vs fate).' },
          { title: 'The Cliffhanger Formula', body: 'Filipino teleseryes mastered this: end every episode with a revelation, a threat, or a betrayal. Never resolve the tension â€” escalate it. The viewer must feel physical discomfort if they stop watching.' },
        ],
        examples: [
          { label: 'Weak opening', content: '"Maria woke up and made breakfast. She was sad because her husband left."' },
          { label: 'Strong opening', content: '"Maria found the receipt in his jacket â€” same hotel, same date, every month for a year. She folded it carefully, put it back, and served him breakfast with a smile."' },
        ],
        insight: 'The strongest dramas are about ordinary people in impossible situations â€” not extraordinary people in ordinary ones. Your audience needs to see themselves in your characters.',
        practiceTip: 'Think of one real-life situation you\'ve witnessed or experienced that felt dramatic. Write it in one sentence. That\'s your story seed.',
      },
      {
        lesson: 2,
        title: 'Building Characters That Feel Real',
        duration: '6 min read',
        intro: 'Audiences don\'t fall in love with plots â€” they fall in love with characters. A character that feels real will make even a weak plot compelling.',
        concepts: [
          { title: 'The Want vs The Need', body: 'Every character must have two things: what they WANT (their conscious goal) and what they NEED (what would actually make them whole). The drama lives in the gap between these two. A character wants revenge but needs forgiveness. She wants money but needs self-worth. This gap creates every scene.' },
          { title: 'The Fatal Flaw', body: 'Your protagonist must have one character flaw that directly causes their problems. Pride, jealousy, fear of abandonment, inability to trust. This flaw must be established early and must be tested repeatedly. The climax is when they either overcome it or are destroyed by it.' },
          { title: 'Backstory as Fuel', body: 'You don\'t need to show the backstory â€” you need to feel it in every scene. A character who was abandoned as a child clings too hard to relationships. A character who grew up poor is obsessed with appearances. Let the past bleed into the present without flashback dumps.' },
        ],
        examples: [
          { label: 'Flat character', content: 'Ana is a good person who works hard and loves her family. The villain is her evil stepmother.' },
          { label: 'Layered character', content: 'Ana smiles at everyone but trusts no one â€” her mother left when she was 7 and she\'s spent 20 years making herself indispensable so no one else will leave. Her flaw: she pushes people away before they can abandon her.' },
        ],
        insight: 'The villain should believe they are the hero of their own story. Give your antagonist a reason that makes sense â€” even if their actions are wrong.',
        practiceTip: 'Write your main character\'s worst memory in 3 sentences. That memory should explain everything they do in your story.',
      },
      {
        lesson: 3,
        title: 'Scene Structure & Dialogue That Hits',
        duration: '5 min read',
        intro: 'A scene is not just "what happens" â€” it\'s a mini-story with its own beginning, middle, and end. Every scene must change something.',
        concepts: [
          { title: 'The Scene Goal', body: 'Every scene must have a character who wants something specific in that scene. Not "she wants to be happy" â€” "she wants him to admit he was wrong, right now, in this kitchen." The scene ends when she gets it, doesn\'t get it, or gets something worse.' },
          { title: 'Subtext in Dialogue', body: 'People in real life rarely say what they mean â€” especially in conflict. "I\'m fine" means "I\'m not fine and I need you to ask again." "Do whatever you want" means "please don\'t do that." Write dialogue where characters talk around the real issue. The audience feels the tension of what\'s unsaid.' },
          { title: 'The Taglish Rhythm', body: 'Filipino drama dialogue has a specific music to it â€” it mixes Filipino and English naturally, uses silence and repetition for emphasis, and escalates in volume and emotion. "Alam mo ba kung gaano katagal akong naghintay? Years. YEARS. Tapos ganito lang?" â€” the code-switching itself signals emotional escalation.' },
        ],
        examples: [
          { label: 'On-the-nose dialogue', content: '"I am angry at you because you lied to me and I feel betrayed."' },
          { label: 'Subtext dialogue', content: '"Kumain ka na ba?" (long pause) "Hindi ko na kailangan ng ganyan." "Tinatanong lang kita kung kumain ka na." "Alam ko kung ano ang tinatanong mo."' },
        ],
        insight: 'The best dramatic scenes end with the situation worse than when it started â€” or with a false victory that will soon collapse. Never let your characters rest for long.',
        practiceTip: 'Rewrite this line using subtext: "I know you don\'t love me anymore." The character cannot say those exact words.',
      },
      {
        lesson: 4,
        title: 'Plotting Your Series Arc',
        duration: '5 min read',
        intro: 'A single episode is a short story. A series is a novel. You need to plan both the episode-level tension and the season-level arc.',
        concepts: [
          { title: 'The 3-Act Series Structure', body: 'Act 1 (Episodes 1-2): Establish the world, characters, and the central dramatic question. End with an event that makes the old life impossible. Act 2 (Episodes 3-7): Escalate. Every attempt to solve the problem makes it worse. Relationships are tested. Secrets are revealed. Act 3 (Episodes 8-10): Everything converges. The protagonist must face their fatal flaw directly. Resolution â€” but not necessarily a happy one.' },
          { title: 'The Revelation Schedule', body: 'Map out your secrets and revelations before you write. Know which episode each secret is revealed in. Space them out so there\'s always something the audience knows that a character doesn\'t, or something a character knows that the audience doesn\'t. This creates dramatic irony â€” the most powerful tool in drama.' },
          { title: 'Subplots as Mirrors', body: 'Every subplot should reflect the main plot\'s theme from a different angle. If your main story is about forgiveness, your subplot should also be about forgiveness â€” but with a different outcome. This reinforces your theme without being preachy.' },
        ],
        examples: [
          { label: 'Weak plot structure', content: 'Episode 1: They meet. Episode 2: They fall in love. Episode 3: They fight. Episode 4: They make up.' },
          { label: 'Strong plot structure', content: 'Episode 1: She discovers the lie. Episode 2: She pretends not to know â€” and starts her own plan. Episode 3: His secret gets bigger. Episode 4: Her plan backfires and now she\'s trapped.' },
        ],
        insight: 'The audience should always be one step ahead of one character and one step behind another. This creates the perfect tension â€” they feel smart and surprised at the same time.',
        practiceTip: 'List 5 secrets your characters are keeping. Assign each one an episode number for when it gets revealed. Make sure no two big reveals happen back-to-back.',
      },
    ],
    steps: [
      {
        step: 1,
        title: 'Your Story World',
        fields: [
          { key: 'genre', label: 'Genre', placeholder: 'e.g. Romantic drama, Thriller, Family saga', type: 'text' },
          { key: 'setting', label: 'Setting / Location', placeholder: 'e.g. Manila 1990s, Modern Cebu, Rural province', type: 'text' },
        ],
      },
      {
        step: 2,
        title: 'Characters',
        fields: [
          { key: 'protagonist', label: 'Main Character', placeholder: 'e.g. A 30-year-old nurse hiding a secret', type: 'text' },
          { key: 'antagonist', label: 'Conflict / Villain', placeholder: 'e.g. Her estranged father who returns', type: 'text' },
        ],
      },
      {
        step: 3,
        title: 'Plot & Tone',
        fields: [
          { key: 'conflict', label: 'Central Conflict', placeholder: 'e.g. Family secret threatens her marriage', type: 'textarea' },
          { key: 'tone', label: 'Tone', placeholder: 'e.g. Emotional, suspenseful, tearjerker', type: 'text' },
          { key: 'episodes', label: 'Number of Episodes', placeholder: 'e.g. 5', type: 'text' },
        ],
      },
    ],
    promptTemplate: (v) =>
      `Write a ${v.genre} drama series set in ${v.setting}.\n\nMain character: ${v.protagonist}\nConflict/Antagonist: ${v.antagonist}\n\nCentral conflict: ${v.conflict}\n\nTone: ${v.tone}\nEpisodes: ${v.episodes}\n\nFor each episode provide: episode title, cold open scene, 3 key plot beats, emotional climax, and cliffhanger ending. Write dialogue in natural Filipino-English (Taglish) style. Make it binge-worthy.`,
  },
  {
    id: 'product-ad',
    title: 'Product Ad',
    emoji: 'ðŸ“¢',
    tagline: 'Write scroll-stopping product ads',
    description: 'Generate high-converting product ad copy for social media, video scripts, and more.',
    lessons: [
      {
        lesson: 1,
        title: 'Why Most Ads Get Ignored',
        duration: '5 min read',
        intro: 'People scroll past hundreds of ads every day. The ones that stop the scroll all share one thing: they interrupt a pattern and speak directly to a feeling.',
        concepts: [
          { title: 'The 3-Second Rule', body: 'You have 3 seconds before a thumb scrolls past your ad. In those 3 seconds, your hook must do one of three things: make them laugh, make them feel seen, or make them afraid of missing out. Everything else â€” your product name, your price, your features â€” comes after you\'ve earned their attention.' },
          { title: 'Selling the Feeling, Not the Product', body: 'Nobody buys whitening soap. They buy confidence. Nobody buys an online course. They buy the version of themselves who earns more. Your ad must sell the transformation, not the transaction. "Maging mas confident sa trabaho" sells better than "effective whitening formula."' },
          { title: 'The Pain-Agitate-Solve Framework', body: 'Step 1 â€” Pain: Name the exact problem your customer feels. Step 2 â€” Agitate: Make them feel how bad that problem really is. Step 3 â€” Solve: Present your product as the relief. This framework works because it meets the customer where they already are emotionally.' },
        ],
        examples: [
          { label: 'Feature-focused (weak)', content: '"Our soap has glutathione, kojic acid, and vitamin C. Available in 3 variants. Buy now!"' },
          { label: 'Feeling-focused (strong)', content: '"Pagod ka na bang mag-apply ng foundation para lang maging confident lumabas? 7 days. Iyan lang ang kailangan mo."' },
        ],
        insight: 'The best ads don\'t feel like ads. They feel like a friend telling you about something that changed their life. Write like that friend.',
        practiceTip: 'Write down the 3 biggest frustrations your customer has BEFORE they find your product. Your ad should mention at least one of them in the first line.',
      },
      {
        lesson: 2,
        title: 'Understanding Your Buyer',
        duration: '5 min read',
        intro: 'The biggest mistake in advertising is talking to everyone. The more specific your audience, the more powerful your message.',
        concepts: [
          { title: 'The Customer Avatar', body: 'Give your ideal customer a name, age, job, and daily routine. What does she worry about at 11pm? What does she scroll through on her lunch break? What does she wish her husband understood? The more specific this person is in your mind, the more your ad will feel like it was written just for them â€” because it was.' },
          { title: 'Awareness Levels', body: 'Not all customers are at the same stage. Unaware: doesn\'t know they have a problem. Problem-aware: knows the problem, doesn\'t know solutions exist. Solution-aware: knows solutions exist, hasn\'t chosen one. Product-aware: knows your product, hasn\'t bought. Most-aware: ready to buy, needs a push. Your ad must match the awareness level of who you\'re targeting.' },
          { title: 'The Objection List', body: 'Before writing your ad, list every reason someone would NOT buy. Too expensive. Doesn\'t trust it. Already tried something similar. Doesn\'t think it will work for them. Your ad must address the top 2-3 objections without the customer even asking.' },
        ],
        examples: [
          { label: 'Generic targeting', content: 'Target: Women who like beauty products.' },
          { label: 'Specific avatar', content: 'Target: Maria, 32, works in a call center, goes to work at 10pm, worried about dark spots from stress and lack of sleep, has tried 3 other products that didn\'t work, budget is â‚±200-400.' },
        ],
        insight: 'When you write an ad that makes one specific person say "parang ako to" â€” a thousand people with the same profile will feel the same way.',
        practiceTip: 'Write a one-paragraph description of your ideal buyer\'s Tuesday. Include what they eat, what they worry about, and what they wish was different.',
      },
      {
        lesson: 3,
        title: 'Writing Copy That Converts',
        duration: '6 min read',
        intro: 'Good copy is not about being clever or creative. It\'s about being clear, specific, and emotionally true. Here are the mechanics.',
        concepts: [
          { title: 'The Power of Specificity', body: 'Vague claims are ignored. Specific claims are believed. "Effective" means nothing. "Nakita ang pagbabago sa loob ng 7 araw" means something. "Maraming nagustuhan" is weak. "2,847 customers na ang nag-order ngayong buwan" is strong. Numbers, timeframes, and specific results build instant credibility.' },
          { title: 'Social Proof Placement', body: 'Social proof â€” reviews, numbers, testimonials â€” should appear right after you\'ve agitated the pain and just before your CTA. This is when the customer is most open to believing. A screenshot of a real review is worth more than 10 lines of your own copy.' },
          { title: 'The Urgency Trigger', body: 'Without urgency, people say "I\'ll buy later" and never do. Real urgency: limited stock, sale ending, price going up. Implied urgency: "Every day you wait is another day of..." Both work. Fake urgency ("Sale ends tonight!" every day) destroys trust permanently.' },
        ],
        examples: [
          { label: 'Vague copy', content: '"Great product! Many customers love it. Order now while supplies last!"' },
          { label: 'Specific copy', content: '"1,204 orders na ngayong Enero. Bakit? Kasi sa loob ng 14 days, nakita na nila ang difference. Stock: 38 packs na lang. Mag-order na bago maubusan."' },
        ],
        insight: 'Read your ad out loud. If it sounds like an ad, rewrite it. It should sound like a real person talking to a real friend.',
        practiceTip: 'Take your current best-performing post and rewrite it using Pain-Agitate-Solve. Add one specific number. Compare the two versions.',
      },
    ],
    steps: [
      {
        step: 1,
        title: 'Your Product',
        fields: [
          { key: 'product', label: 'Product Name', placeholder: 'e.g. Whitening Soap, Online Course, Bag', type: 'text' },
          { key: 'price', label: 'Price', placeholder: 'e.g. â‚±299', type: 'text' },
          { key: 'usp', label: 'Unique Selling Point', placeholder: 'e.g. Glows in 7 days, No side effects', type: 'text' },
        ],
      },
      {
        step: 2,
        title: 'Target Audience',
        fields: [
          { key: 'audience', label: 'Who is this for?', placeholder: 'e.g. Moms 25-40, Students, OFWs', type: 'text' },
          { key: 'pain', label: 'Their Pain Point', placeholder: 'e.g. Uneven skin tone, No time to study', type: 'text' },
        ],
      },
      {
        step: 3,
        title: 'Ad Format',
        fields: [
          { key: 'format', label: 'Ad Format', placeholder: '', type: 'select', options: ['Facebook/Instagram Post', 'TikTok Video Script', 'YouTube Pre-roll', 'Story Ad (15 sec)', 'Carousel Ad'] },
          { key: 'cta', label: 'Call to Action', placeholder: 'e.g. Order now, DM us, Click the link', type: 'text' },
        ],
      },
    ],
    promptTemplate: (v) =>
      `Create a high-converting ${v.format} ad for: ${v.product} (${v.price})\n\nUnique selling point: ${v.usp}\nTarget audience: ${v.audience}\nPain point we solve: ${v.pain}\nCall to action: ${v.cta}\n\nWrite the ad in Taglish (Filipino-English mix). Include: attention-grabbing hook (first 3 seconds), problem-agitate-solve structure, social proof line, urgency trigger, and clear CTA. Make it feel authentic, not salesy.`,
  },
  {
    id: 'ai-affiliate',
    title: 'AI Affiliate',
    emoji: 'ðŸ¤',
    tagline: 'Build affiliate content that converts',
    description: 'Create review posts, comparison content, and affiliate scripts that earn commissions.',
    lessons: [
      {
        lesson: 1,
        title: 'How Affiliate Marketing Actually Works',
        duration: '5 min read',
        intro: 'Most people fail at affiliate marketing because they treat it like advertising. The ones who earn consistently treat it like trusted recommendations.',
        concepts: [
          { title: 'Trust is the Product', body: 'In affiliate marketing, you are not selling the product â€” you are selling your recommendation. Your audience buys because they trust YOU, not because the product is amazing. This means your most valuable asset is your credibility. One dishonest review destroys years of trust.' },
          { title: 'The Content-to-Pitch Ratio', body: 'The rule: give 80% value, pitch 20%. If every post is a product recommendation, your audience tunes out. But if you consistently teach, entertain, or help â€” and occasionally recommend something â€” your audience is primed to listen. The best affiliate content barely feels like a recommendation.' },
          { title: 'Choosing the Right Products', body: 'Only promote products you would genuinely recommend to your best friend. Ask: Have I used this? Would I buy this again? Does this solve a real problem my audience has? If the answer to any of these is no, the commission is not worth your reputation.' },
        ],
        examples: [
          { label: 'Salesy affiliate post', content: '"Amazing product! Click my link to buy! Limited time offer! Best deal ever!"' },
          { label: 'Trust-based affiliate post', content: '"Ginamit ko ito for 3 weeks bago ko i-recommend. Honest review: may mga bagay na hindi ko gusto. Pero ito ang dahilan kung bakit worth it pa rin para sa akin..."' },
        ],
        insight: 'The affiliate marketers who earn the most are the ones their audience would miss if they stopped posting. Build that relationship first.',
        practiceTip: 'List 3 products you genuinely use and love. These are your starting point. Never start with a product you haven\'t tried.',
      },
      {
        lesson: 2,
        title: 'Content Formats That Drive Clicks',
        duration: '5 min read',
        intro: 'Not all content formats are equal for affiliate marketing. Some formats naturally lead to clicks; others just get likes.',
        concepts: [
          { title: 'The Review Format', body: 'The most trusted format. Structure: My situation before â†’ Why I tried this â†’ What I expected vs what happened â†’ Specific results â†’ Who it\'s for and who it\'s NOT for â†’ Where to get it. The "who it\'s NOT for" section is crucial â€” it makes the whole review feel honest.' },
          { title: 'The Comparison Format', body: '"I tried 5 products so you don\'t have to" is one of the highest-converting formats because it positions you as the expert who did the work. Compare honestly. If a competitor product is better in some ways, say so. Your audience will trust your final recommendation more because of it.' },
          { title: 'The Story Format', body: 'Tell the story of a problem you had, the journey to finding a solution, and how this product was part of that solution. Stories are remembered; lists are forgotten. The product should feel like a natural part of your story, not the point of it.' },
        ],
        examples: [
          { label: 'List format (low trust)', content: '"Top 5 products for glowing skin! #1: [product] #2: [product]..."' },
          { label: 'Story format (high trust)', content: '"3 months ago, hindi ako makatulog dahil sa insecurity ko sa skin ko. Sinubukan ko lahat. Ito ang nangyari nung natry ko ang [product]..."' },
        ],
        insight: 'The best affiliate content answers the question your audience is already Googling or searching on TikTok. Find that question first, then create content around it.',
        practiceTip: 'Search your product category on TikTok. Look at the top 5 videos. What question are they answering? That\'s your content angle.',
      },
      {
        lesson: 3,
        title: 'Writing Your Affiliate Script',
        duration: '5 min read',
        intro: 'Whether it\'s a caption, a video script, or a blog post â€” affiliate content follows a proven structure that feels natural while driving action.',
        concepts: [
          { title: 'The Honest Hook', body: 'Start with something true and relatable, not a sales pitch. "Hindi ako paid ambassador nito. Binili ko talaga gamit ang sarili kong pera." or "Skeptical ako dati sa ganito pero..." These openers immediately lower the audience\'s sales guard.' },
          { title: 'The Specific Result', body: 'Vague results don\'t convert. "Gumanda ang skin ko" is weak. "Sa loob ng 3 weeks, nawala ang dark spots sa pisngi ko â€” yung pinakamatagal kong problema" is strong. Be specific about the timeline, the exact change, and how it affected your life.' },
          { title: 'The Soft CTA', body: 'Hard CTAs feel pushy. "Buy now! Click the link!" Soft CTAs feel helpful. "Kung gusto mong subukan, nandoon sa bio ko ang link. Mas mura pa doon kesa sa mall." The soft CTA respects the audience\'s intelligence and still drives clicks.' },
        ],
        examples: [
          { label: 'Hard sell ending', content: '"Order now! Limited stocks! Click the link in bio! Don\'t miss out!"' },
          { label: 'Soft sell ending', content: '"Kung may tanong kayo, comment lang. At kung gusto ninyong subukan, nandoon sa bio ko ang link â€” mas mura pa doon. Pero kahit saan kayo bumili, basta subukan ninyo."' },
        ],
        insight: 'Your affiliate link should feel like a favor, not a transaction. "Nahanap ko na ang pinakamababang presyo para sa inyo" converts better than any discount code.',
        practiceTip: 'Write your affiliate CTA 3 different ways: one hard, one medium, one soft. Show all three to a friend and ask which one they\'d click. Use that one.',
      },
    ],
    steps: [
      {
        step: 1,
        title: 'Product to Promote',
        fields: [
          { key: 'product', label: 'Affiliate Product', placeholder: 'e.g. Lazada item, Digital tool, App', type: 'text' },
          { key: 'category', label: 'Category', placeholder: 'e.g. Beauty, Tech, Finance, Food', type: 'text' },
          { key: 'commission', label: 'Commission / Benefit', placeholder: 'e.g. 10% per sale, Free product', type: 'text' },
        ],
      },
      {
        step: 2,
        title: 'Content Type',
        fields: [
          { key: 'contentType', label: 'Content Format', placeholder: '', type: 'select', options: ['Product Review Post', 'Top 5 List', 'Before & After Story', 'Comparison vs Competitor', 'Tutorial + Recommendation'] },
          { key: 'platform', label: 'Platform', placeholder: '', type: 'select', options: ['TikTok', 'Facebook', 'Instagram', 'YouTube', 'Blog/Website'] },
        ],
      },
      {
        step: 3,
        title: 'Your Angle',
        fields: [
          { key: 'personalStory', label: 'Your Personal Angle / Story', placeholder: 'e.g. I tried this for 2 weeks and...', type: 'textarea' },
          { key: 'audience', label: 'Who should buy this?', placeholder: 'e.g. Anyone who wants to save money on groceries', type: 'text' },
        ],
      },
    ],
    promptTemplate: (v) =>
      `Create a ${v.contentType} for ${v.platform} promoting: ${v.product} (${v.category})\n\nMy personal angle: ${v.personalStory}\nIdeal buyer: ${v.audience}\nCommission/benefit: ${v.commission}\n\nWrite authentic affiliate content that doesn't feel like an ad. Include: relatable hook, honest pros and cons, personal experience narrative, who this is perfect for, and a natural affiliate link CTA. Use Taglish tone. Make readers trust the recommendation.`,
  },
  {
    id: 'ugc-testimonial',
    title: 'UGC / Testimonial',
    emoji: 'ðŸŽ¤',
    tagline: 'Script authentic user-generated content',
    description: 'Write UGC-style video scripts and testimonials that feel real and drive trust.',
    lessons: [
      {
        lesson: 1,
        title: 'What Makes UGC Feel Real',
        duration: '5 min read',
        intro: 'UGC (User Generated Content) converts better than polished ads because it feels like a real person\'s real experience. The moment it looks produced, it loses its power.',
        concepts: [
          { title: 'The Authenticity Signals', body: 'Real UGC has specific markers: slight imperfections in speech, personal details that couldn\'t be made up, genuine hesitation before recommending, and a specific result tied to a specific timeline. When you script UGC, you must include all of these intentionally. Perfection is the enemy of believability.' },
          { title: 'The Creator Persona', body: 'Before writing a single word, define who is speaking. Age, job, lifestyle, specific problem they had. The more specific the persona, the more authentic the content sounds. A 28-year-old nurse from Cavite who works night shifts and has dry skin from wearing a mask 12 hours a day â€” that\'s a person. "A woman who wants better skin" is not.' },
          { title: 'Earned vs Forced Recommendation', body: 'In real UGC, the product recommendation feels earned â€” it comes after the story, not before. The creator talks about their problem, their journey, their skepticism, and THEN the product appears as the solution they found. Forced UGC starts with the product. Earned UGC ends with it.' },
        ],
        examples: [
          { label: 'Forced (feels scripted)', content: '"Hi! I want to tell you about this amazing product that changed my life! It\'s so good and I love it so much!"' },
          { label: 'Earned (feels real)', content: '"Okay so I was NOT going to post this pero... (pause) alam niyo yung feeling na hindi ka makapaniwala sa sarili mo? Ganyan ako nung una kong nakita ang result."' },
        ],
        insight: 'The best UGC creators are not actors â€” they are storytellers who happen to be on camera. The camera is just how they share the story.',
        practiceTip: 'Watch 5 UGC videos on TikTok in your product category. Write down every "authenticity signal" you notice â€” the pauses, the specific details, the hesitations. These are your templates.',
      },
      {
        lesson: 2,
        title: 'The UGC Script Structure',
        duration: '5 min read',
        intro: 'Even though UGC feels unscripted, the best-performing videos follow a clear structure. Here\'s the formula.',
        concepts: [
          { title: 'The Relatable Hook (0-3 sec)', body: 'Open with a statement that makes your target audience immediately feel seen. Not "Check out this product!" but "Kung ikaw ay katulad ko na..." followed by their exact pain point. The hook must create an instant "that\'s me" reaction.' },
          { title: 'The Before Story (3-15 sec)', body: 'Describe the problem in specific, personal detail. Not "I had bad skin" but "Every morning, tinatakpan ko ng foundation yung dark spots ko bago ako lumabas ng bahay. Hindi ako makaalis ng walang makeup." Specificity creates empathy.' },
          { title: 'The Turning Point + Result (15-45 sec)', body: 'Introduce the product naturally â€” how you found it, your initial skepticism, and then the specific result. Include a timeline. "After 2 weeks..." is more believable than "agad-agad." Show the result, don\'t just tell it.' },
          { title: 'The Soft Close (last 5 sec)', body: 'End with something that invites engagement, not a hard sell. "Kung gusto ninyong malaman kung saan ko ito nakuha, comment \'link\' sa baba" or "Subukan ninyo â€” baka magulat din kayo."' },
        ],
        examples: [
          { label: 'Generic structure', content: 'Hook: Great product! Story: I used it. Result: It worked. CTA: Buy now!' },
          { label: 'UGC structure', content: 'Hook: "Para sa mga katulad ko na..." Story: Specific daily struggle. Turning point: "Natry ko ito nang hindi ako umaasa..." Result: Specific change with timeline. Close: "Comment \'paano\' kung gusto ninyong malaman."' },
        ],
        insight: 'The comment section is part of your UGC strategy. Design your video to generate questions â€” then answer them with more content that includes your affiliate link.',
        practiceTip: 'Write your "before story" in 3 sentences. Make it so specific that only your target customer would recognize themselves in it.',
      },
      {
        lesson: 3,
        title: 'Filming & Delivery Tips',
        duration: '4 min read',
        intro: 'The script is only half of UGC. How you deliver it determines whether it feels real or rehearsed.',
        concepts: [
          { title: 'The Imperfect Delivery', body: 'Read your script until you know it, then put it away. Speak from memory with your own words. Small mistakes, natural pauses, and self-corrections make UGC feel genuine. If it sounds like you\'re reading, record it again without looking at the script.' },
          { title: 'Environment as Context', body: 'Film in a real environment that matches your persona. A nurse talking about skincare should film in a bathroom or bedroom, not a studio. The background tells the audience who you are before you say a word. Messy desk, natural lighting, everyday surroundings â€” these are trust signals.' },
          { title: 'The Product Interaction', body: 'Show the product being used, not just held. Open it, apply it, react to it. The reaction shot â€” the genuine-looking moment of surprise or satisfaction â€” is the most shareable moment in any UGC video. Plan this moment but don\'t over-rehearse it.' },
        ],
        examples: [
          { label: 'Over-produced UGC', content: 'Perfect lighting, ring light visible in eyes, clearly reading from a teleprompter, product held perfectly toward camera.' },
          { label: 'Authentic UGC', content: 'Natural window light, slight camera shake, creator looks away while thinking, product used naturally, genuine reaction to result.' },
        ],
        insight: 'The most viral UGC moment is always the reaction â€” not the explanation. Plan your reaction shot as carefully as your script.',
        practiceTip: 'Film yourself talking about a product you love for 60 seconds with NO script. Watch it back. The parts that feel most natural â€” use those exact words in your script.',
      },
    ],
    steps: [
      {
        step: 1,
        title: 'The Product / Brand',
        fields: [
          { key: 'brand', label: 'Brand / Product', placeholder: 'e.g. Skin care brand, Food delivery app', type: 'text' },
          { key: 'result', label: 'Result the Customer Got', placeholder: 'e.g. Lost 5kg in 30 days, Skin cleared up', type: 'text' },
        ],
      },
      {
        step: 2,
        title: 'The "Creator" Profile',
        fields: [
          { key: 'persona', label: 'UGC Creator Persona', placeholder: 'e.g. 28-year-old mom, College student, OFW', type: 'text' },
          { key: 'before', label: 'Before State (Problem)', placeholder: 'e.g. Tried everything, nothing worked', type: 'textarea' },
        ],
      },
      {
        step: 3,
        title: 'Video Format',
        fields: [
          { key: 'duration', label: 'Video Length', placeholder: '', type: 'select', options: ['15 seconds', '30 seconds', '60 seconds', '90 seconds'] },
          { key: 'style', label: 'UGC Style', placeholder: '', type: 'select', options: ['Talking head review', 'Get ready with me', 'Day in my life', 'Unboxing reaction', 'Before & after reveal'] },
        ],
      },
    ],
    promptTemplate: (v) =>
      `Write a ${v.duration} ${v.style} UGC video script for ${v.brand}.\n\nCreator persona: ${v.persona}\nBefore state: ${v.before}\nResult achieved: ${v.result}\n\nMake it feel 100% organic and authentic â€” NOT like a paid ad. Include: natural hook (relatable problem), genuine-sounding story, specific result with detail, product mention that feels earned, and soft CTA. Write in conversational Taglish. Add [visual direction] notes for each section.`,
  },
  {
    id: 'business-promo',
    title: 'Business Promo',
    emoji: 'ðŸ¢',
    tagline: 'Promote your business with AI-crafted content',
    description: 'Create professional business promotional content for any industry.',
    lessons: [
      {
        lesson: 1,
        title: 'Positioning Your Business to Stand Out',
        duration: '5 min read',
        intro: 'In a market full of similar businesses, the one that wins is not always the best â€” it\'s the one that is most clearly positioned in the customer\'s mind.',
        concepts: [
          { title: 'Your Unique Position', body: 'Positioning is the answer to: "Why should I choose you over everyone else?" It is NOT your product features. It is the specific space you occupy in your customer\'s mind. "Pinakamabilis na delivery sa Quezon City" is a position. "Masarap na pagkain" is not. Your position must be specific, believable, and something your competitors cannot easily copy.' },
          { title: 'The Niche Advantage', body: 'The more specific your target market, the less competition you face and the more your message resonates. "Catering for corporate events" competes with everyone. "Catering for tech company team buildings in BGC" competes with almost no one. Niching down feels scary but it makes every marketing peso work harder.' },
          { title: 'Brand Voice', body: 'Your brand voice is how your business sounds in every post, caption, and message. Formal or casual? Funny or serious? Aspirational or practical? Filipino or English or Taglish? Define this once and use it consistently. Inconsistent voice makes a brand feel untrustworthy.' },
        ],
        examples: [
          { label: 'Weak positioning', content: '"We offer quality products at affordable prices with excellent customer service."' },
          { label: 'Strong positioning', content: '"Ang tanging bakery sa Marikina na nagde-deliver ng custom cakes sa loob ng 24 hours â€” kahit last minute."' },
        ],
        insight: 'Your positioning statement should make your ideal customer say "exactly what I need" and make the wrong customer say "not for me." Both reactions are correct.',
        practiceTip: 'Complete this sentence: "Kami ang tanging [business type] sa [location/niche] na [specific unique thing you do]." If you can\'t complete it, that\'s your first problem to solve.',
      },
      {
        lesson: 2,
        title: 'Promo Content That Drives Action',
        duration: '5 min read',
        intro: 'A promo post that gets likes but no orders is a failure. Here\'s how to write content that moves people from scrolling to buying.',
        concepts: [
          { title: 'The Offer Stack', body: 'A strong promo doesn\'t just announce a discount â€” it stacks value. "20% off" is weak. "20% off + free delivery + free gift wrapping + order before Friday and get a bonus item" is an offer stack. Each addition makes the deal feel more valuable without necessarily costing you more.' },
          { title: 'Urgency and Scarcity', body: 'Without a reason to act NOW, customers act NEVER. Real urgency: "Sale ends Sunday 11:59pm." Real scarcity: "15 slots lang para sa custom orders ngayong buwan." These must be true â€” fake urgency destroys trust. If you say it ends Sunday, it must end Sunday.' },
          { title: 'The Frictionless CTA', body: 'Every extra step between "I want this" and "I bought this" loses customers. Your CTA must tell them exactly what to do: "Comment \'ORDER\' para ma-send ko sa inyo ang details" or "I-click ang link sa bio, piliin ang variant, i-checkout." Remove every possible point of confusion.' },
        ],
        examples: [
          { label: 'Weak promo post', content: '"SALE! 20% off all items! DM us to order! Limited time only!"' },
          { label: 'Strong promo post', content: '"Huling 48 hours ng aming anniversary sale. 20% off lahat + libre delivery sa Metro Manila + surprise freebie sa bawat order na â‚±1,000+. Para mag-order: comment \'SALE\' dito at i-send ko sa inyo ang order form. Magtatapos ito Sabado, 11:59pm."' },
        ],
        insight: 'The best promo content makes the customer feel like they\'re getting a deal, not being sold to. Frame every offer as something you\'re doing FOR them, not something you need from them.',
        practiceTip: 'Write your next promo post. Then add one more reason to buy, one specific deadline, and one specific instruction. Compare the two versions.',
      },
      {
        lesson: 3,
        title: 'Building a Content Calendar',
        duration: '4 min read',
        intro: 'Consistent posting beats occasional viral posts every time. A content calendar turns marketing from a chore into a system.',
        concepts: [
          { title: 'The 4 Content Types', body: 'Rotate these 4 types: 1) Educational (teach something useful related to your industry) 2) Behind-the-scenes (show your process, your team, your story) 3) Social proof (reviews, before/after, customer stories) 4) Promotional (offers, new products, announcements). A good ratio: 2 educational, 1 behind-the-scenes, 1 social proof, 1 promotional per week.' },
          { title: 'Batch Creation', body: 'Create a week\'s worth of content in one sitting. Write all captions, prepare all images, schedule everything. This prevents the panic of "what do I post today" and ensures consistency even on your busiest days.' },
          { title: 'The Engagement Loop', body: 'Every post should invite a response. Ask a question. Run a poll. Ask them to tag someone. "Comment your answer below." Engagement tells the algorithm your content is worth showing to more people â€” and it builds a community around your brand.' },
        ],
        examples: [
          { label: 'Random posting', content: 'Post when inspired. Mix of promos, random thoughts, and product photos. No consistent schedule.' },
          { label: 'Systematic posting', content: 'Monday: Educational tip. Wednesday: Customer review. Friday: Behind-the-scenes. Sunday: Weekly promo. Same time every week.' },
        ],
        insight: 'Your audience needs to know when to expect you. Consistency builds anticipation. Anticipation builds community. Community builds sales.',
        practiceTip: 'Plan next week\'s 4 posts right now. One educational, one social proof, one behind-the-scenes, one promo. Write just the topic for each â€” you can write the full post later.',
      },
    ],
    steps: [
      {
        step: 1,
        title: 'Your Business',
        fields: [
          { key: 'businessName', label: 'Business Name', placeholder: 'e.g. Juan\'s Bakery, TechFix PH', type: 'text' },
          { key: 'industry', label: 'Industry / Type', placeholder: 'e.g. Food, Services, Retail, Online shop', type: 'text' },
          { key: 'offer', label: 'Current Promo / Offer', placeholder: 'e.g. 20% off this weekend, Free delivery', type: 'text' },
        ],
      },
      {
        step: 2,
        title: 'Target Market',
        fields: [
          { key: 'location', label: 'Location / Area', placeholder: 'e.g. Quezon City, Nationwide, Online', type: 'text' },
          { key: 'customer', label: 'Ideal Customer', placeholder: 'e.g. Families, Young professionals, Students', type: 'text' },
        ],
      },
      {
        step: 3,
        title: 'Promo Content',
        fields: [
          { key: 'contentType', label: 'Content Type', placeholder: '', type: 'select', options: ['Social media post', 'Video script', 'Email blast', 'SMS promo', 'Flyer copy'] },
          { key: 'urgency', label: 'Urgency / Deadline', placeholder: 'e.g. This weekend only, Limited slots', type: 'text' },
        ],
      },
    ],
    promptTemplate: (v) =>
      `Create a ${v.contentType} for ${v.businessName} (${v.industry}) based in ${v.location}.\n\nCurrent offer: ${v.offer}\nTarget customer: ${v.customer}\nUrgency: ${v.urgency}\n\nWrite compelling business promo content in Taglish. Include: attention hook, clear offer details, why choose us (implied trust), urgency element, and strong CTA with contact/action step. Keep it professional yet warm and approachable for Filipino customers.`,
  },
  {
    id: 'talking-explainer',
    title: 'Talking Explainer',
    emoji: 'ðŸŽ™ï¸',
    tagline: 'Explain anything clearly with AI scripts',
    description: 'Write talking-head explainer video scripts that educate and engage your audience.',
    lessons: [
      {
        lesson: 1,
        title: 'The Art of Making Complex Things Simple',
        duration: '5 min read',
        intro: 'The best explainer creators are not the ones who know the most â€” they are the ones who remember what it felt like to not know. That empathy is your superpower.',
        concepts: [
          { title: 'The Curse of Knowledge', body: 'Once you know something well, it is almost impossible to remember what it was like not to know it. This is why experts make terrible teachers. To explain well, constantly ask: what does my audience NOT know yet â€” and start from there.' },
          { title: 'The One Idea Rule', body: 'Every explainer video should explain exactly ONE idea. Not everything about investing but why your money loses value if you just save it in a bank. Narrow focus creates clarity. Clarity creates understanding. Understanding creates shares.' },
          { title: 'The Analogy Bridge', body: 'The fastest way to explain a new concept is to connect it to something your audience already understands. Blockchain is like a shared Google Sheet that no one can edit without everyone seeing. Find the analogy and you have found the explanation.' },
        ],
        examples: [
          { label: 'Expert explanation (confusing)', content: 'Inflation is the rate at which the general level of prices for goods and services rises, eroding purchasing power.' },
          { label: 'Simple explanation (clear)', content: 'Imagine your 1,000 pesos today. Sa susunod na taon, 950 pesos na lang ang halaga nito â€” kahit hindi mo ginastos. Iyan ang inflation. Kumakain ng pera mo habang natutulog ka.' },
        ],
        insight: 'If a 15-year-old can understand your explanation, a 40-year-old professional will appreciate it. Simplicity is not dumbing down â€” it is respecting your audience\'s time.',
        practiceTip: 'Pick one concept from your field. Explain it in 3 sentences using zero jargon. Then find one analogy that makes it instantly visual.',
      },
      {
        lesson: 2,
        title: 'Structuring Your Explainer Script',
        duration: '5 min read',
        intro: 'A great explainer script is not a lecture â€” it is a journey. You take the viewer from confusion to clarity in a way that feels satisfying.',
        concepts: [
          { title: 'The Problem-First Opening', body: 'Never start with the answer. Start with the problem. Bakit kahit magtitipid ka ng buong buhay mo, hindi ka pa rin magiging mayaman? This creates a knowledge gap the viewer needs answered. They will watch until they get it.' },
          { title: 'The Layered Explanation', body: 'Explain in layers: overview first, then detail. Here is the simple version... now here is why it works that way... and here is what that means for you. Each layer adds depth without losing the viewer who only needed the first layer.' },
          { title: 'The Practical Takeaway', body: 'Every explainer must end with something the viewer can DO. Not just now you know but here is what to do with this knowledge. The practical takeaway is what makes your content feel valuable rather than just interesting.' },
        ],
        examples: [
          { label: 'Lecture structure', content: 'Definition then History then How it works then Examples then Conclusion' },
          { label: 'Explainer structure', content: 'Problem question then Why it matters to YOU then Simple explanation then Real example then What to do now' },
        ],
        insight: 'The viewer should feel smarter at the end of your video than at the beginning. That feeling of I get it now is what makes them subscribe, share, and come back.',
        practiceTip: 'Write the last line of your explainer first. What is the one thing you want your viewer to walk away knowing or doing? Build everything toward that ending.',
      },
      {
        lesson: 3,
        title: 'Delivery and Pacing for Explainers',
        duration: '4 min read',
        intro: 'The best script in the world fails if the delivery is boring. Explainer videos live or die on pacing and energy.',
        concepts: [
          { title: 'The Pace of Understanding', body: 'Speak slower than you think you need to when introducing a new concept. Speed up during transitions and familiar territory. The brain needs time to process new information â€” rushing through the key insight is the most common mistake in explainer videos.' },
          { title: 'Visual Anchors', body: 'Every key point needs a visual anchor â€” something on screen that represents the idea. Text overlay, a diagram, a prop, a gesture. When the visual and the audio say the same thing simultaneously, retention doubles.' },
          { title: 'The Energy Curve', body: 'Start with high energy to hook attention. Settle into a teaching pace for the middle. Build energy again toward the key insight. Peak at the aha moment. Then bring it down gently for the CTA. This energy curve keeps viewers engaged without exhausting them.' },
        ],
        examples: [
          { label: 'Flat delivery', content: 'Same pace, same volume, same energy throughout. Viewer loses attention by minute 2.' },
          { label: 'Dynamic delivery', content: 'Fast hook, slower explanation, pause before the key insight, energetic aha moment, calm and clear CTA.' },
        ],
        insight: 'The pause is your most powerful tool. A 2-second pause before your key insight makes the audience lean in. Silence creates anticipation.',
        practiceTip: 'Record yourself explaining something for 2 minutes. Watch it back on mute. Can you tell where the important parts are just from your body language and energy? If not, your delivery needs work.',
      },
    ],
    steps: [
      {
        step: 1,
        title: 'Your Topic',
        fields: [
          { key: 'topic', label: 'Topic to Explain', placeholder: 'e.g. How to invest in stocks, What is ChatGPT', type: 'text' as const },
          { key: 'complexity', label: 'Complexity Level', placeholder: '', type: 'select' as const, options: ['Beginner (no prior knowledge)', 'Intermediate (some background)', 'Advanced (industry audience)'] },
        ],
      },
      {
        step: 2,
        title: 'Audience & Goal',
        fields: [
          { key: 'audience', label: 'Who is watching?', placeholder: 'e.g. Filipino freelancers, Small business owners', type: 'text' as const },
          { key: 'goal', label: 'What should they do after?', placeholder: 'e.g. Sign up, Try the product, Share the video', type: 'text' as const },
        ],
      },
      {
        step: 3,
        title: 'Script Format',
        fields: [
          { key: 'duration', label: 'Video Length', placeholder: '', type: 'select' as const, options: ['60 seconds', '2 minutes', '3-5 minutes', '10 minutes'] },
          { key: 'style', label: 'Presentation Style', placeholder: '', type: 'select' as const, options: ['Casual & conversational', 'Professional & authoritative', 'Storytelling narrative', 'Q&A format', 'Step-by-step tutorial'] },
        ],
      },
    ],
    promptTemplate: (v: Record<string, string>) =>
      `Write a ${v.duration} ${v.style} talking-head explainer video script about: "${v.topic}"\n\nAudience: ${v.audience} (${v.complexity})\nDesired action after watching: ${v.goal}\n\nScript structure:\n1. Hook (first 5 seconds â€” make them stay)\n2. Problem/Why this matters\n3. Main explanation (clear, simple, with Filipino examples)\n4. Key takeaways (3 bullet points)\n5. CTA: ${v.goal}\n\nWrite in ${v.style} Taglish tone. Add [B-roll suggestion] notes. Make complex ideas simple.`,
  },
  {
    id: 'trend-viral-short',
    title: 'Trend Viral Short',
    emoji: 'ðŸ”¥',
    tagline: 'Ride trends and go viral with AI',
    description: 'Create trend-based short video content designed to go viral on TikTok, Reels, and Shorts.',
    lessons: [
      {
        lesson: 1,
        title: 'Understanding How Trends Work',
        duration: '5 min read',
        intro: 'Going viral is not luck. It is pattern recognition. Once you understand why content spreads, you can engineer it intentionally.',
        concepts: [
          { title: 'The Trend Lifecycle', body: 'Every trend has 4 stages: Emerging (only early adopters), Peak (everyone is doing it), Saturated (overdone, audience is bored), Dead (cringe to post). Your goal is to catch trends at the Emerging or early Peak stage. By the time you see it everywhere, you are too late. Train yourself to spot trends 3-5 days before they peak.' },
          { title: 'Why Content Goes Viral', body: 'Content spreads when it triggers one of these emotions: surprise, laughter, anger, inspiration, or deep recognition â€” the this is so me feeling. The strongest viral content combines two of these. A video that is both surprising AND makes you feel deeply seen will be shared by everyone who watches it.' },
          { title: 'The Niche-Trend Intersection', body: 'The most powerful viral content takes a trending format and applies it to a specific niche. Everyone is doing POV videos â€” but nobody in the accounting niche is doing POV: you finally understand your taxes. That intersection is where you win. You get the trend traffic AND the niche audience.' },
        ],
        examples: [
          { label: 'Generic trend content', content: 'POV: You are living your best life. (No niche, no specific audience, forgettable)' },
          { label: 'Niche-trend intersection', content: 'POV: You are a Filipino freelancer who just landed their first USD client. (Specific, emotional, shareable within a defined community)' },
        ],
        insight: 'You do not need millions of followers to go viral. You need one piece of content that resonates deeply with a specific community. They will do the sharing for you.',
        practiceTip: 'Open TikTok right now. Scroll for 10 minutes and write down every trend format you see. Then pick your niche and ask: how would I apply this trend to my specific audience?',
      },
      {
        lesson: 2,
        title: 'The Anatomy of a Viral Hook',
        duration: '5 min read',
        intro: 'The hook is everything. If the first 2 seconds do not stop the scroll, nothing else matters. Here is how to write hooks that work.',
        concepts: [
          { title: 'The Pattern Interrupt', body: 'The human brain is wired to ignore the expected and notice the unexpected. Your hook must break the pattern of whatever came before it in the feed. Start mid-sentence. Start with a shocking statement. Start with a question that has no obvious answer.' },
          { title: 'The 4 Hook Types', body: 'Curiosity hook: I found out something that changed how I think about money. Controversy hook: The advice everyone gives about saving is actually wrong. Relatability hook: Kung ikaw ay katulad ko na... Result hook: I went from 0 to 50k followers in 30 days â€” here is exactly what I did.' },
          { title: 'The Completion Loop', body: 'The best hooks create an open loop â€” a question or tension that can only be resolved by watching to the end. Never answer your hook question in the first 10 seconds. Tease the answer, delay it, make them earn it. The algorithm rewards watch time, and open loops drive watch time.' },
        ],
        examples: [
          { label: 'Weak hook', content: 'Hi guys! Today I want to share some tips about saving money. I hope you find this helpful!' },
          { label: 'Strong hook', content: 'Ang pinaka-malaking kasinungalingan na itinuro sa atin tungkol sa pera â€” at bakit mas nagiging mahirap tayo dahil dito.' },
        ],
        insight: 'Write 10 hooks for every video. Use the one that makes you most uncomfortable to post â€” that discomfort usually means it is the most honest and therefore the most powerful.',
        practiceTip: 'Take your last 3 posts. Rewrite the opening line of each using a different hook type. Which version would make YOU stop scrolling?',
      },
      {
        lesson: 3,
        title: 'Scripting for Maximum Watch Time',
        duration: '5 min read',
        intro: 'Watch time is the currency of the algorithm. Every second of your video must earn the next second.',
        concepts: [
          { title: 'The No-Fluff Rule', body: 'Every word in a viral short must earn its place. Cut every sentence that does not move the story forward, add new information, or increase emotional intensity. If you can remove a sentence and the video still makes sense â€” remove it. Viral shorts are ruthlessly edited.' },
          { title: 'The Payoff Architecture', body: 'Structure your video so the payoff â€” the most valuable or surprising moment â€” comes at 70-80% of the video, not at the end. This keeps people watching past the halfway point (which the algorithm measures) while still giving them a reason to watch the last 20% for the CTA or final twist.' },
          { title: 'The Comment Bait Ending', body: 'End with something that demands a response. A controversial opinion. A question with no obvious answer. A cliffhanger that continues in part 2. A challenge. The comment section is the second most important signal to the algorithm after watch time. Design your ending to generate comments.' },
        ],
        examples: [
          { label: 'Padded script', content: 'So today I am going to talk about something that I think is really important and I hope you guys will find this useful because I know a lot of you have been asking about this...' },
          { label: 'Tight script', content: 'Three things nobody tells you about going viral. Number one will make you rethink everything you have been posting.' },
        ],
        insight: 'The best viral creators are also the best editors. They kill their darlings â€” the clever lines, the long explanations, the context â€” and keep only what serves the viewer.',
        practiceTip: 'Write your script. Then cut it by 30%. Then cut it by another 20%. What remains is your viral short.',
      },
    ],
    steps: [
      {
        step: 1,
        title: 'The Trend',
        fields: [
          { key: 'trend', label: 'Current Trend / Format', placeholder: 'e.g. POV videos, Things I wish I knew, Day in my life', type: 'text' as const },
          { key: 'niche', label: 'Your Niche', placeholder: 'e.g. Food, Finance, Beauty, Fitness, Business', type: 'text' as const },
        ],
      },
      {
        step: 2,
        title: 'Your Angle',
        fields: [
          { key: 'hook', label: 'Your Hook Idea', placeholder: 'e.g. POV: You finally quit your 9-5', type: 'text' as const },
          { key: 'message', label: 'Core Message / Value', placeholder: 'e.g. You can earn online without experience', type: 'textarea' as const },
        ],
      },
      {
        step: 3,
        title: 'Platform & Style',
        fields: [
          { key: 'platform', label: 'Platform', placeholder: '', type: 'select' as const, options: ['TikTok', 'Instagram Reels', 'YouTube Shorts', 'Facebook Reels'] },
          { key: 'duration', label: 'Duration', placeholder: '', type: 'select' as const, options: ['7-15 seconds', '15-30 seconds', '30-60 seconds'] },
        ],
      },
    ],
    promptTemplate: (v: Record<string, string>) =>
      `Create a ${v.duration} viral ${v.trend} video script for ${v.platform} in the ${v.niche} niche.\n\nHook: ${v.hook}\nCore message: ${v.message}\n\nWrite a complete viral short video script with:\n- Opening hook (exact words, first 2 seconds)\n- Fast-paced middle content (punchy, no fluff)\n- Satisfying payoff/reveal\n- Comment-bait ending (make them want to respond)\n- Suggested trending audio style\n- On-screen text overlays\n\nOptimize for watch-time retention. Use Taglish. Make it shareable.`,
  },
]

export const MASTERCLASS_PRICE = 699
export const MASTERCLASS_CURRENCY = 'PHP'

export async function getMasterclassPrice(): Promise<number> {
  try {
    const { getSettings } = await import('@/lib/admin/store')
    const settings = await getSettings()
    const parsed = parseInt(settings.masterclassPrice, 10)
    if (!isNaN(parsed) && parsed > 0) return parsed
  } catch {}
  return MASTERCLASS_PRICE
}
