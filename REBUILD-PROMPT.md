# Prompt: Payroll Accountant 1804 – "Book an Appointment" clickable mockup

Copy everything below the line into the other tool.

---

Build a clickable, phone-sized mockup of a **"Book an Appointment" mobile app** for a real client, **Payroll Accountant 1804, LLC** (a small payroll and HR accounting firm in Newark, New Jersey). It is a sales/demo mockup, not a production app: there is no backend, no real login and nothing is sent anywhere. It must feel like a finished native iPhone app, shown inside an iPhone frame on a web page, and be deployable to Vercel as a single link the client can open on desktop or on their own iPhone.

## 1. Scope – build only this

- **One app only: the client (customer) app.** Small-business owners use it to book, move and cancel appointments with the firm's accountants and see what to have ready.
- **Do NOT build:** an accountant/staff app, an office/admin dashboard, a public website booking page, a landing page or a "hub" page listing apps. The client asked only for the booking app.
- Opening the site's root URL must go **straight to the phone frame** with the app running inside it.
- Don't add features beyond what is listed here. If something must be invented to make the demo work (sample people, durations), keep it believable and minimal.

## 2. Final outcome (what the person opening the link sees)

1. The site opens on a dark navy page with an **iPhone frame** in the centre.
2. Inside the phone: **Splash → Onboarding (3 slides) → Sign in → Home**.
3. From Home they can book an appointment in a few taps, see it in their appointments, open it, tick off the documents to have ready, move it, cancel it, add it to a calendar, read notifications and manage their account.
4. Everything they do is remembered in the browser (refresh keeps their bookings), and the sample data can be reset.
5. The intro (splash, onboarding, sign-in) plays every time the frame page is opened or refreshed, so every demo starts from the beginning.

## 3. Phone frame page

