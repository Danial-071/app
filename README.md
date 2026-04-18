# 🔐 Cascade Encryption Engine

A visual, node-based web application for building **multi-layer (cascade) encryption pipelines**. Chain multiple cipher algorithms together in sequence — plaintext enters the first node, each node transforms and passes its output to the next, and the final node produces the encrypted result. Reverse the entire pipeline with a single toggle to decrypt back to the original text.

---

## 📖 What Is Cascade Encryption?

Cascade encryption (also called **cipher stacking**) is the technique of encrypting data multiple times by passing it through a chain of different cipher algorithms in sequence. Because the data passes through multiple independent transformations, breaking the result requires breaking **every layer** — not just one. The strength of the chain comes from the diversity and order of its links.

```
Plaintext → [Caesar +3] → [Vigenère "KEY"] → [XOR "secret"] → Ciphertext
```

Decryption runs the same pipeline **in reverse**, with each node applying its inverse operation:

```
Ciphertext → [XOR⁻¹ "secret"] → [Vigenère⁻¹ "KEY"] → [Caesar -3] → Plaintext
```

---

## ✨ Features

| Feature | Description |
|---|---|
| **Visual Pipeline** | Linear, top-to-bottom flow of cipher nodes connected by animated arrows. Understand the entire encryption chain at a glance. |
| **5 Cipher Algorithms** | Caesar, XOR, Vigenère (configurable), plus Base64 and Reverse (auto). |
| **Independent Node Config** | Each node has its own parameters — shift values, keys, keywords — all editable inline. |
| **Add / Remove / Reorder** | Intuitive ▲▼ buttons to reorder nodes, ✕ to delete. Add new nodes from the sidebar cipher library. |
| **Encrypt & Decrypt Modes** | Single toggle switches between forward encryption and reverse decryption. |
| **Intermediate Outputs** | Every node card shows its own output, so you can trace the transformation at each step. |
| **Real-Time Execution** | The pipeline executes instantly whenever you change the input text, node configuration, or node order. |
| **Copy to Clipboard** | Click the final output box to copy the result. |
| **Minimum 3 Nodes Enforced** | A warning banner appears if fewer than 3 nodes are in the pipeline. |
| **Modern Dark UI** | Glassmorphism, color-coded cipher types, animated connectors, custom fonts, responsive design. |

---

## 🧩 Supported Cipher Algorithms

### Configurable (3)

| Algorithm | Type | Config Parameter | How It Works |
|---|---|---|---|
| **Caesar Cipher** | Substitution | `Shift Amount` (integer) | Shifts each letter by N positions in the alphabet. Decrypt shifts by −N. |
| **XOR Cipher** | Bitwise | `Key` (string) | XORs each byte of input with a repeating key. Output is Base64-encoded for safe display. Decrypt decodes Base64, then XORs with the same key. |
| **Vigenère Cipher** | Polyalphabetic | `Keyword` (string) | Shifts each letter by the corresponding letter in the repeating keyword. Decrypt reverses the shifts. |

### Auto / Config-Free (2)

| Algorithm | Type | How It Works |
|---|---|---|
| **Base64 Encode** | Encoding | Encodes the input string to Base64. Decrypt decodes from Base64. |
| **Reverse String** | Transposition | Reverses the character order. Its own inverse (reversing twice = original). |

Every algorithm is **stackable** — it takes a string as input and produces a string as output, so any node can chain with any other node in any order.

---

## 🏗️ Project Structure

```
Hackathon/
├── index.html                  # Entry HTML with Google Fonts (Inter, Outfit, JetBrains Mono)
├── package.json                # Dependencies & scripts
├── vite.config.js              # Vite + React plugin config
└── src/
    ├── main.jsx                # React DOM mount point
    ├── index.css               # Full application styles (dark theme, glassmorphism, animations)
    ├── App.jsx                 # Main application component (sidebar, pipeline, state management)
    └── utils/
        └── cryptoManager.js    # Cipher algorithm implementations & pipeline execution engine
```

### Key Modules

