/* =========================================================
   Shubham Bhavar — case studies (the text behind each project)

   One entry per project id in script.js. portal.js draws them.
   Title, description, tags, links and screenshots stay in
   script.js, so nothing is written twice.

   Every line comes from the project's README or its code. A project
   leaves a field out when there is nothing true to put in it.

     overview    what it is
     problem     what makes it hard
     solution    what I built
     features    [name, what it does]
     flow        the architecture, from the visitor down:
                 { name, what, parts, key } (key marks the step
                 that matters most, with the reason in `key`)
     challenges  [what could go wrong, what the code does]
     decisions   [the choice, why]
     limits      what it does not do
     source      where these facts can be checked
   ========================================================= */

export const STUDIES = {
  giftgenius: {
    overview:
      "GiftGenius is a gift store: a React storefront, a Spring Boot API and a MySQL database. It covers the whole path, from finding an idea to following the order, and it also has pages for sellers and for the store admin.",
    problem:
      "Shopping for a gift starts without a product name. You know the person, the occasion and the budget. Behind that, a store has to stay correct when two people want the last item, or when a payment is confirmed twice.",
    solution:
      "A short quiz turns those three things into ranked suggestions, each with its reason. The server owns every rule about price, stock and payment, so the browser can never decide what something costs.",
    features: [
      ["Gift finder", "A quiz that returns ranked gifts, a reason for each and a message for the card."],
      ["Search and filters", "By category, occasion and price, with sorting."],
      ["Personal gifts", "An engraved name and a card message on the product page."],
      ["Cart without an account", "A guest cart and wishlist that join the account at sign-in."],
      ["Orders", "Checkout with coupons, order history, tracking and cancellation until dispatch."],
      ["Sellers and admin", "Stores and their products are reviewed by an admin before they are listed."],
    ],
    flow: [
      { name: "Storefront", what: "Pages, cart and quiz. It sends product ids and quantities, never prices.", parts: ["React 19", "Vite", "React Router", "TanStack Query"] },
      { name: "API", what: "Checks who is asking and what their role allows.", parts: ["Java 21", "Spring Boot 4", "Spring Security", "JWT"] },
      { name: "Store rules", what: "Prices, coupons, stock and order status are worked out here.", parts: ["Services", "Spring Data JPA"], key: "The only place that decides a price" },
      { name: "Data", what: "Versioned schema. The database itself refuses to list a product that is not approved.", parts: ["MySQL 8", "Flyway"] },
      { name: "Outside services", what: "Gift advice, payments and email. The store keeps working when one is down.", parts: ["Google Gemini", "Razorpay", "SMTP"] },
    ],
    challenges: [
      ["Two shoppers, one last item", "Stock is reserved with a single conditional update in the database, so only one of them can get it."],
      ["The same payment confirmed twice", "The browser and the payment webhook can arrive together. Both lock the order first, so it is confirmed once."],
      ["A model that invents products", "Plain rules pick up to 12 gifts that are in stock and in budget. The model only ranks those, and any id it makes up is dropped. If it fails, the rules answer alone."],
    ],
    decisions: [
      ["Prices only on the server", "A changed request in the browser cannot change what an order costs."],
      ["Short access token, rotating refresh token", "The access token lives in memory for 15 minutes. The refresh token sits in a cookie that scripts cannot read."],
      ["No database lock during a payment call", "Checkout reserves, saves, and only then calls the payment service. A slow service cannot block other shoppers."],
    ],
    limits:
      "The products, prices and ratings are sample data. Payments are tested against a stand-in server, not with live money, and the app does not pay sellers out.",
    source: "The README and code on GitHub",
  },

  "geni-ai": {
    overview:
      "GENI AI is a study assistant that runs on my own Windows laptop. It opens in the browser, but the server, the notes and the language model are all on the same machine.",
    problem:
      "An assistant that can open apps, edit files and use Git is useful and risky for the same reason. It needs clear limits on what it may do alone, and my notes should not have to leave the laptop.",
    solution:
      "Reading is automatic. Anything that changes a file or a repository waits for my approval. Plain code works out what I am asking for, and a small local model helps when it is switched on.",
    features: [
      ["Study modes", "Explain, debug, data structures and quiz modes in one chat."],
      ["Tasks and reminders", "Quick add in plain language, with filters and a weekly summary."],
      ["Approved apps and sites", "Only the ones on my list open, with one click."],
      ["System health", "Battery, memory and free disk space at a glance."],
      ["Emergency stop", "Cancels running tasks and stays stopped until I resume it."],
    ],
    flow: [
      { name: "Dashboard", what: "Chat, study modes, tasks and settings. Nothing is loaded from outside.", parts: ["HTML", "CSS", "JavaScript"] },
      { name: "Local server", what: "Listens on this laptop only and rejects requests that come from other sites.", parts: ["Python", "Flask", "127.0.0.1"] },
      { name: "Understanding", what: "Fixed rules recognise the request. The local model is optional.", parts: ["Intent rules", "Ollama"] },
      { name: "Approval", what: "Read-only actions pass. Changes wait for me. Unknown actions are refused.", parts: ["Three levels"], key: "Nothing is changed without passing here" },
      { name: "Tools and memory", what: "Files inside allowed folders, Git, tasks, notes and a log of every action.", parts: ["SQLite", "Git"] },
    ],
    challenges: [
      ["An action that changes after I approve it", "Each approval is tied to a fingerprint of the exact action, works once and expires after five minutes."],
      ["Other web pages calling a local server", "The server checks where a request comes from and asks for a session token before any change."],
      ["Mistakes while editing files", "A copy is saved before every edit, so a file can be restored."],
    ],
    decisions: [
      ["Refuse by default", "An action that is not on the list is denied, instead of guessing that it is safe."],
      ["Works without a model", "The main features use plain code, so the assistant still answers when Ollama is off."],
    ],
    limits: "It is made for one person on one Windows laptop. The source code is private for now.",
    source: "The project's own documentation and code",
  },

  "scamshield-ai": {
    overview:
      "ScamShield AI checks a link, an advert or a text message and answers with a score from 0 to 100, the reasons behind it and, for a high threat, a complaint that is ready to send.",
    problem:
      "Scam messages work because they are rushed: an account is blocked, an offer ends tonight. A plain yes or no does not help much. People need to see what is wrong, quickly and in simple words.",
    solution:
      "The checker looks at the address, the page, what others say about the site and the wording. Each finding moves the score and is listed, so the result explains itself.",
    features: [
      ["Links and adverts", "Paste an address and the page behind it is read and checked."],
      ["Messages", "Paste an SMS or advert text to look for pressure and scam phrases."],
      ["Score with reasons", "0 to 100, with the warning signs that caused it."],
      ["Complaint draft", "For a high threat, a letter to the cyber crime cell with the findings filled in."],
      ["Share a warning", "Send the result to family and friends on WhatsApp."],
    ],
    flow: [
      { name: "Input", what: "A link, an advert or a message.", parts: ["HTML", "JavaScript"] },
      { name: "Collect", what: "Read the live page, then search for reports about the site.", parts: ["Anakin Wire", "Anakin Search"] },
      { name: "Read", what: "A model looks for fraud patterns and answers in a fixed format.", parts: ["Wire AI"] },
      { name: "Score", what: "Starts at 100. Every warning sign takes points away.", parts: ["Python", "Flask"], key: "Plain code sets the score, not the model" },
      { name: "Answer", what: "The verdict, the reasons and the complaint draft.", parts: ["Dark and light theme"] },
    ],
    challenges: [
      ["A service that does not answer", "Every outside call has a time limit. When one fails, the check goes on with what it has."],
      ["No answer from the model", "Built-in rules take over: urgent wording, brand names next to words like “verify”, and known scam phrases."],
      ["Hidden destinations", "Short links, bare IP addresses, unusual domain endings and missing HTTPS each count against a link."],
    ],
    decisions: [
      ["Show the reasons", "Someone who sees why a message is a scam can spot the next one alone."],
      ["Complaint only for a high threat", "A draft is written below 35 points, so a doubtful result does not lead to a false report."],
    ],
    limits: "It is a first check, not professional security advice. There is no hosted demo at the moment.",
    source: "The README and code on GitHub",
  },

  "buy-or-wait": {
    overview:
      "An agent for HackerRank Orchestrate, September 2026. For each of 250 requests it answers one question: can this person afford this, and how should they pay?",
    problem:
      "The sums are the easy part. The data is not clean: 16 amounts exist only inside pictures, 215 messages in English and Indonesian change or cancel events, and the end of a salary can be hidden in a few words of text.",
    solution:
      "The language model reads what is unclear and picks from fixed answers. Python does everything with a number in it: balances, currency, the 90-day forecast, the payment plan and the final check.",
    features: [
      ["90-day forecast", "One balance for each day, which must never fall below the amount the person wants to keep."],
      ["Four kinds of answer", "Pay now, pay in parts, use an offered plan, or wait until a given date."],
      ["Messages and pictures", "Messages are sorted into fixed types. One amount is read from each picture and then checked by hand."],
      ["Runs offline", "Saved answers let the whole run repeat without calling the model."],
    ],
    flow: [
      { name: "Load", what: "Join each person's profile, events, messages and pictures.", parts: ["CSV", "PNG"] },
      { name: "Read the evidence", what: "Income, messages and pictures become fixed facts.", parts: ["Language model", "Word list"], key: "The model reads evidence here and never decides an amount" },
      { name: "Rebuild the balance", what: "Drop failed and double records, convert currency, project regular payments.", parts: ["Python"] },
      { name: "Solve", what: "Find the safe amount, the first safe date and the best allowed plan.", parts: ["Python"] },
      { name: "Explain", what: "Write the reason around numbers that are already decided.", parts: ["Fact sheet"] },
      { name: "Validate", what: "Check every row and run the plan once more. A wrong row is repaired by code.", parts: ["Python"] },
    ],
    challenges: [
      ["A salary that quietly stopped", "One record said “Final employer payroll” and nothing else marked the end. The code now reads the meaning of all 39 income descriptions."],
      ["The right number in a picture", "A payslip shows several totals. The description of the event says which line is wanted, not the biggest number."],
      ["Instructions hidden in a message", "Messages are treated as data. The model can only choose from a fixed list, so a hidden order has no way through."],
    ],
    decisions: [
      ["No amounts from the model", "A sum is either right or has a bug that a test can find. A model can be wrong without anyone noticing."],
      ["The safer reading wins", "When two records disagree and nothing settles it, the careful answer is used."],
      ["Only the standard library", "No framework, so each step can be read and tested on its own."],
    ],
    limits:
      "On the 25 labelled samples the payment method was always right. The exact safe amount is the weak part: it matched on 4 of them.",
    source: "The README and evaluation notes on GitHub",
  },

  "axon-ai": {
    overview:
      "A landing page for an AI automation platform, built to the brief of Frontend Battle 2026. The product is fictional. The work is the page itself.",
    problem:
      "The brief asked for prices in several currencies and billing periods without fixed values in the page, and for a feature grid that turns into an accordion on a phone without losing the visitor's place.",
    solution:
      "All prices and texts sit in one data file. Small React hooks work out what to show, and the components only draw it.",
    features: [
      ["Pricing", "Three plans in rupees, dollars and euros, monthly or yearly."],
      ["Features", "A grid on wide screens and an accordion on phones."],
      ["One set of styles", "Colours, spacing and type come from shared CSS variables."],
    ],
    flow: [
      { name: "Data", what: "Prices, regional factors, plans and feature texts.", parts: ["data/index.js"], key: "One source for every price and text" },
      { name: "Hooks", what: "Work out prices, the open feature and the screen size.", parts: ["usePricing", "useBentoAccordion", "useBreakpoint"] },
      { name: "Components", what: "Navigation, hero, features, pricing and footer.", parts: ["React 18"] },
      { name: "Styles", what: "Shared variables, then one file per component.", parts: ["CSS variables", "Vite"] },
    ],
    challenges: [
      ["Keeping the open feature on resize", "Grid and accordion share one active item, so the feature someone was looking at stays open when the layout changes."],
      ["Prices that look right in every country", "The browser's own number formatting sets the separators for each currency."],
    ],
    decisions: [
      ["Prices are calculated", "Base price, regional factor and the 20% yearly discount give the final price. Changing one value updates every plan."],
      ["State stays in the hook", "Switching currency updates the pricing section and leaves the rest of the page alone."],
    ],
    source: "The README and code on GitHub",
  },

  portfolio: {
    overview:
      "This site. It began as a plain page in week 1 of my SkillMe internship and grew with every weekly task.",
    problem:
      "A portfolio should show how I work, not only list projects. It also has to open quickly on a phone, work with a keyboard and stay readable with animation switched off.",
    solution:
      "Plain HTML, CSS and JavaScript with no framework and no build step. The content comes first, and motion is added on top where the browser supports it.",
    features: [
      ["Live GitHub repositories", "Loaded from the GitHub API, with a saved list for when it does not answer."],
      ["Role check", "Paste a job description and see which skills are proven here. It runs in the browser and sends nothing."],
      ["Terminal", "A small command line on the desk, for people who like to type."],
      ["Two themes", "Dark and light, remembered for the next visit."],
    ],
    flow: [
      { name: "Page", what: "All the text, readable without styles.", parts: ["HTML"] },
      { name: "Content", what: "Projects, filters, repositories, theme and the contact form.", parts: ["script.js"], key: "A new project is one more object in a list" },
      { name: "Interaction", what: "The desk, the terminal and the role check.", parts: ["interactive.js"] },
      { name: "Motion", what: "Reveals, transitions and these case studies.", parts: ["motion.js", "cinema.js", "portal.js"] },
      { name: "Daily update", what: "A scheduled job refreshes the GitHub and coding numbers.", parts: ["GitHub Actions", "JSON"] },
    ],
    challenges: [
      ["GitHub's request limit", "Visitors share about 60 requests an hour per network. When that runs out, the page says so and shows the saved list."],
      ["Motion that must not get in the way", "Every effect has a still version for people who ask for reduced motion."],
    ],
    decisions: [
      ["No animation library", "Page transitions and scroll effects use what the browser already has, so there is less to download."],
      ["Text from outside is never trusted", "Anything from the GitHub API is escaped before it reaches the page."],
    ],
    source: "The code on GitHub",
  },

  dsa: {
    overview:
      "My record of practice in data structures and algorithms. Solutions are in Java, with separate practice programs in C++.",
    problem:
      "A solved problem is easy to forget. Without a record it is also hard to see which topics need more work.",
    solution:
      "Every solution goes into a public repository, sorted by difficulty, so I can come back to it and anyone can read how I solved it.",
    features: [
      ["Sorted by difficulty", "324 easy, 270 medium and 63 hard solutions in Java, counted on 1 January 2027."],
      ["Three repositories", "LeetCode in Java, HackerRank in Java and C++ practice programs."],
    ],
    challenges: [
      ["First Missing Positive, without extra memory", "The obvious answer uses a second list. Mine puts each number in its own place inside the same row: 1 first, 2 second, and so on."],
      ["Then reading the answer", "The first place that holds the wrong number shows what is missing. The row is walked a fixed number of times, so the work grows in step with its length."],
    ],
    decisions: [
      ["Java first", "It is also the language of my backend work, so the practice carries over."],
      ["Public from the start", "The commits show steady work, not only the final count."],
    ],
    source: "My solution repositories on GitHub",
  },
};
