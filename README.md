# 🌟 बाल गुरुकुल | Kids Learn & Handwriting Practice Android App

A complete, colorful, friendly, interactive, and offline-capable Android learning and handwriting practice application designed specifically for young children.

---

## 📱 Live Preview & Download
- **Live Preview URL**: `http://localhost:5173/`
- **Downloadable Android APK**: `/KidsLearn-v1.0.0.apk` (Download directly from Settings or the Home screen banner)
- **Native Android Project**: Located in the `/android` directory ready for Android Studio and Gradle build.

---

## 🎨 Key Features & Modules

### 1. First-Time User / Profile
- **Child-Friendly Welcome**: Prompts "👋 Welcome!" and asks "आपका नाम क्या है?".
- **Avatar Selector**: Choose from friendly avatars (🐯 Tiger, 🐘 Elephant, 🦁 Lion, 🐻 Bear, 🐰 Rabbit, 🐼 Panda, 🚀 Rocket, ⭐ Star, etc.).
- **Warm Greeting**: "Hello, [NAME]! 🌟 Let's Learn & Play!" with natural Hindi voice greeting.
- **Privacy Focused**: No personal data collection required; name and avatars are persisted locally in `localStorage`.

### 2. Cheerful Home Screen
- Child's greeting with custom avatar & name
- Today's Progress Badge & Daily Goal Tracker (e.g. 3/5 activities completed)
- ⭐ Stars Earned counter and 🔥 Practice Streak counter
- **"सीखना जारी रखें (Continue Learning)"** quick-action banner
- **7 Main Section Cards**:
  1. ✏️ **लिखना सीखें (Writing Practice)**
  2. 🌎 **दुनिया को जानें (Real World Learning)**
  3. 🎵 **बाल कविताएँ व गीत (Poems & Rhymes)**
  4. 🎨 **चित्रकारी और कला (Drawing & Art)**
  5. 🎮 **मज़ेदार खेल (Mini Games)**
  6. 🏆 **मेरी प्रगति व मेडल (My Progress & Badges)**
  7. ⚙️ **सेटिंग्स (Settings & Profile)**

### 3. Handwriting Practice System
- **Categories**:
  - **English Upper (A–Z)**: All 26 capital letters with stroke paths and phonetic object associations (A for Apple 🍎 to Z for Zebra 🦓).
  - **English Lower (a–z)**: All 26 small letters.
  - **English Words**: Simple 3-4 letter words (CAT, DOG, SUN, STAR, BALL, TREE, FISH, BIRD, MILK, BOOK, APPLE, CAR, CUP, MOON, HOME).
  - **Hindi Swar (अ आ इ ई...)**: 13 Swar with object words (अ से अनार, आ से आम, etc.).
  - **Hindi Vyanjan (क ख ग घ...)**: 36 Vyanjan (क से कबूतर, ख से खरगोश, etc.).
  - **Hindi Words**: 15 simple words (घर, जल, फल, कमल, नल, बस, आम, कलम, मटर, तारा, तितली, पतंग, सेब, मोर, सूरज).
  - **Numbers (0–100)**: 0 to 20 and tens (30, 40, 50, 60, 70, 80, 90, 100).
- **6-Step Learning Flow**:
  - **Step 1**: Audio pronunciation with natural Hindi voice ("यह अक्षर A है। A for Apple.").
  - **Step 2**: Animated Stroke Demonstration showing stroke order with an animated pen tip.
  - **Step 3**: Interactive Dot Tracing with dashed guide lines and glow trail.
  - **Step 4**: Blank Writing with 4-line notebook guidelines (English) or Top Shirorekha guidelines (Hindi).
  - **Step 5**: Fast and forgiving approximate handwriting evaluation algorithm.
  - **Step 6**: Positive reinforcement voice praise ("बहुत बढ़िया! ⭐", "बहुत अच्छा प्रयास!", "एक बार फिर कोशिश करो। 😊", zero punishment).
- **Controls**: Easy/Medium/Challenge difficulty selector, color palette, brush size, undo, clear, replay demo, pronounce, next, and previous buttons. Supports finger and stylus touch events.

