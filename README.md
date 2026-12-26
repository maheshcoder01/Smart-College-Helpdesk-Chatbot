# Smart College Helpdesk Chatbot

An interactive, mobile-responsive **Smart College Helpdesk Chatbot** (**Mahesh Assistant**) built for **Bharat Ratna Indira Gandhi College of Engineering, Solapur** using only **HTML, CSS, and JavaScript**. Designed as an interview portfolio project, it works **100% offline** with no API keys required—using a clean, weighted rule-based NLP matching engine to answer common student and parent inquiries instantly.

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat-square&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat-square&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat-square&logo=javascript&logoColor=black)
![Offline Ready](https://img.shields.io/badge/Offline-Ready-22C55E?style=flat-square)

---

## Features

- **Modern Chat UI:** Clean, WhatsApp/ChatGPT-inspired interface with full mobile responsiveness (`100dvh`).
- **Assistant Header:** Embedded vector bot avatar, **Mahesh Assistant** title, and animated green **Online** status indicator (switches to `typing...` while responding).
- **Clear Message Styling:** Blue gradient user bubbles on the right (with timestamp & read ticks) and white/slate bot bubbles on the left.
- **Typing Indicator:** Smooth bouncing `...` animation before every bot reply.
- **Quick Reply Buttons:** One-tap buttons for `Admission`, `Fees`, `Courses`, `Exam Date`, `Placement`, `Hostel`, and `Contact`.
- **Smart Rule-Based Knowledge Base:** Accurately handles questions about:
  - Admission & eligibility
  - Fee structure & payment options
  - Undergraduate & postgraduate courses
  - Exam schedules & results
  - Placements, packages & top recruiters
  - Hostel & mess facilities
  - Library timings & rules
  - Scholarships & financial aid
  - College timings & contact details
  - Greetings (`hello`), appreciation (`thank you`), and farewells (`bye`)
- **Graceful Fallback:** Returns a helpful prompt if a query is not recognized.
- **Dark Mode:** Light/dark theme toggle persisted in `localStorage`.
- **Sound Effects:** Lightweight send/receive chimes powered by the **Web Audio API** (no external audio files) with a header mute toggle.
- **Clear Chat & Welcome Message:** Instant conversation reset with an automatic welcome message.
- **Keyboard Support:** Press `Enter` to send messages quickly.
- **Security First:** Escapes user input to prevent XSS attacks.

---

## Tech Stack

- **HTML5** — Semantic structure, accessible ARIA labels, and inline SVG graphics
- **CSS3** — Custom properties (theming), Flexbox layout, smooth animations, and responsive media queries
- **JavaScript (ES6+)** — Weighted keyword & phrase matching engine, DOM manipulation, `localStorage`, and Web Audio API

---

## Project Structure

```text
Smart-College-Helpdesk-Chatbot/
├── index.html   # Chat UI markup and inline SVG avatar
├── style.css    # Responsive design, light/dark themes, and animations
├── script.js    # Rule-based chatbot logic, sound effects, and interactions
└── README.md    # Project documentation
```

---

## How to Run

### Option 1: Open Directly in Browser
1. Clone or download this repository:
   ```bash
   git clone https://github.com/maheshcoder01/Smart-College-Helpdesk-Chatbot.git
   ```
2. Open `index.html` in any modern web browser.

### Option 2: Run with a Local Server (Recommended for Mobile Testing)
Using Python:
```bash
python -m http.server 5501 --bind 0.0.0.0
```
- **On your computer:** Open `http://localhost:5501`
- **On your phone (same Wi-Fi):** Open `http://<your-computer-ip>:5501`

---

## Author

Built by **Mahesh** (**Bharat Ratna Indira Gandhi College of Engineering, Solapur**) for an **IBM Interview Portfolio** demonstration.
