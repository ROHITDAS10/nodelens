## Milestone 1 — Project Import & File Explorer

**Objective:** Enable users to import local project folders and explore their filtered file structure.

### What We Created

- `utils/ingestion.ts` — Converts browser files into standardized `ProjectFile` records and normalizes paths.
- `utils/filtering.ts` — Excludes unnecessary directories, environment files, lockfiles and binary assets.
- `utils/treeBuilder.ts` — Converts the flat file list into a hierarchical folder structure.
- `hooks/useProject.ts` — Manages project state and connects ingestion, filtering and tree building.
- `components/ingestion/FilePicker.tsx` — Allows users to select folders through the browser.
- `components/ingestion/FolderDropzone.tsx` — Supports recursive folder drag-and-drop.
- `app/App.tsx` — Connects the components and displays the imported project explorer.

### How It Works

`FolderPicker / Drag & Drop → Ingestion → Filtering → Tree Builder → useProject State → Project Explorer`

### Result

Successfully imported and tested the dummy `rrc` project folder. Folder hierarchy and file names were displayed accurately, with ignored files and directories excluded.

**Status:** Completed.
--------------------------------------------------
## Milestone 2 — File Content Processing & Project Statistics

**Objective:** Enable NodeLens to read actual project files, calculate line counts and estimate AI token usage.

### What We Created

- `utils/fileReader.ts` — Reads actual file contents using the browser File API and counts lines.
- `utils/tokenEstimator.ts` — Estimates token usage using a character-based approximation (approximately 4 characters per token).
- `hooks/useProject.ts` — Extended the project-processing pipeline to read and store file contents, line counts and token estimates.
- `hooks/useTokenEstimate.ts` — Aggregates total files, lines and estimated tokens across the project.
- `components/stats/StatsBar.tsx` — Displays project-wide statistics.
- `components/stats/FileStats.tsx` — Displays individual file statistics.
- `app/App.tsx` — Connects the processing and statistics components to the application.

### How It Works

`Imported Project → File Reader → Line Counter + Token Estimator → Processed Files → useTokenEstimate → Statistics UI`

### Result

Successfully tested with the `monsoon-bean` project:

- **Total Files:** 67
- **Total Lines:** 487
- **Estimated Tokens:** 4,211

NodeLens can now import projects, read their source code and calculate project-wide and individual file statistics.

**Status:** Completed.
--------------------------------------------------
## Milestone 3 — Interactive File Explorer & File Selection

**Objective:** Build an interactive project explorer that allows users to select individual files or entire folders and calculate statistics based on their selection.

### What We Created

- `hooks/useFileSelection.ts` — Manages selected file IDs, folder selection, select all, deselect all, and three-state selection logic.
- `components/explorer/TreeNode.tsx` — Recursively renders files and folders with checkboxes and expand/collapse functionality.
- `components/explorer/FileTree.tsx` — Renders the complete interactive project tree.
- `components/explorer/TreeControls.tsx` — Provides Select All and Deselect All controls.
- `app/App.tsx` — Connects the explorer, selection hook, and selected-file statistics.

### How It Works

`Project Tree → Selection Hook → Selected File IDs → Selected Processed Files → Updated Statistics`

Folder selection automatically includes all descendant files. Parent folders display checked, unchecked, or indeterminate states depending on their children's selection.

### Result

Successfully tested all functionality:

- Individual file selection.
- Folder-wide selection and deselection.
- Indeterminate parent checkbox states.
- Select All and Deselect All.
- Dynamic selected-file counts.
- Dynamic line and token statistics.

**Status: Completed. All 7 tests passed.**
--------------------------------------------------
## Milestone 4 — Prompt Generation & Output Modes

**Objective:** Generate structured, AI-ready project context from selected files.

### What We Created

- `utils/minifier.ts` — Removes blank lines, unnecessary whitespace and supported full-line comments.
- `utils/promptFormatter.ts` — Generates the three output formats.
- `hooks/usePromptOutput.ts` — Manages output mode and automatically regenerates output when dependencies change.
- `components/output/OutputModeSelector.tsx` — Allows switching between output modes.
- `components/output/OutputPanel.tsx` — Displays generated prompt text.
- `components/output/CopyButton.tsx` — Copies generated output to the clipboard.
- `app/App.tsx` — Connects file selection, statistics and prompt generation.

