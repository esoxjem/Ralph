# Ralph Loops

A Tauri-based Mac application for creating and managing Ralph loops - an autonomous AI agent development pattern created by Geoffrey Huntley.

## What is Ralph?

Ralph is an autonomous AI agent loop that runs AI coding tools (Claude Code or Amp) repeatedly until all PRD (Product Requirements Document) items are complete. Each iteration is a fresh instance with clean context, solving the context accumulation problem that plagues standard agent loops.

The core insight: `while :; do cat PROMPT.md | claude-code ; done`

Memory persists between iterations via:
- Git history (previous commits preserve working code)
- progress.txt (cumulative learnings)
- prd.json (completion tracking)

## Features

- **Project Management**: Create and organize multiple projects with their own PRDs
- **PRD Editor**: Visual editor for creating and managing Product Requirements Documents with user stories
- **Story Management**: Define stories with acceptance criteria, priority, and complexity estimates
- **Loop Runner**: Execute Ralph loops with real-time output monitoring
- **Progress Tracking**: View run history, analytics, and learnings
- **Git Integration**: Automatic branch creation and commit management
- **Tool Support**: Works with both Claude Code and Amp

## Tech Stack

- **Frontend**: React + TypeScript + Tailwind CSS
- **Backend**: Rust + Tauri
- **State Management**: Zustand with persistence

## Prerequisites

- Node.js 18+
- Rust 1.77+
- Tauri CLI
- Claude Code or Amp installed

### macOS Dependencies

```bash
# Install Xcode Command Line Tools
xcode-select --install
```

## Development

```bash
# Install dependencies
npm install

# Run in development mode
npm run tauri dev

# Build for production
npm run tauri build
```

## Project Structure

```
ralph/
├── src/                    # React frontend
│   ├── components/         # UI components
│   ├── store/             # Zustand state management
│   └── types/             # TypeScript types
├── src-tauri/             # Rust backend
│   ├── src/lib.rs         # Tauri commands
│   └── capabilities/      # Tauri permissions
├── dist/                  # Built frontend
└── package.json           # Node.js dependencies
```

## How Ralph Works

1. **Define PRD**: Create user stories with acceptance criteria
2. **Configure Loop**: Set tool (Claude/Amp), max iterations, completion promise
3. **Run Loop**: Ralph iterates through stories:
   - Creates feature branch
   - Picks highest-priority incomplete story
   - Spawns fresh AI instance
   - Implements story
   - Runs quality checks (typecheck, tests)
   - Commits on success, marks story complete
   - Records learnings in progress.txt
   - Repeats until all stories pass or max iterations reached

## Philosophy

- **Iteration > Perfection**: Don't aim for perfect on first try; let the loop refine work
- **Failures Are Data**: Use test failures and errors to inform improvements
- **Fresh Context**: Each iteration starts clean, avoiding context window exhaustion
- **Persistence Wins**: Keep trying until success

## Credits

Ralph loop concept created by [Geoffrey Huntley](https://ghuntley.com/ralph/).

## License

MIT