- **`cryptoManager.js`** — Contains all 5 cipher algorithm objects (each with `encrypt` and `decrypt` methods), the `ALGORITHMS` registry, and the `executePipeline()` function that drives the cascade logic.
- **`App.jsx`** — Manages pipeline state (an ordered array of node objects), render the sidebar controls, and the main pipeline visualization. Uses React `useMemo` to re-execute the pipeline reactively.
- **`index.css`** — A single vanilla CSS file with CSS variables for theming, glassmorphism card styles, animated flow connectors, cipher-type color coding, and responsive breakpoints.

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** (v16 or higher)
- **npm** (comes with Node.js)

### Installation

```bash
# 1. Navigate to the project directory
cd Hackathon

# 2. Install dependencies
npm install

# 3. Start the development server
npm run dev
```

The app will launch at `http://localhost:5173` (default Vite port).

### Production Build

```bash
npm run build
npm run preview
```

---

## 🎮 How to Use

### Encrypting

1. Make sure at least **3 cipher nodes** are in the pipeline (the app starts with 3 by default).
2. Set the mode to **Encrypt** using the toggle in the sidebar.
3. Type or paste your **plaintext** into the input textarea.
4. Each node card in the main area shows its **intermediate output** — what the text looks like after that specific transformation.
5. The glowing box at the bottom shows the **final ciphertext**.
6. Click the output box to **copy** it to your clipboard.

### Decrypting

1. Switch the mode to **Decrypt**.
2. Paste the **ciphertext** into the input textarea (make sure the pipeline has the same nodes and configurations used during encryption).
3. The engine automatically reverses the pipeline — the last node's decrypt runs first, then the second-to-last, and so on.
4. The final output at the bottom should be your **original plaintext**.

### Managing Nodes

| Action | How |
|---|---|
| **Add a node** | Click any cipher in the **Cipher Library** list in the sidebar. |
| **Remove a node** | Click the 🗑️ trash icon on the node card. |
| **Reorder nodes** | Click ▲ or ▼ on the node card to shift it up or down in the pipeline. |
| **Configure a node** | Edit the inline input fields (Shift Amount, Key, Keyword) directly on the card. |

---

## ✅ Correctness Test

The core invariant of cascade encryption:

```
decrypt(encrypt(plaintext)) === plaintext
```

**To verify:**

1. Set mode to **Encrypt**.
2. Enter any plaintext (e.g., `HELLOWORLD`).
3. Copy the final ciphertext output.
4. Switch mode to **Decrypt**.
5. Paste the ciphertext into the input.
6. The final output should be exactly `HELLOWORLD`.

This works for **any** combination and ordering of nodes, as long as the pipeline configuration (node types, order, and parameters) remains the same between encryption and decryption.

---

## 🛠️ Tech Stack

| Technology | Purpose |
|---|---|
| **React 18** | Component architecture & reactive state management |
| **Vite 5** | Fast development server & build tool |
| **Vanilla CSS** | Full styling with CSS variables, glassmorphism, and animations |
| **Lucide React** | Lightweight, modern icon library |
| **Google Fonts** | Inter (body text), Outfit (headings), JetBrains Mono (monospace/code) |

No external cryptography libraries are used — all cipher algorithms are implemented from scratch in pure JavaScript for transparency and educational value.

---

## 🎨 Design

The interface uses a **sidebar-and-canvas layout**:

- **Left Sidebar** — Mode toggle, cipher library (add nodes), and text input area.
- **Main Canvas** — Vertical pipeline flow with card-style nodes, animated directional connectors (↓ arrows), and input/output data boxes at the top and bottom.

### Visual Design Choices

- **Dark theme** with deep navy backgrounds and teal accents (`#66fcf1`)
- **Glassmorphism** card effects with backdrop blur
- **Color-coded cipher types** — each algorithm has its own accent color (purple for Caesar, pink for XOR, blue for Vigenère, green for Base64, yellow for Reverse)
- **Animated flow arrows** between nodes to reinforce the sequential pipeline concept
- **Glowing output box** with a pulsing shadow to draw attention to the final result
- **Responsive layout** that stacks vertically on smaller screens

---

## 📜 License

This project was built for a hackathon. Feel free to use, modify, and distribute.
