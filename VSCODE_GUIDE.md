# 📘 COMPLETE VSCODE SETUP & USAGE GUIDE

## 🎯 QUICK START (3 STEPS)

### Step 1: Install Prerequisites
```bash
# Install Node.js from https://nodejs.org/ (v18 or v20 LTS)
# Install VSCode from https://code.visualstudio.com/
```

### Step 2: Open Project in VSCode
```bash
# Open VSCode → File → Open Folder → Select this project folder
```

### Step 3: Run Setup Script
```bash
# Windows (PowerShell as Administrator):
.\setup.ps1

# Linux/Mac:
./setup.sh
```

**That's it!** The app will start automatically.

---

## 📁 HOW TO USE VSCODE WITH THIS PROJECT

### **Opening the Project**

1. **Launch VSCode**
2. **File → Open Folder** (or press `Ctrl+K Ctrl+O`)
3. **Select** the `app-915j0x0mrvup` folder
4. Click **"Select Folder"**

### **First Time Setup**

When you open the project, VSCode will:
- ✅ Detect `.vscode` configuration
- ✅ Prompt to install recommended extensions
- ✅ Load project settings automatically

**Click "Install All"** when prompted for extensions.

---

## 🔧 ESSENTIAL VSCODE SHORTCUTS

### **Navigation**
- `Ctrl+P` - Quick file open (type filename)
- `Ctrl+Shift+P` - Command palette (run any command)
- `Ctrl+B` - Toggle sidebar
- `Ctrl+` ` - Toggle terminal
- `Ctrl+\` - Split editor

### **Editing**
- `Ctrl+D` - Select next occurrence
- `Ctrl+Shift+L` - Select all occurrences
- `Alt+Up/Down` - Move line up/down
- `Shift+Alt+Up/Down` - Copy line up/down
- `Ctrl+/` - Toggle comment

### **Search**
- `Ctrl+F` - Find in file
- `Ctrl+H` - Find and replace
- `Ctrl+Shift+F` - Find in all files
- `Ctrl+Shift+H` - Replace in all files

### **Terminal**
- `Ctrl+` ` - Open/close terminal
- `Ctrl+Shift+` ` - New terminal
- `Ctrl+C` - Stop running process

### **Debugging**
- `F5` - Start debugging
- `F9` - Toggle breakpoint
- `F10` - Step over
- `F11` - Step into

---

## 🚀 RUNNING THE PROJECT

### **Method 1: Using Terminal**

Open terminal in VSCode (`Ctrl+` `) and run:

```bash
# Development mode (hot reload)
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Run linter
npm run lint

# Type check
npm run type-check
```

### **Method 2: Using VSCode Tasks**

Press `Ctrl+Shift+P` → Type "Tasks: Run Task" → Select:

- **🚀 Auto Setup & Start** - Complete setup and start
- **🔨 Build Project** - Build for production
- **🧪 Run Type Check** - Check TypeScript errors
- **🔍 Run Linter** - Check code quality
- **🌐 Open in Chrome** - Launch in browser
- **🔄 Full Restart** - Clean restart

### **Method 3: Using Debug (F5)**

1. Press `F5`
2. Select **"🚀 Launch TRIKOL ACADEMY"**
3. Chrome opens with debugger attached
4. Set breakpoints in code
5. Debug in real-time

---

## 📂 PROJECT STRUCTURE IN VSCODE