- Full-window navy background (#081935), white text.
- **Desktop (wider than ~1080px):** two columns. Left: the firm's logo, heading "Book an appointment", and the line "Book, move and cancel appointments, and see what to have ready for each one." Right/centre: the phone.
- **Narrow screens and phones (including a real iPhone):** hide the left text column and show only the phone, centred. **Never redirect phones away from the frame** – the frame must show on an iPhone too.
- The phone: iPhone-style body with rounded corners (~64px outer, ~52px screen), dark bezel, side buttons, a Dynamic Island, a home indicator bar at the bottom, and a **status bar** with a live clock (current time) on the left and signal + battery icons on the right. Status bar background is navy with white text so it blends into the app's navy headers.
- Logical screen size **390 × 844**. The whole phone **scales down to fit the visible window height and width** (and re-scales when the window or the iOS Safari toolbars change), never cropped, never needing to scroll the page.
- The app itself runs inside the phone screen (e.g. an embedded frame) and starts at the splash screen.
- Browser tab title: "Book an appointment | Payroll Accountant 1804". Favicon and Apple touch icon from the logo. Theme colour #081935.

## 4. Brand and visual style (taken from the client's own website)

- **Colours:**
  - Red (primary buttons, highlights): #e5262a; deeper red for gradients/pressed: #962934
  - Navy (headers, splash, frame): #081935; second navy: #113c60
  - Cyan (accents, links, "confirmed" state): #31c1eb
  - Light grey app background: #f1f5f9; white cards
- **Corners:** small 7px, cards 15px, large sheets 20px.
- **Fonts:** body text **Manrope** (Google Fonts). Headings use a wide, techy display font like the website's "Good Times"; since Good Times needs a paid web licence, use **Michroma** (Google Fonts) in its place.
- **Logo:** the firm's colour logo (bars + red arrow, "PAYROLL ACCOUNTANT 1804"). Use it on the splash, sign-in, home header and frame page.
- **Photos:** six service photos from the website – Human Resources, Payroll Processing, Pre-Tax Deductions, Garnishments, Labor Allocations, Payroll Reports (office/accountant stock photos).
- **Look:** navy header area at the top of main screens with white text, white rounded content area below on light grey; red gradient full-width primary buttons; thin cyan/grey secondary elements; a small red slanted tab marker as a decorative accent. Clean, professional, generous spacing, large tap targets (44px+).
- Smooth but restrained motion; respect "reduce motion" (turn animations off).
- Toast messages (small pop-ups at the bottom) for confirmations.
- Do **not** copy any other project's design – the look comes from the client's website only.

## 5. Real business details (use exactly)

- Name: **Payroll Accountant 1804, LLC**
- Phone: **347-998-5900**
- Address: **625 Broad Street, Suite 240, Newark, NJ 07102**
- Hours: **Monday to Friday, 9:00 AM to 9:00 PM Eastern** (all times shown in the app are Eastern)
- They only work with **businesses of 20 employees or fewer**.

## 6. Services (from the website; durations, meeting types and "have ready" lists are sample data)

| Service | Short line | Length | Meeting types | Have these ready |
|---|---|---|---|---|
| Consultation (no photo) | New here? Start with this one. | 30 min | Video, Phone, In person | Number of employees; How you run payroll today |
| Human Resources | HR checklist and onboarding documents. | 45 min | Video, Phone, In person | Roles you are hiring for; Any offer letter you use now |
| Payroll Processing | Wages worked out and paid correctly. | 60 min | Video, Phone, In person | Hours or timesheets for the period; W-4 for each employee; Any bonuses or changes |
| Pre-Tax Deductions | Health, dental, 401(k) and other benefits. | 45 min | Video, In person | Current benefit plans; Employee contribution amounts |
| Garnishments | Child support, student loan and other orders. | 30 min | Video, Phone, In person | The garnishment letter; The employee's latest pay stub |
| Labor Allocations | Labor costs tracked by job or project. | 45 min | Video, In person | List of current jobs; Hours by job, if you track them |
| Payroll Reports | Cash requirement, check register and more. | 30 min | Video, Phone | Reports you have questions about |
| Payroll Tax Reports (no photo) | Tax reporting for your payroll. | 45 min | Video, Phone, In person | Payroll reports for the quarter; Any IRS or state letters |

Each service also has a one-paragraph description, e.g. Payroll Processing: "Set up or review payroll processing for your team, including total wage earnings for each pay period." Garnishments: "Received a garnishment letter for an employee? We go through what it asks for and how it is taken from pay." Write similar plain-language descriptions for the rest.

**Meeting types:**
- Video call – "We send a private link with your confirmation."
- Phone call – "We call the number on your account."
- In person – "Meet at our Newark office."

## 7. Sample data

**Accountants (who you can meet):**
- **Nadia Laurent** – Lead payroll accountant – Mon–Fri 9 AM–6 PM – does all services.
- **Marcus Bell** – Payroll tax specialist – Mon–Thu 11 AM–9 PM – Consultation, Garnishments, Pre-Tax Deductions, Payroll Reports, Payroll Tax Reports.
- **Priya Raman** – Payroll accountant – Mon, Tue, Thu, Fri 9 AM–5 PM – Consultation, Human Resources, Payroll Processing, Labor Allocations, Payroll Reports.
- Each has a colour avatar with initials.
- Nadia has a lunch block (12–1 PM) tomorrow and a training block (2–5 PM) three working days from now – those times are not bookable.

**Signed-in sample client:** **Tess Okafor**, Harbor Street Bakery, tess@example.com, (555) 555-0111, 14 employees, paid every two weeks.

**Other client businesses** (only used so that some times are already taken): Ridgeline Roofing, Bright Mile Trucking, Corner Street Diner, Maple Dental Studio, Northside Landscaping, Juniper Housekeeping – all under 20 employees.

**Tess's appointments:**
- Past: Payroll Processing with Nadia, in person, ~12 working days ago – completed, with an accountant's note "Moved from weekly to every two weeks. Direct deposit is live for all staff."
- Past: Payroll Reports with Nadia, video, ~5 working days ago – completed, note "Overtime for two bakers corrected before the run."
- Upcoming: Payroll Reports with Nadia, video, 2 working days from today at 10:00 AM – confirmed, her note: "The totals on our last cash report look high."

Other clients' appointments fill the accountants' calendars over the coming week so availability looks realistic (some days busy, some open).

**Tess's notifications:**
- "Your Payroll Reports appointment is confirmed" – "Nadia Laurent will send the video link before you meet." (3 hours ago, unread)
- "Get your documents ready" – "Open your appointment to see what to have on hand." (yesterday, read)

**Dates are relative to today.** All sample dates are calculated from the current day (working days only), so the demo always looks current. When the date changes, reset to fresh sample data automatically. Appointments earlier today that have already ended show as completed.

## 8. Booking rules

- Bookable times start every **30 minutes** within an accountant's working hours; the whole appointment must fit before they finish.
- A time is open only if the accountant offers that service, is working that day, and has no other appointment or blocked time overlapping it.
- **At least 2 hours' notice**; bookings up to **30 days** ahead. Weekends closed.
- **"Anyone available"** is the default accountant choice: show times when any suitable accountant is free and assign one automatically (and show who in the confirmation).
- Bookings are **confirmed at once** (no approval step).
- Moving or cancelling is allowed only **24 hours or more** before the start. Inside 24 hours, hide Move/Cancel and show: "This is less than 24 hours away. To change it, call us at 347-998-5900."
- If a chosen time was taken in the meantime: "Someone just booked that time. Pick another one."
- Statuses and their badge colours: Awaiting confirmation (amber), Confirmed (cyan), In progress (red), Completed (green), Cancelled (grey), No-show (grey).

## 9. Screens and flow

### 9.1 Splash
- Full navy screen. The logo animates in: first the bars/arrow mark rises up, then the "PAYROLL ACCOUNTANT 1804" wording reveals from left to right.
- Lasts about **2.2 seconds**, then goes to onboarding. Tapping skips it.
- Before the app has loaded, show plain navy (no flash of white, no second logo), so loading runs seamlessly into the splash.

### 9.2 Onboarding (3 slides, navy background)
Each slide: a large rounded picture at the top, a heading in the display font, a short line of text. "Skip" top right (jumps to sign-in), a back arrow top left from slide 2, swipe left/right between slides, a small progress indicator bottom left (three slanted bars, the current one red), and a red button bottom right.

1. **"Payroll help made personal"** – "Payroll and HR support for small businesses with 20 employees or less." Picture: the Human Resources photo. Button: Next.
2. **"Pick a time that suits you"** – "Choose a service and see what's open. The taller the bar, the more times are free." Picture: a white card with animated bars for Mon–Fri that grow upward (cyan bars, Thursday highlighted red as the selected day). Button: Next.
3. **"Arrive ready"** – "See what to have on hand for each appointment. Move or cancel if your plans change." Picture: the Payroll Reports photo with a small white checklist card on top ("Hours or timesheets", "W-4 for each employee", both ticked). Button: **Get started** → Sign in.

### 9.3 Sign in
- Navy top with logo, heading "Sign in", line "Book and manage your appointments." White panel below.
- Email (pre-filled **tess@example.com**) and Password (pre-filled with dots, with a show/hide eye icon). Red "Sign in" button.
- Sign-in is for show: any password works. If the email doesn't belong to a known client: "No account uses this email. Create one below."
- "Forgot password?" shows the toast "In the finished app, we email you a reset link." (or asks for the email first if it is empty).
- Other errors: "Enter your full email address.", "Enter your password."
- "New here? **Create an account**" → Sign up.
- Success → Home.

### 9.4 Create an account
- Same style. Heading "Create an account", line "Tell us about you and your business."
- Fields: Your name, Business name, Email, Phone, Employees (side by side with Phone), Password (8+ characters, show/hide).
- Errors shown in a soft red box above the button:
  - missing name/business/phone: "Enter your name, business and phone."
  - more than 20 employees: "We work only with businesses of 20 employees or less. Call 347-998-5900 if you have questions."
  - no employee count: "Enter how many employees you have."
  - invalid email: "Enter your full email address."
  - email already used: "This email already has an account. Sign in instead."
  - short password: "Use at least 8 characters for your password."
- "Create account" creates the client, signs them in and opens Home greeting them by first name, with **no appointments and only a "Welcome" notification**. Each client only ever sees their own appointments and notifications.
- Link back to Sign in.

### 9.5 Main app – bottom tab bar
Five tabs with icons: **Home, Appointments, Chat, Services, Account.** The Chat tab shows a red count of unread messages. The active tab is marked with a red line above it.

### 9.6 Home
- Navy header: logo on the left, bell button on the right (with a red dot when there are unread notifications) → Notifications.
- "Hello, {first name}" (display font) and the business name below.
- **"Your next appointment"** card (translucent on navy): service, date and time, accountant, meeting type; tap opens it. If none: "Nothing booked yet. Pick a time that suits you."
- Big red **"Book an appointment"** button.
- **"Book again"** – the client's recently used services as quick buttons (only if they have past appointments).
- **"What do you need help with?"** – list of all services as cards (photo if it has one, name, short line, length, chevron) → that service's page.

### 9.7 Booking flow (one screen with steps; back arrow goes to the previous step)
1. **Choose a service** – the service list (skipped if they started from a service).
2. **Pick a time**
   - Accountant chooser: "Anyone available" plus each accountant who offers the service (avatar + name).
   - Week view: Mon–Fri as **vertical bars whose height shows how many times are open** that day; the selected day is red, others cyan; days with nothing open are greyed. Previous week / Next week arrows. Opens on the first day with availability.
   - Times for the chosen day grouped under **Morning** and **Afternoon** as tappable chips. If none: "Nothing open this day. Pick a taller bar."
   - A "Next opening" shortcut that jumps to the earliest available time.
   - Line: "All times are Eastern."
   - Button: "Use this time" (disabled: "Pick a time to continue").
3. **How would you like to meet?** – the meeting types allowed for that service, each with its explanation line; optional note box "What should we know? (optional)" with placeholder "For example: two new hires start this month". Button: Continue.
4. **Check and book** – summary rows: Service, With (accountant), date/time, Meeting, Note ("None" if empty), plus the business; and a **"Have these ready"** list for that service. Button: **Book appointment**.
5. **You're booked** – success screen with a tick, "We saved this time for you.", the details, the "Have these ready" list, and buttons "View appointment" and "Add to calendar". A notification "Appointment confirmed" is added.

### 9.8 Appointments tab
- Segmented switch **Upcoming / Past**.
- Cards: date block, service, time, accountant, meeting type, status badge. Tap → appointment.
- Empty states with a button to book.

### 9.9 Appointment details
- Header shows the reference number (e.g. PA-2055).
- Status badge, service name (display font), date, time and length, accountant with avatar and role, meeting type (with the office address for in-person, or "We call the number on your account" for phone).
- If confirmed and by video: red **"Join video call"** button (shows toast "The video call opens here in the finished app.").
- **Your note** if they wrote one.
- **"Have these ready"** checklist – tap each item to tick it; shows "x of y" progress; ticks are remembered.
- For completed ones: the accountant's note, and a "Book again" button.
- **Add to calendar** (downloads a calendar event).
- **Move** – sheet "Pick a new time" with the same day bars and time chips, button "Move to {day}, {time}" → toast "Appointment moved", notification added.
- **Cancel** – sheet "Cancel this appointment?" with a confirm button "Cancel appointment" → toast "Appointment cancelled", status Cancelled, notification added.
- Move/Cancel follow the 24-hour rule in section 8.
- Unknown id: "We can't find this appointment. It may have been removed."

### 9.10 Chat
- **Chat list:** the line "Message our accountants between appointments. We reply Monday to Friday, 9:00 AM to 9:00 PM Eastern." and one row per accountant: avatar, name, role, last message ("You: …" if the client sent it), time, red unread count. If there are no messages yet: "Start a conversation". While an accountant is replying: "Typing…". The most recent conversation is at the top.
- **Conversation:** the header has back, avatar, name and role, which changes to "Typing…" while they reply. Messages are bubbles: client on the right in navy, accountant on the left in white. There are date dividers (Today, Yesterday, date), and the time under the last bubble of each run. Chat times use the phone's own clock.
- **Input bar:** attach button (choose a file; it's sent as a file card with name and size, and only the name is kept), a growing text box "Message {first name}", and a red send button (disabled when empty). Enter sends; Shift+Enter adds a new line.
- **Empty conversation:** "Say hello to {first name}", a line saying they usually reply within the hour during office hours, and three starter buttons: "I have a question about my payroll", "Can I move my appointment?", "How much does your service cost?"
- **Sample replies:** about 1 second after sending, a typing indicator (three animated dots) appears, and about 3 seconds after sending, the accountant answers with a short sample reply that fits the message:
  - for a file: "Thanks {name}, I've got {file}. I'll look through it before we talk."
  - for move/cancel: an explanation of the 24-hour rule with the phone number
  - for price: "Happy to talk through pricing…"
  - for thanks: "You're welcome"
  - otherwise: "Thanks {name}, I'll look into this and get back to you shortly."
- Opening a conversation marks its messages read.
- **Sample chat:** Tess and Nadia about the upcoming Payroll Reports call. Nadia asks for the cash requirement report (2 days ago), Tess replies and attaches "Cash requirement - last period.pdf" (yesterday), and Nadia answers about two overtime entries counted twice (3 hours ago, unread). There are no chats with Marcus or Priya.
- On the appointment details screen, the accountant row has a **Message** button that opens the chat with that accountant.

### 9.11 Services tab and service page
- Services list as on Home.
- Service page: large photo (or a navy panel if none), name, length, description, meeting types available, **"Have these ready"** list, **"Who you can meet"** (accountants who offer it), red "Pick a time" button that starts booking with this service chosen.

### 9.12 Notifications
- List of the client's notifications, newest first, with time ago; unread ones highlighted. Opening the screen marks them read (bell dot disappears).

### 9.13 Account
- Client's name, business, and details: Email, Phone, Employees, Pay schedule.
- **Reminders:** switches for "Email reminders" and "Text reminders" (remembered).
- **Contact us:** phone (tap to call), address, office hours.
- **About us:** navy card with the logo and "Payroll and HR support for small businesses with 20 employees or less. We get to know your business and guide you personally."
- **Sign out** → Sign in screen.
- **Replay intro** → Splash/onboarding again (handy during demos).
- **Reset sample data** → restores all sample data, toast "Sample data restored".

## 10. Behaviour and data

- All data is kept in the browser's local storage; refreshing keeps changes. If the app is open in two tabs, they stay in sync.
- Nothing is sent to any server; no real accounts, emails, texts or payments.
- Opening the frame page always starts at the splash. Opening the bare app address (without the frame) goes straight to Home for quick testing.
- No console errors; no hydration/flash issues; screens must not jump or scroll on load.

## 11. Quality bar

- Looks and behaves like a native iPhone app: correct safe areas under the status bar and above the home indicator, sticky bottom tab bar, sheets that slide up, smooth transitions.
- Works with mouse, touch and keyboard; visible focus outlines; images have alt text; colour is never the only sign of a status (badges have text).
- Text never overflows at 390px wide; long names wrap neatly.
- Test the whole path: splash → slides → sign in → home → book → view → tick items → move → cancel; chat (send, sample reply, attach, unread count); create account (including the over-20-employees error); sign out; replay intro; reset data. Test on desktop and in a 390 × 844 window, and on a real iPhone if possible.

## 12. Tech and deployment

- Use a modern React setup with a router, Tailwind CSS and an icon set (e.g. Lucide) and a toast library – or the target tool's equivalent. Node 22.
- **Deploy to Vercel** with zero configuration beyond selecting the framework: build command `npm run build`, Node 22.x, **no environment variables**, no database, no API keys.
- The root URL `/` must redirect to (or directly serve) the phone frame page. Keep the app's own pages reachable under `/client/...` (e.g. `/client/welcome`, `/client/sign-in`, `/client/sign-up`, `/client`, `/client/book`, `/client/appointments`, `/client/appointments/{id}`, `/client/services`, `/client/services/{id}`, `/client/chat`, `/client/chat/{accountant id}`, `/client/notifications`, `/client/account`) so deep links and refreshes work on Vercel (no 404 on refresh).
- Also run locally with one command for review.

## 13. Deliverable

A Vercel-ready project and a live link that opens the phone-framed "Book an Appointment" app for Payroll Accountant 1804, LLC, with the splash → onboarding → sign-in → home flow, the full booking/move/cancel experience, the real business details and photos, and believable sample data – and nothing else.
