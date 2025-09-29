# Copilot Instructions for This Repository

## Purpose
This repository provides best practices, prompt templates, and instructions for using GitHub Copilot effectively in Visual Studio Code. The goal is to help teams quickly integrate AI-driven workflows and create their own product-specific standards.

## Architecture Overview
- The repository is organized into:
  - `.github/prompts/`: Contains prompt templates for common development tasks (e.g., story breakdown, TDD implementation).
  - `docs/`: Intended for best practices documentation.
  - `.github/copilot-instructions.md`: This file, for guiding AI agents.
- No application code is present; focus is on documentation and workflow assets.

## Key Developer Workflows
- **Prompt-Driven Development:** Use prompt files in `.github/prompts/` to guide Copilot and other agents for story breakdown, implementation, and validation.
- **Test-Driven Development (TDD):** Prompts encourage writing failing tests first, then implementing code to pass them.
- **Documentation-First:** All new practices and prompts should be documented in `docs/` or within prompt files.

## Project-Specific Conventions
- All instructions and prompts are written in markdown for clarity and easy integration.
- Prompts follow a numbered checklist format for actionable steps.
- Example output is provided in each prompt to standardize agent responses.
- Tests for HTML/JS projects are designed to run client-side, using simple runners (see `tests/runner.html` example).

## Integration Points
- Prompts reference key files such as `copilot-instructions.md` and `best-practices.md` for context.
- Teams are expected to adapt these templates and instructions to their own product codebases.

## Patterns & Examples
- When breaking down a user story, use the checklist format from `.github/prompts/createtasks.prompt.md`.
- For TDD, start with a failing test as shown in `.github/prompts/implement-task.prompt.md`.
- Documentation and instructions should be updated alongside new prompts or practices.

## Getting Started
- Review all prompt files in `.github/prompts/` before integrating Copilot into your workflow.
- Use the provided templates as a starting point for your team’s best practices.
- Update this file as your team’s conventions evolve.

---

For questions or improvements, update this file and share with your team.