```
app-915j0x0mrvup/
├── 📁 src/                      # Source code
│   ├── 📁 components/           # React components
│   │   ├── 📁 ui/              # shadcn/ui components
│   │   ├── 📁 auth/            # Authentication
│   │   ├── 📁 calculator/      # Calculator widget
│   │   └── 📁 layouts/         # Layout components
│   ├── 📁 pages/               # Page components
│   │   ├── 📁 admin/           # Admin pages
│   │   └── 📁 student/         # Student pages
│   ├── 📁 contexts/            # React contexts
│   ├── 📁 hooks/               # Custom hooks
│   ├── 📁 db/                  # Database
│   │   ├── api.ts             # API functions
│   │   ├── supabase.ts        # Supabase client
│   │   └── 📁 migrations/      # SQL migrations
│   ├── 📁 types/               # TypeScript types
│   ├── 📁 lib/                 # Utilities
│   ├── App.tsx                # Main app component
│   ├── main.tsx               # Entry point
│   └── index.css              # Global styles
├── 📁 .vscode/                 # VSCode configuration
│   ├── tasks.json             # Automated tasks
│   ├── launch.json            # Debug config
│   ├── settings.json          # Editor settings
│   └── extensions.json        # Recommended extensions
├── 📁 public/                  # Static assets
├── .env                       # Environment variables
├── package.json               # Dependencies
├── tsconfig.json              # TypeScript config
├── vite.config.ts             # Vite config
└── tailwind.config.js         # Tailwind CSS config
```

---

## 🔍 FINDING FILES IN VSCODE

### **Quick File Open**
1. Press `Ctrl+P`
2. Type filename (e.g., "api.ts")
3. Press Enter

### **Search in Files**
1. Press `Ctrl+Shift+F`
2. Type search term
3. See all occurrences across files

### **Go to Symbol**
1. Press `Ctrl+Shift+O`
2. Type function/class name
3. Jump to definition

### **Go to Definition**
1. Right-click on function/variable
2. Select "Go to Definition" (or press `F12`)

---

## ✏️ EDITING CODE IN VSCODE

### **Auto-Format**
- **Save and format**: `Ctrl+S` (auto-formats on save)
- **Format document**: `Shift+Alt+F`
- **Format selection**: `Ctrl+K Ctrl+F`

### **Auto-Complete**
- Type and press `Ctrl+Space` for suggestions
- Press `Tab` to accept suggestion
- Press `Esc` to dismiss

### **Refactoring**
- Right-click → "Rename Symbol" (or `F2`)
- Right-click → "Extract to function"
- Right-click → "Extract to constant"

### **Multi-Cursor Editing**
- `Alt+Click` - Add cursor at click position
- `Ctrl+Alt+Up/Down` - Add cursor above/below
- `Ctrl+D` - Select next occurrence
- `Ctrl+Shift+L` - Select all occurrences

---

## 🐛 DEBUGGING IN VSCODE

### **Setting Breakpoints**
1. Click in the gutter (left of line numbers)
2. Red dot appears
3. Code will pause at this line when debugging

### **Starting Debug Session**
1. Press `F5`
2. Or click "Run and Debug" in sidebar
3. Select "🚀 Launch TRIKOL ACADEMY"

### **Debug Controls**
- `F5` - Continue
- `F10` - Step over (next line)
- `F11` - Step into (enter function)
- `Shift+F11` - Step out (exit function)
- `Ctrl+Shift+F5` - Restart
- `Shift+F5` - Stop

### **Inspecting Variables**
- Hover over variable to see value
- Check "Variables" panel in sidebar
- Add to "Watch" panel for continuous monitoring

### **Debug Console**
- Type expressions to evaluate
- Call functions
- Check variable values

---

## 🔌 RECOMMENDED EXTENSIONS

### **Already Configured** (in `.vscode/extensions.json`)

1. **ESLint** - Code quality
2. **Prettier** - Code formatting
3. **Tailwind CSS IntelliSense** - CSS autocomplete
4. **ES7+ React/Redux/React-Native snippets** - React snippets
5. **TypeScript Vue Plugin (Volar)** - TypeScript support
6. **Path Intellisense** - File path autocomplete
7. **Auto Rename Tag** - Rename HTML tags
8. **Bracket Pair Colorizer** - Color matching brackets
9. **GitLens** - Git integration
10. **Supabase** - Supabase integration

### **Installing Extensions**
1. Click Extensions icon in sidebar (or `Ctrl+Shift+X`)
2. VSCode will prompt to install recommended extensions
3. Click "Install All"

---

## 🎨 CUSTOMIZING VSCODE