### Output Modes

1. **Tree Only** — Generates the selected project's folder and file structure.
2. **Full Context Pack** — Generates the folder structure and actual contents of selected files using structured tags.
3. **Minified** — Generates the full context pack with conservative removal of blank lines, whitespace and supported full-line comments.

### How It Works

`Selected Files → usePromptOutput → promptFormatter → Output Mode → Generated Text → Output Panel / Clipboard`

### Result

Successfully tested:

- All three output modes.
- Correct selected-file filtering.
- Automatic output updates after selection changes.
- Minified output generation.
- Clipboard copying.

**Status: Completed.**
--------------------------------------------------
# Milestone 5 — Robustness & Ignored Files Management

## 1. File Processing Reliability
- Implemented binary-file detection to prevent unsupported files from entering text processing.
- Improved file reading and error handling.
- Updated minification with safer comment removal while preserving code structure.

## 2. Ignored Files Categorization
- Created `ignoredFileCategorizer.ts` to classify ignored files into 10 categories:
  - Data & Configuration
  - Documents
  - Web Assets
  - Dependencies
  - Build & Generated Files
  - Version Control
  - Environment & Secrets
  - Minified Files
  - Media & Binary
  - Other

## 3. Categorized Ignored Files Manager
- Replaced the long linear ignored-file list with collapsible category sections.
- Added search by filename, extension, path and ignore reason.
- Added individual file inclusion and exclusion.
- Added bulk category-level inclusion and exclusion.
- Added included-file counts for each category and overall.
- Added security warnings for environment files that may contain secrets.
- Implemented conditional rendering so file entries are rendered only when their category is expanded.

## 4. Integration
- Connected the categorization engine to the existing project ingestion workflow.
- Integrated ignored-file inclusion with the existing file processing pipeline.
- Preserved existing file selection, statistics and prompt generation functionality.

## Result
NodeLens now offers a structured way to inspect and manage ignored files, even in large projects containing thousands of excluded files.

**Status: Completed and tested.**

--------------------------------------------------
# Milestone 6 — File Analytics & Token Distribution

### Objective
Provide visibility into file-level token consumption, identify unusually large files, and help users understand which files contribute most to the generated context.

### Implemented

**1. File Analytics**
- Added `fileAnalytics.ts`.
- Calculates token, line, and file-size contributions.
- Provides overall project analytics.
- Tracks files with detected anomalies.

**2. File Ranking**
- Sort files by token count, line count, file size, or filename.
- Supports ascending and descending order.

**3. Token Distribution**
- Added visual token contribution bars.
- Displays Top 10 or Top 25 files.
- Combines remaining files into an aggregated "Others" category.
- Displays each file's token count and percentage contribution.

**4. Anomaly Detection**
- Detects unusually large files.
- Identifies statistical token outliers using IQR.
- Highlights files contributing disproportionately to total tokens.
- Categorizes anomalies by warning and critical severity.

**5. Permanent Dependency Exclusion**
- Added protected-file detection for `node_modules`.
- Prevents dependency files from being manually included.
- Prevents category-level inclusion from bypassing this restriction.

**6. PDF Text Extraction**
- Integrated PDF.js for local browser-side extraction.
- Supports selectable text and multi-page PDFs.
- Preserves page boundaries.
- Connects extracted content to existing line counting and token estimation.
- Keeps generic binary-file protection intact.

### Architecture

`Selected Files → File Analytics → Contribution Calculation → Anomaly Detection → Sorting & Distribution → Visual Representation`

PDF processing:

`PDF → PDF.js → Extracted Text → Existing Processing Pipeline`

### Verification
- Verified analytics against actual project files.
- Verified ranking and sorting.
- Verified Top 10 / Top 25 and Others aggregation.
- Verified anomaly detection.
- Verified permanent `node_modules` exclusion.
- Successfully tested PDF inclusion and text extraction.

### Design Decision
Analytics operate on selected files, keeping the displayed statistics consistent with the context being generated.

### Status
Completed.
--------------------------------------------------
