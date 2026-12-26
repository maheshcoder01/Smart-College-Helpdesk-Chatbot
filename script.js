/* =========================================================
   Smart College Helpdesk Chatbot - JavaScript Engine
   100% Offline Rule-Based NLP + Web Audio + Smooth UI
   ========================================================= */

(() => {
  "use strict";

  // DOM References
  const chatMessages = document.getElementById("chatMessages");
  const chatForm = document.getElementById("chatForm");
  const userInput = document.getElementById("userInput");
  const quickReplies = document.getElementById("quickReplies");
  const darkModeBtn = document.getElementById("darkModeBtn");
  const clearChatBtn = document.getElementById("clearChatBtn");
  const soundToggleBtn = document.getElementById("soundToggleBtn");
  const botStatus = document.getElementById("botStatus");

  // App State
  let isSoundEnabled = true;
  let isTyping = false;
  let audioCtx = null;
  let replyTimer = null;

  // Exact fallback message
  const FALLBACK_REPLY =
    "Sorry, I didn't understand. Please ask about Admission, Fees, Courses or Placement.";

  // Mini inline SVG avatar for bot message bubbles (works offline)
  const MINI_BOT_AVATAR = `
    <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <rect width="64" height="64" rx="32" fill="#2563EB"/>
      <path d="M32 13L11 22.5L32 32L53 22.5L32 13Z" fill="#FFFFFF"/>
      <rect x="19" y="29" width="26" height="20" rx="8" fill="#E0F2FE"/>
      <circle cx="27" cy="38.5" r="2.6" fill="#0F172A"/>
      <circle cx="37" cy="38.5" r="2.6" fill="#0F172A"/>
      <path d="M27.5 43.2C28.8 44.8 30.3 45.4 32 45.4C33.7 45.4 35.2 44.8 36.5 43.2" stroke="#0284C7" stroke-width="2" stroke-linecap="round"/>
    </svg>
  `;

  // Double-tick read icon for user messages
  const READ_TICK_SVG = `
    <svg class="read-tick" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <polyline points="2 13 6.5 17.5 15 8"></polyline>
      <polyline points="9 13 13.5 17.5 22 8"></polyline>
    </svg>
  `;

  // Rule-Based Knowledge Base
  const KNOWLEDGE_BASE = [
    {
      intent: "greeting",
      phrases: ["good morning", "good afternoon", "good evening", "how are you", "what can you do"],
      keywords: ["hello", "hi", "hey", "hii", "hiii", "namaste", "greetings", "hola", "start"],
      priority: 1,
      response: `
        <div class="msg-title">👋 Hello! Welcome to College Assistant</div>
        <p>I'm happy to help you today! You can ask me about:</p>
        <ul>
          <li><strong>Admission</strong> process & eligibility</li>
          <li><strong>Fees</strong> structure & payment options</li>
          <li><strong>Courses</strong> offered & duration</li>
          <li><strong>Exam Dates</strong>, <strong>Results</strong> & <strong>Placements</strong></li>
          <li><strong>Hostel</strong>, <strong>Library</strong>, <strong>Scholarships</strong> & <strong>Contact</strong></li>
        </ul>
      `
    },
    {
      intent: "admission",
      phrases: ["how to apply", "admission process", "admission form", "admission date", "last date", "eligibility criteria", "how to join", "entrance exam"],
      keywords: ["admission", "admissions", "apply", "enroll", "enrollment", "eligibility", "eligible", "criteria", "entrance", "register", "registration", "intake", "join"],
      priority: 3,
      response: `
        <div class="msg-title">🎓 Admission Information (2026–27)</div>
        <ul>
          <li><strong>Eligibility:</strong> Minimum 50% in 10+2 (45% for reserved categories) for UG courses; graduation with 50% for PG courses.</li>
          <li><strong>Application Mode:</strong> Online via the college portal or offline at the Admission Cell.</li>
          <li><strong>Required Documents:</strong> 10th & 12th marksheets, ID proof, passport photos, and entrance scorecard (if applicable).</li>
          <li><strong>Deadline:</strong> Applications close on <strong>30th July 2026</strong>.</li>
        </ul>
        <p>Visit the Admission Office (Block A, Ground Floor) for counseling support.</p>
      `
    },
    {
      intent: "fees",
      phrases: ["fee structure", "tuition fee", "semester fee", "annual fee", "total cost", "how much fees", "pay fees", "payment mode"],
      keywords: ["fees", "fee", "tuition", "cost", "payment", "pay", "installment", "installments", "price", "structure", "charges"],
      priority: 3,
      response: `
        <div class="msg-title">💰 Fee Structure Overview</div>
        <ul>
          <li><strong>B.Tech / B.E:</strong> ₹85,000 per year</li>
          <li><strong>BCA / B.Sc (CS):</strong> ₹45,000 per year</li>
          <li><strong>BBA / B.Com:</strong> ₹40,000 per year</li>
          <li><strong>MCA / M.Tech:</strong> ₹70,000 per year</li>
          <li><strong>MBA:</strong> ₹95,000 per year</li>
        </ul>
        <p><strong>Payment Options:</strong> Semester installments, UPI, Net Banking, Card, or DD. Merit scholarships up to 50% are also available!</p>
      `
    },
    {
      intent: "courses",
      phrases: ["courses offered", "available courses", "degree programs", "which branches", "list of courses", "ug courses", "pg courses"],
      keywords: ["courses", "course", "program", "programs", "degree", "branch", "branches", "btech", "bca", "bba", "mba", "mca", "bsc", "mtech", "bcom", "department", "stream", "streams"],
      priority: 3,
      response: `
        <div class="msg-title">📚 Courses Offered</div>
        <p><strong>Undergraduate (UG) Programs:</strong></p>
        <ul>
          <li>B.Tech (CSE, AI & ML, IT, ECE, Mechanical) — 4 Years</li>
          <li>BCA & B.Sc Computer Science — 3 Years</li>
          <li>BBA & B.Com (Honors) — 3 Years</li>
        </ul>
        <p><strong>Postgraduate (PG) Programs:</strong></p>
        <ul>
          <li>MCA, MBA & M.Tech (CSE / Data Science) — 2 Years</li>
        </ul>
      `
    },
    {
      intent: "exam",
      phrases: ["exam date", "exam schedule", "exam timetable", "time table", "mid sem", "end sem", "semester exam", "admit card", "hall ticket", "when are exams"],
      keywords: ["exam", "exams", "examination", "timetable", "date", "dates", "test", "tests", "midsem", "endsem", "viva", "practical", "hallticket"],
      priority: 4,
      response: `
        <div class="msg-title">📝 Examination Schedule</div>
        <ul>
          <li><strong>Mid-Semester Exams:</strong> 15th – 22nd October 2026</li>
          <li><strong>Practical & Viva:</strong> 18th – 26th November 2026</li>
          <li><strong>End-Semester Exams:</strong> 2nd – 18th December 2026</li>
          <li><strong>Hall Ticket:</strong> Available 7 days before exams on the Student Portal (75% attendance required).</li>
        </ul>
      `
    },
    {
      intent: "result",
      phrases: ["exam result", "semester result", "check marks", "grade card", "mark sheet", "how to check result", "when result"],
      keywords: ["result", "results", "marks", "grade", "grades", "cgpa", "sgpa", "score", "scorecard", "marksheet", "pass", "backlog", "revaluation"],
      priority: 4,
      response: `
        <div class="msg-title">📊 Results & Grade Cards</div>
        <ul>
          <li><strong>Declaration:</strong> Results are published within <strong>30 days</strong> of the final exam.</li>
          <li><strong>How to Check:</strong> Log in to the Student Portal using your Roll Number & Date of Birth.</li>
          <li><strong>Revaluation:</strong> Apply online within 10 days of result declaration.</li>
        </ul>
        <p>For marksheet corrections, please contact the Examination Cell (Block B, Room 104).</p>
      `
    },
    {
      intent: "placement",
      phrases: ["placement cell", "highest package", "average package", "top recruiters", "job opportunities", "campus placement", "placement record"],
      keywords: ["placement", "placements", "job", "jobs", "package", "salary", "ctc", "recruiter", "recruiters", "company", "companies", "internship", "internships", "career", "hiring"],
      priority: 3,
      response: `
        <div class="msg-title">💼 Placement Highlights</div>
        <ul>
          <li><strong>Placement Rate:</strong> 92% of eligible students placed (2025–26)</li>
          <li><strong>Highest Package:</strong> ₹18.5 LPA</li>
          <li><strong>Average Package:</strong> ₹6.2 LPA</li>
          <li><strong>Top Recruiters:</strong> IBM, TCS, Infosys, Wipro, Accenture, Capgemini, Deloitte & HCL</li>
        </ul>
        <p>Our Training & Placement Cell provides mock interviews, aptitude coaching, and resume workshops every semester.</p>
      `
    },
    {
      intent: "hostel",
      phrases: ["hostel fees", "hostel facilities", "hostel room", "boys hostel", "girls hostel", "mess food", "hostel accommodation"],
      keywords: ["hostel", "hostels", "room", "rooms", "mess", "food", "accommodation", "dorm", "boarding", "warden", "wifi", "pg"],
      priority: 3,
      response: `
        <div class="msg-title">🏠 Hostel & Mess Facilities</div>
        <ul>
          <li><strong>Hostels:</strong> Separate secure campuses for Boys & Girls with 24×7 security and CCTV.</li>
          <li><strong>Room Options:</strong> AC & Non-AC (Single, Double, and Triple sharing).</li>
          <li><strong>Hostel Fee:</strong> Starting from ₹55,000 / year (including nutritious mess meals).</li>
          <li><strong>Amenities:</strong> High-speed Wi-Fi, laundry, study hall, gym, and medical room.</li>
        </ul>
      `
    },
    {
      intent: "library",
      phrases: ["library timing", "central library", "digital library", "borrow books", "issue book", "reading room"],
      keywords: ["library", "book", "books", "journal", "journals", "ebooks", "borrow", "reading", "librarian", "study"],
      priority: 3,
      response: `
        <div class="msg-title">📖 Central Library</div>
        <ul>
          <li><strong>Collection:</strong> 45,000+ textbooks, reference volumes, journals & e-books.</li>
          <li><strong>Timings:</strong> Mon–Sat, 8:30 AM – 8:00 PM (Extended till 10:00 PM during exams).</li>
          <li><strong>Borrowing Limit:</strong> Up to 4 books for 14 days using your Student ID Card.</li>
          <li><strong>Facilities:</strong> Quiet reading zone, computer lab, and IEEE / digital journal access.</li>
        </ul>
      `
    },
    {
      intent: "scholarship",
      phrases: ["financial aid", "fee waiver", "merit scholarship", "scholarship apply", "how to get scholarship", "education loan"],
      keywords: ["scholarship", "scholarships", "stipend", "waiver", "discount", "merit", "grant", "aid", "concession", "loan"],
      priority: 3,
      response: `
        <div class="msg-title">🏆 Scholarships & Financial Aid</div>
        <ul>
          <li><strong>Merit Scholarship:</strong> Up to 50% tuition waiver for students scoring 90%+ in qualifying exams.</li>
          <li><strong>Sports & Cultural Quota:</strong> Up to 25% fee concession for state/national achievers.</li>
          <li><strong>Government Schemes:</strong> Full support for National Scholarship Portal (NSP) & state scholarships.</li>
          <li><strong>Need-Based Aid:</strong> Special financial assistance for deserving families.</li>
        </ul>
      `
    },
    {
      intent: "timing",
      phrases: ["college timing", "office hours", "opening hours", "working days", "college time", "what time", "open time", "close time"],
      keywords: ["timing", "timings", "time", "hours", "open", "close", "closed", "schedule", "monday", "saturday", "sunday", "holiday", "office"],
      priority: 3,
      response: `
        <div class="msg-title">🕒 College Timings</div>
        <ul>
          <li><strong>Academic Hours:</strong> Mon – Fri, 9:00 AM – 4:30 PM</li>
          <li><strong>Admin / Fee Office:</strong> Mon – Sat, 9:30 AM – 4:00 PM</li>
          <li><strong>Library:</strong> Mon – Sat, 8:30 AM – 8:00 PM</li>
          <li><strong>Weekly Off:</strong> Sundays & declared public holidays</li>
        </ul>
      `
    },
    {
      intent: "contact",
      phrases: ["contact details", "phone number", "email address", "how to reach", "college address", "help desk", "call college"],
      keywords: ["contact", "phone", "number", "call", "email", "mail", "address", "location", "map", "helpline", "website", "reach", "support"],
      priority: 3,
      response: `
        <div class="msg-title">📞 Contact Details</div>
        <ul>
          <li><strong>Phone:</strong> +91 1800-123-4567 (Toll-Free)</li>
          <li><strong>Email:</strong> helpdesk@smartcollege.edu.in</li>
          <li><strong>Website:</strong> www.smartcollege.edu.in</li>
          <li><strong>Address:</strong> Knowledge Park Campus, Sector 62, Main Road</li>
          <li><strong>Helpdesk Hours:</strong> Mon – Sat, 9:00 AM – 5:00 PM</li>
        </ul>
      `
    },
    {
      intent: "thanks",
      phrases: ["thank you", "thanks a lot", "very helpful", "appreciate it", "much appreciated"],
      keywords: ["thank", "thanks", "thankyou", "thx", "ty", "awesome", "great", "nice", "helpful", "super"],
      priority: 2,
      response: `
        <p>You're very welcome! 😊 Glad I could help. Feel free to ask if you have any more questions about Admissions, Fees, Courses, or Placements!</p>
      `
    },
    {
      intent: "bye",
      phrases: ["see you", "good night", "have a nice day", "talk later", "bye bye"],
      keywords: ["bye", "goodbye", "exit", "quit", "cya", "farewell", "later"],
      priority: 2,
      response: `
        <p>Goodbye! 👋 Wishing you all the best for your academic journey. Feel free to come back anytime you need help!</p>
      `
    }
  ];

  // Utility: Format current time (e.g., "06:30 PM")
  function getFormattedTime() {
    return new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit"
    });
  }

  // Utility: Escape user HTML to prevent XSS
  function escapeHTML(str) {
    const div = document.createElement("div");
    div.textContent = str;
    return div.innerHTML;
  }

  // Utility: Smooth scroll to bottom
  function scrollToBottom() {
    requestAnimationFrame(() => {
      chatMessages.scrollTo({
        top: chatMessages.scrollHeight,
        behavior: "smooth"
      });
    });
  }

  // Web Audio API: Lightweight offline notification sounds
  function initAudioContext() {
    if (!audioCtx) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (AudioContextClass) {
        audioCtx = new AudioContextClass();
      }
    }
    if (audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }
  }

  function playMessageSound(type) {
    if (!isSoundEnabled) return;
    try {
      initAudioContext();
      if (!audioCtx) return;

      const now = audioCtx.currentTime;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();

      osc.connect(gain);
      gain.connect(audioCtx.destination);

      if (type === "send") {
        // Crisp upward pop
        osc.type = "sine";
        osc.frequency.setValueAtTime(520, now);
        osc.frequency.exponentialRampToValueAtTime(760, now + 0.08);
        gain.gain.setValueAtTime(0.055, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
        osc.start(now);
        osc.stop(now + 0.12);
      } else {
        // Gentle two-note chime
        osc.type = "sine";
        osc.frequency.setValueAtTime(660, now);
        osc.frequency.setValueAtTime(880, now + 0.075);
        gain.gain.setValueAtTime(0.05, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
        osc.start(now);
        osc.stop(now + 0.23);
      }
    } catch {
      // Silently ignore audio errors on restricted devices
    }
  }

  // Smart Rule-Based Matching Engine
  function normalizeInput(text) {
    return text
      .toLowerCase()
      .replace(/[^\w\s]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function getBotReply(rawMessage) {
    const cleaned = normalizeInput(rawMessage);
    if (!cleaned) return FALLBACK_REPLY;

    const words = cleaned.split(" ");
    let bestMatch = null;
    let bestScore = 0;

    for (const item of KNOWLEDGE_BASE) {
      let score = 0;

      // Exact phrase matches carry higher weight
      for (const phrase of item.phrases) {
        if (cleaned.includes(phrase)) {
          score += 5 + item.priority;
        }
      }

      // Whole-word keyword matches avoid false positives (e.g. "hi" in "scholarship")
      for (const kw of item.keywords) {
        if (words.includes(kw)) {
          score += 3 + item.priority;
        }
      }

      if (score > bestScore) {
        bestScore = score;
        bestMatch = item;
      }
    }

    return bestMatch ? bestMatch.response : FALLBACK_REPLY;
  }

  // Append a message bubble to chat area
  function appendMessage(content, sender, { playSound = false } = {}) {
    const row = document.createElement("div");
    row.className = `message-row ${sender}`;

    const time = getFormattedTime();

    if (sender === "bot") {
      row.innerHTML = `
        <div class="mini-avatar">${MINI_BOT_AVATAR}</div>
        <div class="bubble">
          <div class="bubble-content">${content}</div>
          <div class="bubble-meta">
            <span>${time}</span>
          </div>
        </div>
      `;
    } else {
      row.innerHTML = `
        <div class="bubble">
          <div class="bubble-content">${escapeHTML(content)}</div>
          <div class="bubble-meta">
            <span>${time}</span>
            ${READ_TICK_SVG}
          </div>
        </div>
      `;
    }

    chatMessages.appendChild(row);
    scrollToBottom();

    if (playSound) {
      playMessageSound(sender === "user" ? "send" : "receive");
    }
  }

  // Show / Hide Typing Indicator
  function showTypingIndicator() {
    if (document.getElementById("typingIndicator")) return;

    const row = document.createElement("div");
    row.id = "typingIndicator";
    row.className = "message-row bot";
    row.setAttribute("aria-label", "College Assistant is typing");
    row.innerHTML = `
      <div class="mini-avatar">${MINI_BOT_AVATAR}</div>
      <div class="bubble typing-bubble">
        <span class="typing-dot"></span>
        <span class="typing-dot"></span>
        <span class="typing-dot"></span>
      </div>
    `;

    chatMessages.appendChild(row);
    botStatus.innerHTML = `<span class="status-typing">typing...</span>`;
    scrollToBottom();
  }

  function removeTypingIndicator() {
    const indicator = document.getElementById("typingIndicator");
    if (indicator) indicator.remove();
    botStatus.innerHTML = `
      <span class="status-text">Online</span>
      <span class="status-divider" aria-hidden="true">•</span>
      <span class="status-sub">Smart Helpdesk</span>
    `;
  }

  // Send User Message & Trigger Bot Reply
  function handleSendMessage(rawText) {
    const message = rawText.trim();
    if (!message || isTyping) return;

    userInput.value = "";
    appendMessage(message, "user", { playSound: true });

    isTyping = true;
    showTypingIndicator();

    const reply = getBotReply(message);
    const delay = Math.min(1000, Math.max(550, 480 + message.length * 10));

    replyTimer = setTimeout(() => {
      removeTypingIndicator();
      appendMessage(reply, "bot", { playSound: true });
      isTyping = false;
      replyTimer = null;
    }, delay);
  }

  // Welcome Message
  function showWelcomeMessage() {
    const welcomeHTML = `
      <div class="msg-title">👋 Welcome to Smart College Helpdesk!</div>
      <p>Hi! I'm your virtual <strong>College Assistant</strong>. I work 100% offline to answer your questions instantly.</p>
      <p>Ask me anything about <strong>Admission, Fees, Courses, Exam Dates, Results, Placement, Hostel, Library, Scholarships, Timings</strong>, or tap a quick button below!</p>
    `;
    appendMessage(welcomeHTML, "bot", { playSound: false });
  }

  // Clear Chat
  function clearChat() {
    if (replyTimer) {
      clearTimeout(replyTimer);
      replyTimer = null;
    }
    isTyping = false;
    removeTypingIndicator();

    chatMessages.innerHTML = `
      <div class="date-separator" aria-hidden="true">
        <span>Today</span>
      </div>
    `;
    showWelcomeMessage();
    userInput.focus();
  }

  // Dark Mode Toggle (with localStorage persistence)
  function applyTheme(theme) {
    const isDark = theme === "dark";
    document.documentElement.setAttribute("data-theme", theme);
    darkModeBtn.setAttribute("aria-pressed", String(isDark));
    try {
      localStorage.setItem("college-chatbot-theme", theme);
    } catch {
      // Ignore storage errors in private mode
    }
  }

  function initTheme() {
    let saved = null;
    try {
      saved = localStorage.getItem("college-chatbot-theme");
    } catch {
      saved = null;
    }

    if (saved === "dark" || saved === "light") {
      applyTheme(saved);
    } else if (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches) {
      applyTheme("dark");
    } else {
      applyTheme("light");
    }
  }

  // Event Listeners
  chatForm.addEventListener("submit", (e) => {
    e.preventDefault();
    handleSendMessage(userInput.value);
  });

  quickReplies.addEventListener("click", (e) => {
    const btn = e.target.closest(".quick-btn");
    if (!btn) return;
    const query = btn.getAttribute("data-query");
    if (query) {
      handleSendMessage(query);
    }
  });

  darkModeBtn.addEventListener("click", () => {
    const current = document.documentElement.getAttribute("data-theme");
    applyTheme(current === "dark" ? "light" : "dark");
  });

  clearChatBtn.addEventListener("click", clearChat);

  soundToggleBtn.addEventListener("click", () => {
    isSoundEnabled = !isSoundEnabled;
    soundToggleBtn.setAttribute("aria-pressed", String(isSoundEnabled));
    soundToggleBtn.title = isSoundEnabled ? "Sound On" : "Sound Off";
    if (isSoundEnabled) playMessageSound("send");
  });

  // Boot App
  initTheme();
  showWelcomeMessage();
})();