### **Theme**
1. `Ctrl+K Ctrl+T` - Open theme selector
2. Choose your preferred theme
3. Popular: Dark+ (default), One Dark Pro, Dracula

### **Font Size**
1. `Ctrl+,` - Open settings
2. Search "font size"
3. Change "Editor: Font Size"

### **Zoom**
- `Ctrl++` - Zoom in
- `Ctrl+-` - Zoom out
- `Ctrl+0` - Reset zoom

### **Layout**
- `Ctrl+B` - Toggle sidebar
- `Ctrl+J` - Toggle panel (terminal/problems)
- `Ctrl+Shift+E` - Explorer
- `Ctrl+Shift+F` - Search
- `Ctrl+Shift+G` - Source control
- `Ctrl+Shift+D` - Debug
- `Ctrl+Shift+X` - Extensions

---

## 📝 WORKING WITH GIT IN VSCODE

### **Source Control Panel**
1. Click Source Control icon (or `Ctrl+Shift+G`)
2. See changed files
3. Stage changes (click `+`)
4. Write commit message
5. Click ✓ to commit

### **Git Commands**
- `Ctrl+Shift+P` → "Git: Pull"
- `Ctrl+Shift+P` → "Git: Push"
- `Ctrl+Shift+P` → "Git: Commit"
- `Ctrl+Shift+P` → "Git: Checkout to..."

### **Viewing Changes**
- Click file in Source Control panel
- See diff (side-by-side comparison)
- Red = deleted, Green = added

---

## 🔧 TROUBLESHOOTING IN VSCODE

### **Problem: Terminal not opening**
- Press `Ctrl+` `
- Or View → Terminal
- Or `Ctrl+Shift+P` → "Terminal: Create New Terminal"

### **Problem: Extensions not working**
- Reload window: `Ctrl+Shift+P` → "Reload Window"
- Restart VSCode
- Check extension is enabled

### **Problem: Auto-format not working**
- Check Prettier is installed
- Check `.vscode/settings.json` exists
- Save file: `Ctrl+S`

### **Problem: TypeScript errors**
- Run: `npm run type-check`
- Check `tsconfig.json`
- Restart TypeScript server: `Ctrl+Shift+P` → "TypeScript: Restart TS Server"

### **Problem: Import errors**
- Check file path is correct
- Check `@/` alias in `tsconfig.json`
- Restart VSCode

### **Problem: Slow performance**
- Close unused files
- Disable unused extensions
- Increase memory: Settings → "typescript.tsserver.maxTsServerMemory"

---

## 🎯 VSCODE TIPS & TRICKS

### **Productivity Boosters**

1. **Zen Mode** - `Ctrl+K Z` (distraction-free coding)
2. **Split Editor** - `Ctrl+\` (view multiple files)
3. **Breadcrumbs** - Navigate file structure at top
4. **Minimap** - Overview of file on right side
5. **Sticky Scroll** - Keep function headers visible

### **Code Snippets**

Type these and press `Tab`:

- `rfc` → React Functional Component
- `rafce` → React Arrow Function Component with Export
- `useState` → useState hook
- `useEffect` → useEffect hook
- `imp` → import statement
- `log` → console.log()

### **Emmet Abbreviations**

In JSX/HTML:
- `div.container` → `<div className="container"></div>`
- `ul>li*3` → `<ul><li></li><li></li><li></li></ul>`
- `button.btn.btn-primary` → `<button className="btn btn-primary"></button>`

### **Multiple Selections**

1. Select text
2. Press `Ctrl+D` repeatedly to select next occurrence
3. Edit all at once

### **Column Selection**

1. Hold `Shift+Alt`
2. Drag mouse to select columns
3. Edit multiple lines simultaneously

---

## 📚 LEARNING RESOURCES

### **VSCode Official**
- Docs: https://code.visualstudio.com/docs
- Tips: https://code.visualstudio.com/docs/getstarted/tips-and-tricks
- Shortcuts: https://code.visualstudio.com/shortcuts/keyboard-shortcuts-windows.pdf

### **This Project**
- README.md - Main documentation
- AUTOMATION_GUIDE.md - Setup automation
- QUICK_REFERENCE.md - Command cheat sheet
- LIVE_CLASS_IMPLEMENTATION.md - Live class system

---

## 🚀 DAILY WORKFLOW

### **Starting Work**
1. Open VSCode
2. Open project folder
3. Press `Ctrl+` ` to open terminal
4. Run `npm run dev`
5. Start coding!