### 4. Real World Learning
- **Money (पैसे और सिक्के)**:
  - Coins: ₹1, ₹2, ₹5, ₹10, ₹20
  - Notes: ₹10, ₹20, ₹50, ₹100, ₹200, ₹500
  - Interactive Piggy Bank Money Counter
  - Toy Shop Cashier & Buying Game (e.g. Toy costs ₹7, child gives ₹10, calculate & pick change ₹3).
- **Clock (घड़ी और समय)**:
  - Interactive Analog Clock with touch-draggable Hour and Minute hands.
  - Synchronized Digital Clock display with AM/PM.
  - Time challenges ("घड़ी में 4 बजे का समय बनाओ।" or "Show 3:30 on the clock!") with instant validation and celebration.
  - Time recognition quiz mode.
- **Calendar (कैलेंडर और दिन)**:
  - 7 Days of the week (सोमवार - रविवार / Monday - Sunday)
  - 12 Months of the year (जनवरी - दिसम्बर / January - December) with seasons and dates.
  - Today, Yesterday, Tomorrow quiz ("आज Monday है। कल कौन सा दिन था?").
- **12 Daily-Life Flashcard Topics & Quizzes**:
  1. Colors (रंगों की दुनिया)
  2. Shapes (आकार)
  3. Animals (प्यारे जानवर)
  4. Fruits (स्वादिष्ट फल)
  5. Vegetables (हरी सब्ज़ियाँ)
  6. Body Parts (शरीर के अंग)
  7. Traffic Lights (ट्रैफ़िक नियम)
  8. Good Habits (अच्छी आदतें)
  9. Basic Manners (शिष्टाचार)
  10. Weather & Seasons (मौसम और ऋतुएँ)
  11. Household Objects (घर की चीजें)
  12. School Objects (स्कूल की चीजें)

### 5. Poems & Rhymes
- **10 Traditional Hindi Children's Poems**:
  1. चंदा मामा दूर के
  2. मछली जल की रानी है
  3. तितली उड़ी बस पर चढ़ी
  4. बारिश आई छम छम छम
  5. बंदर मामा पहन पजामा
  6. हाथी राजा बहुत बड़े
  7. नानी तेरी मोरनी को मोर ले गए
  8. सूरज निकला मिटा अंधेरा
  9. एक दो तीन चार, आओ करें प्यार
  10. गोल गोल पानी, ये है मेरी नानी
- **10 English Nursery Rhymes**:
  1. Twinkle Twinkle Little Star
  2. Baa Baa Black Sheep
  3. Humpty Dumpty
  4. Row Row Row Your Boat
  5. Hickory Dickory Dock
  6. Jack and Jill
  7. Johny Johny Yes Papa
  8. Rain Rain Go Away
  9. The Wheels on the Bus
  10. Old MacDonald Had a Farm
- **Features**: Line-by-line karaoke text highlighting, synchronized audio narration, Play/Pause/Replay/Next/Prev, and background animations.

### 6. Drawing & Art Section
- **Mode A: Free Drawing Canvas**:
  - Blank canvas with pencil, magic rainbow brush, glow brush, eraser, and sticker stamps (⭐, 💖, 🌸, 🐱, 🚀, 🚗, 🍎, ☀️, 👑, 🎈).
  - 12-color palette + brush thickness slider.
  - Undo, Redo, Clear, Save to local gallery, and PNG Export.
- **Mode B: Learn to Draw (Step-by-Step Teacher)**:
  - 14 guided drawing lessons (Apple, Ball, Sun, Flower, Tree, House, Fish, Kite, Cup, Ice Cream, Star, Cute Cat Face, Car, Bird).
  - Step preview -> animated demo -> child draws step -> completed celebration.
- **Saved Art Gallery**:
  - Full-screen viewer, download artwork, delete artwork.

### 7. Mini Games (9 Educational Games)
1. 🎈 **Balloon Pop Counting** (Pop target number balloons)
2. 🔤 **English Letter Match** (Match letter A-Z to picture)
3. 🕉️ **Hindi Letter Match** (Match Hindi alphabet to picture)
4. 🔢 **Number Counting** (Count objects & pick matching number)
5. 📝 **Word Builder** (Spell words like CAT, DOG, SUN)
6. 🃏 **Memory Flip Cards** (Match educational pairs)
7. 🕐 **Clock Game** (Time reading and hands setting)
8. 💰 **Money Cashier Game** (Buying & change calculator)
9. 📅 **Calendar Quiz** (Days & months quiz)