### **While Coding**
1. Save often: `Ctrl+S` (auto-formats)
2. Check problems panel: `Ctrl+Shift+M`
3. Run type check: `npm run type-check`
4. Test in browser: `http://localhost:5173`

### **Before Committing**
1. Run linter: `npm run lint`
2. Fix all errors
3. Test functionality
4. Commit changes

### **Ending Work**
1. Save all files: `Ctrl+K S`
2. Stop dev server: `Ctrl+C` in terminal
3. Commit changes
4. Close VSCode

---

## 🎓 KEYBOARD SHORTCUTS CHEAT SHEET

### **Essential**
| Action | Shortcut |
|--------|----------|
| Command Palette | `Ctrl+Shift+P` |
| Quick Open File | `Ctrl+P` |
| Toggle Terminal | `Ctrl+` ` |
| Toggle Sidebar | `Ctrl+B` |
| Save | `Ctrl+S` |
| Save All | `Ctrl+K S` |
| Close File | `Ctrl+W` |
| Close All | `Ctrl+K W` |

### **Editing**
| Action | Shortcut |
|--------|----------|
| Copy Line | `Shift+Alt+Down` |
| Move Line | `Alt+Up/Down` |
| Delete Line | `Ctrl+Shift+K` |
| Comment Line | `Ctrl+/` |
| Format Document | `Shift+Alt+F` |
| Rename Symbol | `F2` |

### **Navigation**
| Action | Shortcut |
|--------|----------|
| Go to Definition | `F12` |
| Go to Symbol | `Ctrl+Shift+O` |
| Go to Line | `Ctrl+G` |
| Back | `Alt+Left` |
| Forward | `Alt+Right` |

### **Search**
| Action | Shortcut |
|--------|----------|
| Find | `Ctrl+F` |
| Replace | `Ctrl+H` |
| Find in Files | `Ctrl+Shift+F` |
| Replace in Files | `Ctrl+Shift+H` |

### **Debug**
| Action | Shortcut |
|--------|----------|
| Start Debug | `F5` |
| Toggle Breakpoint | `F9` |
| Step Over | `F10` |
| Step Into | `F11` |
| Stop Debug | `Shift+F5` |

---

## ✅ QUICK CHECKLIST

### **First Time Setup**
- [ ] Install Node.js
- [ ] Install VSCode
- [ ] Open project folder
- [ ] Install recommended extensions
- [ ] Run `npm install`
- [ ] Create `.env` file
- [ ] Run database migrations
- [ ] Run `npm run dev`

### **Daily Workflow**
- [ ] Open project in VSCode
- [ ] Pull latest changes (if using Git)
- [ ] Run `npm run dev`
- [ ] Code and save frequently
- [ ] Check problems panel
- [ ] Test in browser
- [ ] Run `npm run lint` before committing
- [ ] Commit changes

---

## 🆘 GETTING HELP

### **In VSCode**
- `F1` or `Ctrl+Shift+P` → Type your question
- Hover over code for documentation
- Right-click for context menu

### **Documentation**
- Check `README.md` in project root
- Check `AUTOMATION_GUIDE.md` for setup
- Check `QUICK_REFERENCE.md` for commands

### **Online Resources**
- VSCode Docs: https://code.visualstudio.com/docs
- React Docs: https://react.dev
- TypeScript Docs: https://www.typescriptlang.org/docs
- Tailwind Docs: https://tailwindcss.com/docs
- Supabase Docs: https://supabase.com/docs

---

**🎓 TRIKOL ACADEMY - VSCODE MASTERY**

**Code Faster, Debug Smarter, Build Better**