### 8. Reward & Progress System
- Total Stars counter
- Daily Activity Goal progress tracker
- Practice Streak (consecutive days)
- **12 Unlockable Badges**:
  - 🌟 First Tracing
  - 🔤 ABC Master
  - 🕉️ Hindi Star
  - 🔢 Number Genius
  - 🕐 Time Learner
  - 💰 Money Whiz
  - 📅 Calendar Explorer
  - 🎨 Little Artist
  - 🖌️ Drawing Teacher
  - 🎵 Poetry Star
  - 🎮 Game Champion
  - ⚡ Streak Hero
  - 🏆 50 Stars Super Hero
- Detailed Progress dashboard with subject percentage bars.

### 9. Audio & Voice System
- Natural Hindi voice narration and instructions using SpeechSynthesis API.
- Web Audio API synthesizer for instant, offline sound effects (chimes, pops, fanfares, coin drops, clock ticks, sparkles).
- Voice ON/OFF, Volume control, Sound FX toggle.

### 10. Navigation & Android Back Button Handling
- Back button navigates to previous screens within sections.
- Back button on Home screen triggers the required confirmation dialog:
  **"क्या आप app से बाहर निकलना चाहते हैं?"** with **"हाँ"** and **"नहीं"** buttons.

---

## 🛠️ Build & Setup Instructions

### Prerequisites
- Node.js (v18+)
- npm (v9+)

### Installation & Run Dev Server
```bash
# 1. Install dependencies
npm install

# 2. Start live development server
npm run dev

# 3. Build for production (outputs to /dist and bundles into Android assets)
npm run build
```

### Packaging Android APK
```bash
# Run the APK packager to generate the offline installable APK
python3 package_apk.py
```
Outputs:
- `public/KidsLearn-v1.0.0.apk`
- `dist/KidsLearn-v1.0.0.apk`
- `android/app/build/outputs/apk/release/app-release.apk`

---

## 📁 Project Structure

```
├── android/                             # Android Native Studio Project
│   ├── app/
│   │   ├── build.gradle
│   │   └── src/main/
│   │       ├── AndroidManifest.xml      # Full Android Manifest with portrait & offline settings
│   │       ├── assets/public/           # Bundled offline web assets
│   │       ├── java/com/kidslearning/app/MainActivity.java # Native WebView activity
│   │       └── res/                     # Layouts, colors, strings, styles
│   ├── build.gradle
│   └── settings.gradle
├── public/
│   ├── favicon.svg
│   ├── manifest.json                    # PWA offline web app manifest
│   └── KidsLearn-v1.0.0.apk             # Downloadable APK file
├── src/
│   ├── common/
│   │   ├── ConfettiEffect.ts            # Celebration confetti & particle bursts
│   │   ├── SoundEffects.ts              # Web Audio API sound effect synthesizer
│   │   └── SpeechService.ts             # Hindi and English speech synthesis
│   ├── components/
│   │   ├── Drawing/                     # Free draw canvas, 14 lessons & saved gallery
│   │   ├── MiniGames/                   # 9 Educational mini-games
│   │   ├── Poems/                       # 20 Hindi & English karaoke poems
│   │   ├── Profile/                     # Onboarding & Exit confirmation modal
│   │   ├── Progress/                    # Progress report & Badges showcase
│   │   ├── RealWorld/                   # Money, Clock, Calendar, 12 Daily topics
│   │   ├── Settings/                    # App settings & APK download
│   │   ├── WritingPractice/             # Tracing canvas, letter paths & evaluation
│   │   └── Home.tsx                     # Main cheerful home screen
│   ├── context/
│   │   └── AppContext.tsx               # State management, persistence & rewards
│   ├── types/
│   │   └── index.ts                     # TypeScript data interfaces
│   ├── App.tsx
│   ├── index.css
│   └── main.tsx
├── package.json
├── package_apk.py                       # APK packaging script
├── tailwind.config.js
└── vite.config.ts
```
