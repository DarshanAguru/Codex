document.addEventListener("DOMContentLoaded", () => {
    const STORAGE = {
        theme: "codex-theme",
        revision: "codex_revision_v1",
        filesCache: "codex_files_index",
        summariesCache: "codex_summaries_index",
        cheatsheetCache: "codex_cheatsheet_index"
    };

    const Cache = {
        save(key, data) {
            try { localStorage.setItem(key, JSON.stringify(data)); } catch (e) {}
        },
        get(key) {
            try {
                const raw = localStorage.getItem(key);
                return raw ? JSON.parse(raw) : null;
            } catch (e) { return null; }
        }
    };

    const state = {
        currentMode: "CODE", // 'CODE' | 'SUMMARY' | 'CHEATSHEET'
        allFiles: [],
        filteredFiles: [],
        summaries: [],
        filteredSummaries: [],
        cheatsheets: [],
        filteredCheatsheets: [],
        allTopics: [], // [{ name, count }]
        currentFile: null, // filename
        currentCodeRaw: "",
        searchQuery: "",
        filters: {
            lang: "ALL",       // 'ALL' | 'java' | 'python'
            status: "ALL",     // 'ALL' | 'UNSEEN' | 'revised' | 'review' | 'STARRED'
            dateDays: "ALL",   // 'ALL' | '7' | '30' | '90'
            topics: new Set(),
            topicMatch: "ANY", // 'ANY' | 'ALL'
            level: "ALL"       // cheatsheet: 'ALL' | 'Foundations' | 'Core' | 'Intermediate' | 'Advanced'
        },
        sortMode: "DATE_NEW",
        blindRecall: false,
        showNotes: false,
        showIntuition: false,
        showToc: true,
        revision: loadRevisionStore()
    };

    const el = {
        // Header
        modeCode: document.getElementById("mode-code"),
        modeSummary: document.getElementById("mode-summary"),
        modeCheatsheet: document.getElementById("mode-cheatsheet"),
        searchInput: document.getElementById("searchInput"),
        searchInputMobile: document.getElementById("searchInputMobile"),
        searchSpinner: document.getElementById("search-spinner"),
        randomBtn: document.getElementById("randomBtn"),
        shortcutsBtn: document.getElementById("shortcutsBtn"),
        themeToggle: document.getElementById("theme-toggle"),
        iconSun: document.getElementById("icon-sun"),
        iconMoon: document.getElementById("icon-moon"),
        refreshBtn: document.getElementById("refreshBtn"),
        statusIndicator: document.getElementById("status-indicator"),
        statusText: document.getElementById("status-text"),

        // Sidebar
        sidebar: document.getElementById("sidebar"),
        sidebarBackdrop: document.getElementById("sidebar-backdrop"),
        menuToggle: document.getElementById("menu-toggle"),
        resizer: document.getElementById("resizer"),
        sidebarLoading: document.getElementById("sidebar-loading"),
        fileList: document.getElementById("file-list"),
        fileCount: document.getElementById("file-count"),
        csCount: document.getElementById("cs-count"),
        sumCount: document.getElementById("sum-count"),

        // Progress
        progressPanel: document.getElementById("progress-panel"),
        progressText: document.getElementById("progress-text"),
        progressBarRevised: document.getElementById("progress-bar-revised"),
        progressBarReview: document.getElementById("progress-bar-review"),
        statRevised: document.getElementById("stat-revised"),
        statReview: document.getElementById("stat-review"),
        statStarred: document.getElementById("stat-starred"),
        progressMenuBtn: document.getElementById("progressMenuBtn"),

        // Filter Panels
        problemsFilters: document.getElementById("problems-filters"),
        cheatsheetFilters: document.getElementById("cheatsheet-filters"),
        summariesHeader: document.getElementById("summaries-header"),
        langPills: document.getElementById("lang-pills"),
        statusPills: document.getElementById("status-pills"),
        levelPills: document.getElementById("level-pills"),
        dateFilterSelect: document.getElementById("dateFilterSelect"),
        sortSelect: document.getElementById("sortSelect"),
        topicsToggleBtn: document.getElementById("topicsToggleBtn"),
        topicsChevron: document.getElementById("topicsChevron"),
        topicsDrawer: document.getElementById("topicsDrawer"),
        topicSearchInput: document.getElementById("topicSearchInput"),
        topicsGrid: document.getElementById("topics-grid"),
        selectedTopicsCount: document.getElementById("selectedTopicsCount"),
        topicMatchModeBtn: document.getElementById("topicMatchModeBtn"),
        clearFiltersBtn: document.getElementById("clearFiltersBtn"),
        activeChips: document.getElementById("active-chips"),

        // Viewer Header
        activeBadge: document.getElementById("active-badge"),
        activeFilename: document.getElementById("active-filename"),
        leetcodeLink: document.getElementById("leetcode-link"),
        problemActions: document.getElementById("problem-actions"),
        docActions: document.getElementById("doc-actions"),
        btnRevised: document.getElementById("btn-revised"),
        btnReview: document.getElementById("btn-review"),
        btnStar: document.getElementById("btn-star"),
        btnBlind: document.getElementById("btn-blind"),
        btnNotes: document.getElementById("btn-notes"),
        btnCopy: document.getElementById("btn-copy"),
        copyLabel: document.getElementById("copy-label"),
        btnPrev: document.getElementById("btn-prev"),
        btnNext: document.getElementById("btn-next"),
        btnTocToggle: document.getElementById("btn-toc-toggle"),
        btnPrint: document.getElementById("btn-print"),

        // Meta & Notes
        problemMetaBar: document.getElementById("problem-meta-bar"),
        activeTopics: document.getElementById("active-topics"),
        activeDate: document.getElementById("active-date"),
        intuitionToggle: document.getElementById("intuition-toggle"),
        intuitionPanel: document.getElementById("intuition-panel"),
        intuitionText: document.getElementById("intuition-text"),
        notesDrawer: document.getElementById("notes-drawer"),
        notesTextarea: document.getElementById("notes-textarea"),
        notesSavedHint: document.getElementById("notes-saved-hint"),

        // Content Containers
        codeContainer: document.getElementById("code-container"),
        emptyState: document.getElementById("empty-state"),
        welcomeTotal: document.getElementById("welcome-total"),
        welcomeRandom: document.getElementById("welcome-random"),
        welcomeCheatsheet: document.getElementById("welcome-cheatsheet"),
        codeWrapper: document.getElementById("code-wrapper"),
        codePre: document.getElementById("code-pre"),
        codeContent: document.getElementById("code-content"),
        blindOverlay: document.getElementById("blind-overlay"),
        btnReveal: document.getElementById("btn-reveal"),
        markdownWrapper: document.getElementById("markdown-wrapper"),
        docMetaBanner: document.getElementById("doc-meta-banner"),
        markdownContent: document.getElementById("markdown-content"),
        docToc: document.getElementById("doc-toc"),
        tocList: document.getElementById("toc-list"),
        langIndicator: document.getElementById("lang-indicator"),

        // Modals
        progressModal: document.getElementById("progress-modal"),
        closeProgressModal: document.getElementById("close-progress-modal"),
        exportProgressBtn: document.getElementById("export-progress-btn"),
        importProgressInput: document.getElementById("import-progress-input"),
        resetProgressBtn: document.getElementById("reset-progress-btn"),
        progressModalMsg: document.getElementById("progress-modal-msg"),
        shortcutsModal: document.getElementById("shortcuts-modal"),
        closeShortcutsModal: document.getElementById("close-shortcuts-modal")
    };

    // ============================================================
    // Utilities & Storage
    // ============================================================
    function escapeHtml(str) {
        return String(str).replace(/[&<>"']/g, ch => ({
            "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
        }[ch]));
    }

    function debounce(fn, wait) {
        let t;
        return (...args) => {
            clearTimeout(t);
            t = setTimeout(() => fn(...args), wait);
        };
    }

    function loadRevisionStore() {
        const raw = Cache.get(STORAGE.revision);
        return {
            status: (raw && raw.status) || {},   // { [filename]: 'revised' | 'review' }
            starred: new Set((raw && raw.starred) || []),
            notes: (raw && raw.notes) || {}      // { [filename]: string }
        };
    }

    function saveRevisionStore() {
        Cache.save(STORAGE.revision, {
            status: state.revision.status,
            starred: Array.from(state.revision.starred),
            notes: state.revision.notes
        });
    }

    function formatDisplayName(filename) {
        if (!filename) return "Unknown";
        return filename.replace(/\.(txt|java|cpp|py|md)$/, "").replace(/_/g, " ");
    }

    function parseFileDateMs(item) {
        if (item.displayDate) {
            const parts = item.displayDate.split("/");
            if (parts.length === 3) {
                const d = new Date(`${parts[2]}-${parts[1]}-${parts[0]}`);
                if (!Number.isNaN(d.getTime())) return d.getTime();
            }
        }
        return item.timestamp || 0;
    }

    function stripFrontmatter(md) {
        return md.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n?/, "");
    }

    function slugifyHeading(text) {
        return String(text)
            .replace(/<[^>]+>/g, "")
            .replace(/`/g, "")
            .toLowerCase()
            .replace(/[^a-z0-9\s-]/g, "")
            .trim()
            .replace(/\s+/g, "-");
    }

    function extractLogicNote(content) {
        const lines = content.split(/\r?\n/);
        const collected = [];
        let capturing = false;
        for (const line of lines) {
            const trimmed = line.trim();
            const isComment = trimmed.startsWith("//") || trimmed.startsWith("#");
            if (!capturing) {
                if (isComment && /(?:\/\/|#)\s*(?:Logic|Intuition|Approach|Dry\s*run)\s*:/i.test(trimmed)) {
                    capturing = true;
                    collected.push(trimmed.replace(/^(?:\/\/|#)\s?/, ""));
                }
            } else {
                if (isComment) {
                    collected.push(trimmed.replace(/^(?:\/\/|#)\s?/, ""));
                } else {
                    break;
                }
            }
        }
        return collected.join("\n").trim();
    }

    function updateStatus(isOnline) {
        el.statusIndicator.className = isOnline
            ? "w-2 h-2 rounded-full bg-emerald-500"
            : "w-2 h-2 rounded-full bg-amber-500";
        el.statusText.textContent = isOnline ? "Online" : "Offline";
    }

    // ============================================================
    // Client-Side Routing (/problems, /summaries, /cheatsheet)
    // ============================================================
    const MODE_TO_PATH = {
        CODE: "/problems",
        SUMMARY: "/summaries",
        CHEATSHEET: "/cheatsheet"
    };

    const PATH_TO_MODE = {
        problem: "CODE",
        problems: "CODE",
        summary: "SUMMARY",
        summaries: "SUMMARY",
        cheatsheet: "CHEATSHEET",
        cheetsheet: "CHEATSHEET",
        cheetshet: "CHEATSHEET"
    };

    function itemToSlug(item) {
        if (!item) return "";
        if (item.id) return item.id;
        return item.name.replace(/\.(txt|java|cpp|py|md)$/i, "");
    }

    function parseCurrentRoute() {
        const clean = window.location.pathname.replace(/\/+$/, "") || "/";
        const parts = clean.split("/").filter(Boolean);
        if (parts.length === 0) return { mode: "CODE", slug: null, isRoot: true };
        const section = parts[0].toLowerCase();
        const mode = PATH_TO_MODE[section];
        if (!mode) return { mode: "CODE", slug: null, isRoot: true };
        const slug = parts[1] ? decodeURIComponent(parts.slice(1).join("/")) : null;
        return { mode, slug, isRoot: false };
    }

    function buildRoutePath(mode, item = null) {
        const base = MODE_TO_PATH[mode] || "/problems";
        if (!item) return base;
        return `${base}/${encodeURIComponent(itemToSlug(item))}`;
    }

    function updateDocumentTitle(mode, item = null) {
        const modeLabel = mode === "CODE" ? "Problems" : mode === "SUMMARY" ? "Summaries" : "Cheatsheet";
        if (item) {
            document.title = `${item.DisplayName} — ${modeLabel} | Codex`;
        } else {
            document.title = `${modeLabel} | Codex`;
        }
    }

    function pushRoute(mode, item = null, replace = false) {
        const nextPath = buildRoutePath(mode, item);
        const targetUrl = nextPath + window.location.search;
        if (window.location.pathname + window.location.search !== targetUrl) {
            if (replace) window.history.replaceState({ mode, slug: item ? itemToSlug(item) : null }, "", targetUrl);
            else window.history.pushState({ mode, slug: item ? itemToSlug(item) : null }, "", targetUrl);
        }
        updateDocumentTitle(mode, item);
    }

    function findItemBySlug(mode, slug) {
        if (!slug) return null;
        const lower = slug.toLowerCase();
        const list = mode === "CODE" ? state.allFiles
            : mode === "SUMMARY" ? state.summaries
            : state.cheatsheets;
        return list.find(item =>
            itemToSlug(item).toLowerCase() === lower ||
            item.name.toLowerCase() === lower ||
            (item.id && item.id.toLowerCase() === lower)
        ) || null;
    }

    async function applyRoute(route, fromPopState = false) {
        const { mode, slug, isRoot } = route;
        switchMode(mode, { updateUrl: false, autoOpenFirst: false });

        if (slug) {
            const found = findItemBySlug(mode, slug);
            if (found) {
                await loadItem(found, { updateUrl: false });
                updateDocumentTitle(mode, found);
                return;
            }
        }

        if (mode === "CHEATSHEET" && state.filteredCheatsheets.length > 0) {
            const first = state.filteredCheatsheets[0];
            await loadItem(first, { updateUrl: !fromPopState, replaceUrl: true });
            return;
        }

        if (!isRoot && !fromPopState) {
            updateDocumentTitle(mode, null);
        }
    }

    // ============================================================
    // Init
    // ============================================================
    initTheme();
    setupEventListeners();
    updateStatus(navigator.onLine);
    Promise.all([loadFiles(), loadSummaries(), loadCheatsheets()]).then(() => {
        const initialRoute = parseCurrentRoute();
        applyRoute(initialRoute, true);
    });

    function initTheme() {
        const saved = localStorage.getItem(STORAGE.theme) || "dark";
        applyTheme(saved);
    }

    function applyTheme(theme) {
        const root = document.documentElement;
        if (theme === "light") {
            root.classList.add("light");
            root.classList.remove("dark");
            el.iconSun.classList.add("hidden");
            el.iconMoon.classList.remove("hidden");
        } else {
            root.classList.remove("light");
            root.classList.add("dark");
            el.iconSun.classList.remove("hidden");
            el.iconMoon.classList.add("hidden");
        }
        localStorage.setItem(STORAGE.theme, theme);
    }

    // ============================================================
    // Data Loading
    // ============================================================
    async function fetchJsonWithCache(url, cacheKey, forceReload = false) {
        try {
            const opts = forceReload ? { cache: "reload" } : {};
            const res = await fetch(url, opts);
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            const data = await res.json();
            Cache.save(cacheKey, { timestamp: Date.now(), data });
            updateStatus(true);
            return data;
        } catch (err) {
            const cached = Cache.get(cacheKey);
            if (cached && cached.data) {
                updateStatus(false);
                return cached.data;
            }
            throw err;
        }
    }

    async function loadFiles(forceReload = false) {
        el.sidebarLoading.classList.remove("hidden");
        try {
            const files = await fetchJsonWithCache("/assets/files.json", STORAGE.filesCache, forceReload);
            state.allFiles = files
                .filter(item => item.type === "file" && /\.(txt|java|cpp|py)$/.test(item.name))
                .map(item => ({
                    ...item,
                    DisplayName: formatDisplayName(item.name),
                    SearchName: formatDisplayName(item.name).toLowerCase(),
                    dateMs: parseFileDateMs(item)
                }));

            // Build topic frequency index
            const topicMap = new Map();
            for (const f of state.allFiles) {
                for (const t of (f.topics || [])) {
                    topicMap.set(t, (topicMap.get(t) || 0) + 1);
                }
            }
            state.allTopics = Array.from(topicMap.entries())
                .map(([name, count]) => ({ name, count }))
                .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));

            if (el.welcomeTotal) el.welcomeTotal.textContent = state.allFiles.length;
            updateLanguageCounts();
            renderTopicsPicker();
            updateProgressUI();
            if (state.currentMode === "CODE") applyFiltersAndRender();
        } catch (err) {
            el.fileList.innerHTML = `<div class="p-4 text-center text-xs text-red-400">Failed to load DSA index.<br><span class="opacity-75">${escapeHtml(err.message)}</span></div>`;
        } finally {
            el.sidebarLoading.classList.add("hidden");
        }
    }

    async function loadSummaries(forceReload = false) {
        try {
            const data = await fetchJsonWithCache("/assets/summaries.json", STORAGE.summariesCache, forceReload);
            state.summaries = data.map(item => ({
                ...item,
                DisplayName: formatDisplayName(item.name),
                SearchName: formatDisplayName(item.name).toLowerCase(),
                type: "summary"
            }));
            el.sumCount.textContent = state.summaries.length;
            if (state.currentMode === "SUMMARY") applyFiltersAndRender();
        } catch (e) {
            console.warn("Summaries load failed:", e);
        }
    }

    async function loadCheatsheets(forceReload = false) {
        try {
            const data = await fetchJsonWithCache("/assets/cheatsheet.json", STORAGE.cheatsheetCache, forceReload);
            state.cheatsheets = data.map(item => ({
                ...item,
                DisplayName: item.title,
                SearchName: `${item.title} ${item.summary || ""} ${(item.tags || []).join(" ")} ${item.level || ""}`.toLowerCase(),
                type: "cheatsheet"
            }));
            el.csCount.textContent = state.cheatsheets.length;
            if (state.currentMode === "CHEATSHEET") applyFiltersAndRender();
        } catch (e) {
            console.warn("Cheatsheet load failed:", e);
        }
    }

    // ============================================================
    // Progress UI
    // ============================================================
    function updateLanguageCounts() {
        const javaCnt = state.allFiles.filter(f => f.language === "java").length;
        const pyCnt = state.allFiles.filter(f => f.language === "python").length;
        el.langPills.querySelector('[data-lang="ALL"]').textContent = `All (${state.allFiles.length})`;
        el.langPills.querySelector('[data-lang="java"]').textContent = `Java (${javaCnt})`;
        el.langPills.querySelector('[data-lang="python"]').textContent = `Python (${pyCnt})`;
    }

    function updateProgressUI() {
        const total = state.allFiles.length || 0;
        let revised = 0, review = 0;
        for (const f of state.allFiles) {
            const s = state.revision.status[f.name];
            if (s === "revised") revised++;
            else if (s === "review") review++;
        }
        const starred = state.allFiles.filter(f => state.revision.starred.has(f.name)).length;
        el.progressText.textContent = `${revised} / ${total}`;
        el.statRevised.textContent = revised;
        el.statReview.textContent = review;
        el.statStarred.textContent = starred;
        el.progressBarRevised.style.width = total ? `${(revised / total) * 100}%` : "0%";
        el.progressBarReview.style.width = total ? `${(review / total) * 100}%` : "0%";
    }

    // ============================================================
    // Filtering & Sorting
    // ============================================================
    function applyFiltersAndRender() {
        const q = state.searchQuery.trim().toLowerCase();
        const terms = q ? q.split(/[\s,]+/).filter(Boolean) : [];

        if (state.currentMode === "CODE") {
            const now = Date.now();
            const daysMs = state.filters.dateDays === "ALL" ? null : parseInt(state.filters.dateDays, 10) * 86400000;

            let list = state.allFiles.filter(item => {
                if (state.filters.lang !== "ALL" && item.language !== state.filters.lang) return false;

                const revStatus = state.revision.status[item.name] || null;
                if (state.filters.status === "UNSEEN" && revStatus !== null) return false;
                if (state.filters.status === "revised" && revStatus !== "revised") return false;
                if (state.filters.status === "review" && revStatus !== "review") return false;
                if (state.filters.status === "STARRED" && !state.revision.starred.has(item.name)) return false;

                if (daysMs !== null && (now - item.dateMs) > daysMs) return false;

                if (state.filters.topics.size > 0) {
                    const itemTopics = new Set(item.topics || []);
                    const selected = Array.from(state.filters.topics);
                    const ok = state.filters.topicMatch === "ALL"
                        ? selected.every(t => itemTopics.has(t))
                        : selected.some(t => itemTopics.has(t));
                    if (!ok) return false;
                }

                if (terms.length > 0) {
                    return terms.every(term =>
                        item.SearchName.includes(term) ||
                        item.name.toLowerCase().includes(term) ||
                        (item.problemNo && String(item.problemNo).includes(term)) ||
                        (item.language && item.language.toLowerCase().includes(term)) ||
                        (item.topics && item.topics.some(t => t.toLowerCase().includes(term)))
                    );
                }
                return true;
            });

            list.sort((a, b) => {
                const nameComp = a.DisplayName.localeCompare(b.DisplayName, undefined, { numeric: true, sensitivity: "base" });
                switch (state.sortMode) {
                    case "DATE_NEW": return (b.dateMs - a.dateMs) || nameComp;
                    case "DATE_OLD": return (a.dateMs - b.dateMs) || nameComp;
                    case "PROBLEM_ASC": return ((a.problemNo || 999999) - (b.problemNo || 999999)) || nameComp;
                    case "PROBLEM_DESC": return ((b.problemNo || 0) - (a.problemNo || 0)) || nameComp;
                    case "TITLE_ASC": return nameComp;
                    case "REVIEW_FIRST": {
                        const rank = f => state.revision.status[f.name] === "review" ? 0
                            : (state.revision.starred.has(f.name) ? 1
                            : (state.revision.status[f.name] === "revised" ? 3 : 2));
                        return (rank(a) - rank(b)) || (b.dateMs - a.dateMs);
                    }
                    default: return 0;
                }
            });

            state.filteredFiles = list;
            el.fileCount.textContent = list.length;
            renderActiveChips();
            renderList(list, q);
        } else if (state.currentMode === "SUMMARY") {
            let list = state.summaries.filter(item =>
                terms.length === 0 || terms.every(t => item.SearchName.includes(t))
            );
            state.filteredSummaries = list;
            el.sumCount.textContent = list.length;
            renderList(list, q);
        } else {
            let list = state.cheatsheets.filter(item => {
                if (state.filters.level !== "ALL" && item.level !== state.filters.level) return false;
                if (terms.length === 0) return true;
                return terms.every(t => item.SearchName.includes(t));
            });
            state.filteredCheatsheets = list;
            el.csCount.textContent = list.length;
            renderList(list, q);
        }
    }

    function renderTopicsPicker() {
        const filterQ = (el.topicSearchInput.value || "").trim().toLowerCase();
        const topics = state.allTopics.filter(t => !filterQ || t.name.toLowerCase().includes(filterQ));
        el.topicsGrid.innerHTML = "";
        const frag = document.createDocumentFragment();
        topics.forEach(t => {
            const btn = document.createElement("button");
            btn.type = "button";
            const active = state.filters.topics.has(t.name);
            btn.className = `pill ${active ? "active" : ""}`;
            btn.innerHTML = `<span>${escapeHtml(t.name)}</span><span class="opacity-60 font-mono text-[9px]">${t.count}</span>`;
            btn.addEventListener("click", () => {
                if (state.filters.topics.has(t.name)) state.filters.topics.delete(t.name);
                else state.filters.topics.add(t.name);
                updateTopicHeaderControls();
                renderTopicsPicker();
                applyFiltersAndRender();
            });
            frag.appendChild(btn);
        });
        el.topicsGrid.appendChild(frag);
        updateTopicHeaderControls();
    }

    function updateTopicHeaderControls() {
        const count = state.filters.topics.size;
        el.selectedTopicsCount.textContent = count > 0 ? `(${count})` : "";
        el.topicMatchModeBtn.classList.toggle("hidden", count < 2);
        el.topicMatchModeBtn.textContent = state.filters.topicMatch;

        const hasAnyFilter =
            state.filters.lang !== "ALL" ||
            state.filters.status !== "ALL" ||
            state.filters.dateDays !== "ALL" ||
            count > 0 ||
            state.searchQuery.trim().length > 0;
        el.clearFiltersBtn.classList.toggle("hidden", !hasAnyFilter);
    }

    function renderActiveChips() {
        const chips = [];
        if (state.filters.lang !== "ALL") chips.push({ label: `Lang: ${state.filters.lang}`, clear: () => setLangFilter("ALL") });
        if (state.filters.status !== "ALL") chips.push({ label: `Status: ${state.filters.status}`, clear: () => setStatusFilter("ALL") });
        if (state.filters.dateDays !== "ALL") chips.push({ label: `Last ${state.filters.dateDays}d`, clear: () => { state.filters.dateDays = "ALL"; el.dateFilterSelect.value = "ALL"; applyFiltersAndRender(); } });
        state.filters.topics.forEach(t => {
            chips.push({
                label: t,
                clear: () => {
                    state.filters.topics.delete(t);
                    renderTopicsPicker();
                    applyFiltersAndRender();
                }
            });
        });

        el.activeChips.innerHTML = "";
        if (chips.length === 0) {
            el.activeChips.classList.add("hidden");
            return;
        }
        el.activeChips.classList.remove("hidden");
        chips.forEach(c => {
            const chip = document.createElement("button");
            chip.type = "button";
            chip.className = "pill active";
            chip.innerHTML = `<span>${escapeHtml(c.label)}</span><span class="opacity-70">×</span>`;
            chip.addEventListener("click", c.clear);
            el.activeChips.appendChild(chip);
        });
    }

    function setLangFilter(lang) {
        state.filters.lang = lang;
        el.langPills.querySelectorAll(".pill").forEach(b => b.classList.toggle("active", b.dataset.lang === lang));
        updateTopicHeaderControls();
        applyFiltersAndRender();
    }

    function setStatusFilter(status) {
        state.filters.status = status;
        el.statusPills.querySelectorAll(".pill").forEach(b => b.classList.toggle("active", b.dataset.status === status));
        updateTopicHeaderControls();
        applyFiltersAndRender();
    }

    function setLevelFilter(level) {
        state.filters.level = level;
        el.levelPills.querySelectorAll(".pill").forEach(b => b.classList.toggle("active", b.dataset.level === level));
        applyFiltersAndRender();
    }

    function resetAllFilters() {
        state.searchQuery = "";
        el.searchInput.value = "";
        if (el.searchInputMobile) el.searchInputMobile.value = "";
        state.filters.lang = "ALL";
        state.filters.status = "ALL";
        state.filters.dateDays = "ALL";
        state.filters.topics.clear();
        state.filters.topicMatch = "ANY";
        el.dateFilterSelect.value = "ALL";
        el.langPills.querySelectorAll(".pill").forEach(b => b.classList.toggle("active", b.dataset.lang === "ALL"));
        el.statusPills.querySelectorAll(".pill").forEach(b => b.classList.toggle("active", b.dataset.status === "ALL"));
        renderTopicsPicker();
        applyFiltersAndRender();
    }

    // ============================================================
    // List Rendering
    // ============================================================
    function highlightText(text, query) {
        const safe = escapeHtml(text);
        if (!query) return safe;
        const terms = query.split(/[\s,]+/).filter(Boolean).map(t => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
        if (terms.length === 0) return safe;
        const regex = new RegExp(`(${terms.join("|")})`, "gi");
        return safe.replace(regex, '<mark class="bg-transparent text-[var(--primary)] font-semibold">$1</mark>');
    }

    function renderList(items, query = "") {
        el.fileList.innerHTML = "";
        if (items.length === 0) {
            el.fileList.innerHTML = `<div class="p-6 text-center text-xs text-[var(--text-muted)]">No matches found.<br><button id="empty-reset-btn" class="mt-2 text-[var(--primary)] font-mono hover:underline">Reset filters</button></div>`;
            const btn = document.getElementById("empty-reset-btn");
            if (btn) btn.addEventListener("click", resetAllFilters);
            return;
        }

        const frag = document.createDocumentFragment();
        items.forEach(item => {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.dataset.id = item.name;
            btn.className = "file-item w-full text-left flex items-start gap-2.5 p-2.5 cursor-pointer relative";
            if (state.currentFile === item.name) btn.classList.add("active");

            // Active vertical accent bar
            const bar = document.createElement("span");
            bar.className = "file-accent-bar absolute left-0 top-2 bottom-2 w-[2px] rounded-full opacity-0 transition-opacity";
            bar.style.background = "var(--primary)";
            btn.appendChild(bar);

            if (state.currentMode === "CODE") {
                const rev = state.revision.status[item.name];
                const isStar = state.revision.starred.has(item.name);
                const hasNote = Boolean((state.revision.notes[item.name] || "").trim());

                const dot = document.createElement("span");
                dot.className = "w-2 h-2 rounded-full mt-1.5 shrink-0";
                dot.style.background = rev === "revised" ? "var(--status-revised)"
                    : rev === "review" ? "var(--status-review)"
                    : "var(--border-strong)";
                btn.appendChild(dot);

                const body = document.createElement("div");
                body.className = "flex-1 min-w-0";

                const titleRow = document.createElement("div");
                titleRow.className = "flex items-center gap-1.5";
                const title = document.createElement("div");
                title.className = "file-title text-[13px] font-medium text-[var(--text-secondary)] truncate flex-1";
                title.innerHTML = highlightText(item.DisplayName, query);
                titleRow.appendChild(title);
                if (isStar) {
                    const star = document.createElement("span");
                    star.className = "text-[11px] shrink-0";
                    star.style.color = "var(--status-star)";
                    star.textContent = "★";
                    titleRow.appendChild(star);
                }
                if (hasNote) {
                    const noteDot = document.createElement("span");
                    noteDot.className = "text-[10px] font-mono text-[var(--primary)] shrink-0";
                    noteDot.title = "Has personal note";
                    noteDot.textContent = "•";
                    titleRow.appendChild(noteDot);
                }
                body.appendChild(titleRow);

                const meta = document.createElement("div");
                meta.className = "flex items-center flex-wrap gap-1.5 mt-1 text-[10px] font-mono";
                if (item.problemNo) {
                    const no = document.createElement("span");
                    no.className = "text-[var(--text-muted)]";
                    no.textContent = `#${item.problemNo}`;
                    meta.appendChild(no);
                }
                const lang = document.createElement("span");
                lang.style.color = item.language === "python" ? "var(--lang-python)" : "var(--lang-java)";
                lang.textContent = item.language === "python" ? "PY" : "JAVA";
                meta.appendChild(lang);

                if (item.displayDate) {
                    const d = document.createElement("span");
                    d.className = "text-[var(--text-subtle)]";
                    d.textContent = item.displayDate;
                    meta.appendChild(d);
                }
                body.appendChild(meta);

                if (item.topics && item.topics.length > 0) {
                    const tagRow = document.createElement("div");
                    tagRow.className = "flex flex-wrap gap-1 mt-1.5";
                    item.topics.slice(0, 2).forEach(t => {
                        const tag = document.createElement("span");
                        tag.className = "text-[9.5px] px-1.5 py-0.5 rounded bg-[var(--secondary)] text-[var(--text-muted)]";
                        tag.textContent = t;
                        tagRow.appendChild(tag);
                    });
                    if (item.topics.length > 2) {
                        const more = document.createElement("span");
                        more.className = "text-[9.5px] px-1 py-0.5 text-[var(--text-subtle)] font-mono";
                        more.textContent = `+${item.topics.length - 2}`;
                        tagRow.appendChild(more);
                    }
                    body.appendChild(tagRow);
                }
                btn.appendChild(body);
            } else if (state.currentMode === "CHEATSHEET") {
                const num = document.createElement("span");
                num.className = "font-mono text-[11px] text-[var(--text-subtle)] mt-0.5 w-5 shrink-0";
                num.textContent = String(item.order).padStart(2, "0");
                btn.appendChild(num);

                const body = document.createElement("div");
                body.className = "flex-1 min-w-0";
                const title = document.createElement("div");
                title.className = "file-title text-[13px] font-medium text-[var(--text-secondary)] leading-snug";
                title.innerHTML = highlightText(item.title, query);
                body.appendChild(title);

                const meta = document.createElement("div");
                meta.className = "flex items-center gap-1.5 mt-1";
                const lvlClass = `badge-${(item.level || "core").toLowerCase()}`;
                const badge = document.createElement("span");
                badge.className = `text-[9.5px] font-mono px-1.5 py-0.5 rounded-full ${lvlClass}`;
                badge.textContent = item.level;
                meta.appendChild(badge);
                body.appendChild(meta);
                btn.appendChild(body);
            } else {
                const body = document.createElement("div");
                body.className = "flex-1 min-w-0";
                const title = document.createElement("div");
                title.className = "file-title text-[13px] font-medium text-[var(--text-secondary)] truncate";
                title.innerHTML = highlightText(item.DisplayName, query);
                body.appendChild(title);
                const meta = document.createElement("div");
                meta.className = "text-[10px] font-mono text-[var(--text-subtle)] mt-0.5";
                meta.textContent = `${(item.size / 1024).toFixed(1)} KB · Markdown`;
                body.appendChild(meta);
                btn.appendChild(body);
            }

            btn.addEventListener("click", () => {
                loadItem(item);
                if (window.innerWidth < 768) closeSidebar();
            });
            frag.appendChild(btn);
        });
        el.fileList.appendChild(frag);
    }

    function highlightActiveSidebarItem() {
        el.fileList.querySelectorAll(".file-item").forEach(b => {
            b.classList.toggle("active", b.dataset.id === state.currentFile);
        });
    }

    // ============================================================
    // Mode Switching
    // ============================================================
    function switchMode(mode, options = {}) {
        const { updateUrl = true, autoOpenFirst = true } = options;
        if (state.currentMode === mode && !options.force) return;
        state.currentMode = mode;
        state.currentFile = null;

        el.modeCode.classList.toggle("active", mode === "CODE");
        el.modeSummary.classList.toggle("active", mode === "SUMMARY");
        el.modeCheatsheet.classList.toggle("active", mode === "CHEATSHEET");

        el.progressPanel.classList.toggle("hidden", mode !== "CODE");
        el.problemsFilters.classList.toggle("hidden", mode !== "CODE");
        el.cheatsheetFilters.classList.toggle("hidden", mode !== "CHEATSHEET");
        el.summariesHeader.classList.toggle("hidden", mode !== "SUMMARY");

        el.problemActions.classList.add("hidden");
        el.problemActions.classList.remove("flex");
        el.docActions.classList.add("hidden");
        el.docActions.classList.remove("flex");
        el.problemMetaBar.classList.add("hidden");
        el.notesDrawer.classList.add("hidden");
        el.intuitionPanel.classList.add("hidden");
        el.leetcodeLink.classList.add("hidden");
        el.leetcodeLink.classList.remove("inline-flex");
        el.activeBadge.classList.add("hidden");
        el.codeWrapper.classList.add("hidden");
        el.markdownWrapper.classList.add("hidden");
        el.docToc.classList.add("hidden");
        el.docToc.classList.remove("xl:block");

        el.emptyState.classList.remove("hidden");
        el.activeFilename.textContent =
            mode === "CODE" ? "Select a problem to revise"
            : mode === "SUMMARY" ? "Select an engineering summary"
            : "Select a cheatsheet module";
        el.langIndicator.textContent =
            mode === "CODE" ? "CODE"
            : mode === "SUMMARY" ? "MARKDOWN"
            : "CHEATSHEET";

        applyFiltersAndRender();

        if (updateUrl) pushRoute(mode, null);

        // Auto-open first cheatsheet module for instant zero-click revision
        if (autoOpenFirst && mode === "CHEATSHEET" && state.filteredCheatsheets.length > 0) {
            loadItem(state.filteredCheatsheets[0], { updateUrl, replaceUrl: true });
        }
    }

    // ============================================================
    // Loading Content
    // ============================================================
    async function loadItem(item, options = {}) {
        const { updateUrl = true, replaceUrl = false } = options;
        state.currentFile = item.name;
        highlightActiveSidebarItem();
        el.emptyState.classList.add("hidden");
        el.codeContainer.scrollTop = 0;

        if (updateUrl) pushRoute(state.currentMode, item, replaceUrl);
        else updateDocumentTitle(state.currentMode, item);

        if (state.currentMode === "CODE") {
            await loadProblem(item);
        } else {
            await loadMarkdownDoc(item);
        }
    }

    async function loadProblem(item) {
        el.markdownWrapper.classList.add("hidden");
        el.docActions.classList.add("hidden");
        el.docActions.classList.remove("flex");
        el.docToc.classList.add("hidden");
        el.docToc.classList.remove("xl:block");

        el.codeWrapper.classList.remove("hidden");
        el.problemActions.classList.remove("hidden");
        el.problemActions.classList.add("flex");
        el.problemMetaBar.classList.remove("hidden");

        el.activeFilename.textContent = item.DisplayName;
        if (item.problemNo) {
            el.activeBadge.textContent = `#${item.problemNo}`;
            el.activeBadge.classList.remove("hidden");
        } else {
            el.activeBadge.classList.add("hidden");
        }

        if (item.problemUrl) {
            el.leetcodeLink.href = item.problemUrl;
            el.leetcodeLink.classList.remove("hidden");
            el.leetcodeLink.classList.add("inline-flex");
        } else {
            el.leetcodeLink.classList.add("hidden");
            el.leetcodeLink.classList.remove("inline-flex");
        }

        el.activeDate.textContent = item.displayDate ? `Solved ${item.displayDate}` : "";

        // Clickable topic badges (click to filter!)
        el.activeTopics.innerHTML = "";
        (item.topics || []).forEach(t => {
            const pill = document.createElement("button");
            pill.type = "button";
            pill.className = "pill";
            pill.textContent = t;
            pill.title = `Filter by ${t}`;
            pill.addEventListener("click", () => {
                state.filters.topics.add(t);
                renderTopicsPicker();
                applyFiltersAndRender();
            });
            el.activeTopics.appendChild(pill);
        });

        syncRevisionButtons();
        el.notesTextarea.value = state.revision.notes[item.name] || "";
        el.notesDrawer.classList.toggle("hidden", !state.showNotes);
        applyBlindRecallUI();

        const cacheKey = `codex_content_${item.name}`;
        const cached = Cache.get(cacheKey);
        let content = null;

        if (cached && cached.timestamp === item.timestamp) {
            content = cached.content;
        } else {
            el.codeContent.textContent = "Loading...";
            try {
                const res = await fetch(`/dsa/${item.name}`);
                if (!res.ok) throw new Error(`HTTP ${res.status}`);
                content = await res.text();
                Cache.save(cacheKey, { timestamp: item.timestamp, content });
            } catch (e) {
                content = cached ? cached.content : `// Error loading file: ${e.message}`;
            }
        }

        state.currentCodeRaw = content;
        const logicNote = extractLogicNote(content);
        if (logicNote) {
            el.intuitionToggle.classList.remove("hidden");
            el.intuitionText.textContent = logicNote;
            el.intuitionToggle.textContent = state.showIntuition ? "Hide Intuition" : "Show Intuition";
            el.intuitionPanel.classList.toggle("hidden", !state.showIntuition);
        } else {
            el.intuitionToggle.classList.add("hidden");
            el.intuitionPanel.classList.add("hidden");
        }

        renderCode(content, item.language || "java");
    }

    function renderCode(code, language = "java") {
        el.codeContent.textContent = code;
        el.codeContent.className = `language-${language}`;
        el.langIndicator.textContent = language.toUpperCase();
        if (window.Prism) {
            Prism.highlightElement(el.codeContent);
            setTimeout(() => {
                el.codeContent.querySelectorAll(".token.comment").forEach(comment => {
                    const text = comment.textContent;
                    const urlRegex = /(https?:\/\/[^\s]+)/g;
                    if (urlRegex.test(text)) {
                        comment.innerHTML = escapeHtml(text).replace(urlRegex, url =>
                            `<a href="${url}" target="_blank" rel="noopener noreferrer" class="comment-link">${url}</a>`
                        );
                    }
                });
            }, 0);
        }
    }

    async function loadMarkdownDoc(item) {
        el.codeWrapper.classList.add("hidden");
        el.problemActions.classList.add("hidden");
        el.problemActions.classList.remove("flex");
        el.problemMetaBar.classList.add("hidden");
        el.notesDrawer.classList.add("hidden");
        el.intuitionPanel.classList.add("hidden");
        el.leetcodeLink.classList.add("hidden");
        el.leetcodeLink.classList.remove("inline-flex");

        el.markdownWrapper.classList.remove("hidden");
        el.docActions.classList.remove("hidden");
        el.docActions.classList.add("flex");

        el.activeFilename.textContent = item.DisplayName;
        if (state.currentMode === "CHEATSHEET") {
            el.activeBadge.textContent = item.level || "GUIDE";
            el.activeBadge.classList.remove("hidden");
            el.langIndicator.textContent = `MODULE ${String(item.order).padStart(2, "0")}`;
        } else {
            el.activeBadge.classList.add("hidden");
            el.langIndicator.textContent = "MARKDOWN";
        }

        // Meta Banner for Cheatsheet (summary + "Practice matching problems" cross-links)
        if (state.currentMode === "CHEATSHEET") {
            const matchingTopics = (item.tags || []).filter(tag =>
                state.allTopics.some(t => t.name.toLowerCase() === tag.toLowerCase())
            );
            const lvlClass = `badge-${(item.level || "core").toLowerCase()}`;
            el.docMetaBanner.innerHTML = `
                <div class="flex items-center gap-2 mb-2 flex-wrap">
                    <span class="font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--text-muted)]">Module ${String(item.order).padStart(2, "0")} · ${escapeHtml(item.category || "")}</span>
                    <span class="text-[10px] font-mono px-2 py-0.5 rounded-full ${lvlClass}">${escapeHtml(item.level || "")}</span>
                </div>
                ${item.summary ? `<p class="text-sm text-[var(--text-muted)] mb-3">${escapeHtml(item.summary)}</p>` : ""}
                ${matchingTopics.length > 0 ? `
                    <div class="flex items-center gap-1.5 flex-wrap">
                        <span class="text-[10px] font-mono uppercase tracking-[0.12em] text-[var(--text-subtle)] mr-1">Practice solved:</span>
                        ${matchingTopics.map(t => `<button type="button" class="pill practice-topic-btn" data-topic="${escapeHtml(t)}">${escapeHtml(t)} →</button>`).join("")}
                    </div>` : ""}
            `;
            el.docMetaBanner.classList.remove("hidden");
            el.docMetaBanner.querySelectorAll(".practice-topic-btn").forEach(btn => {
                btn.addEventListener("click", () => {
                    const topic = btn.dataset.topic;
                    const exact = state.allTopics.find(t => t.name.toLowerCase() === topic.toLowerCase());
                    state.filters.topics.clear();
                    if (exact) state.filters.topics.add(exact.name);
                    switchMode("CODE");
                    renderTopicsPicker();
                });
            });
        } else {
            el.docMetaBanner.classList.add("hidden");
        }

        const folder = state.currentMode === "CHEATSHEET" ? "cheatsheet" : "Summaries";
        const cacheKey = `codex_doc_${folder}_${item.name}`;
        const cached = Cache.get(cacheKey);
        let rawMd = null;

        if (cached && cached.timestamp === item.timestamp) {
            rawMd = cached.content;
        } else {
            el.markdownContent.innerHTML = `<div class="py-12 text-center font-mono text-xs text-[var(--text-muted)]">Loading...</div>`;
            try {
                const res = await fetch(`/${folder}/${item.name}`);
                if (!res.ok) throw new Error(`HTTP ${res.status}`);
                rawMd = await res.text();
                Cache.save(cacheKey, { timestamp: item.timestamp || Date.now(), content: rawMd });
            } catch (e) {
                rawMd = cached ? cached.content : `> Failed to load document: ${e.message}`;
            }
        }

        const cleanMd = stripFrontmatter(rawMd);
        if (window.marked) {
            el.markdownContent.innerHTML = marked.parse(cleanMd);
        } else {
            el.markdownContent.textContent = cleanMd;
        }

        enhanceRenderedMarkdown();
    }

    function enhanceRenderedMarkdown() {
        // Assign heading IDs + build TOC
        const headings = el.markdownContent.querySelectorAll("h2, h3");
        el.tocList.innerHTML = "";
        headings.forEach((h, idx) => {
            const id = slugifyHeading(h.textContent) || `sec-${idx}`;
            h.id = id;
            const a = document.createElement("a");
            a.href = `#${id}`;
            a.className = `block truncate transition-colors hover:text-[var(--primary)] ${h.tagName === "H3" ? "pl-3 text-[var(--text-subtle)] text-[11px]" : "text-[var(--text-muted)] font-medium"}`;
            a.textContent = h.textContent;
            a.addEventListener("click", (e) => {
                e.preventDefault();
                h.scrollIntoView({ behavior: "smooth", block: "start" });
            });
            el.tocList.appendChild(a);
        });

        const hasToc = headings.length >= 2 && state.showToc;
        el.docToc.classList.toggle("xl:block", hasToc);

        // Wrap code blocks with sleek lang bar + Copy button + Prism highlight
        el.markdownContent.querySelectorAll("pre").forEach(pre => {
            if (pre.parentElement && pre.parentElement.classList.contains("md-code-wrap")) return;
            const code = pre.querySelector("code");
            const langMatch = code ? (code.className || "").match(/language-([\w+-]+)/) : null;
            const lang = langMatch ? langMatch[1] : "text";

            const wrap = document.createElement("div");
            wrap.className = "md-code-wrap";

            const bar = document.createElement("div");
            bar.className = "md-code-bar";
            bar.innerHTML = `<span class="font-mono text-[10px] uppercase tracking-[0.1em] text-[var(--text-subtle)]">${escapeHtml(lang)}</span>`;
            const copyBtn = document.createElement("button");
            copyBtn.type = "button";
            copyBtn.className = "md-copy-btn";
            copyBtn.textContent = "Copy";
            copyBtn.addEventListener("click", async () => {
                try {
                    await navigator.clipboard.writeText(code ? code.textContent : pre.textContent);
                    copyBtn.textContent = "Copied";
                    setTimeout(() => copyBtn.textContent = "Copy", 1400);
                } catch (e) {}
            });
            bar.appendChild(copyBtn);

            pre.parentNode.insertBefore(wrap, pre);
            wrap.appendChild(bar);
            wrap.appendChild(pre);

            if (code && window.Prism) {
                Prism.highlightElement(code);
            }
        });
    }

    // ============================================================
    // Revision Actions
    // ============================================================
    function syncRevisionButtons() {
        const name = state.currentFile;
        const s = name ? state.revision.status[name] : null;
        const isStar = name ? state.revision.starred.has(name) : false;

        el.btnRevised.className = "icon-btn";
        el.btnReview.className = "icon-btn";
        el.btnStar.className = "icon-btn icon-btn-square";

        if (s === "revised") {
            el.btnRevised.style.background = "var(--status-revised-soft)";
            el.btnRevised.style.color = "var(--status-revised)";
            el.btnRevised.style.borderColor = "var(--status-revised-border)";
        } else {
            el.btnRevised.style.cssText = "";
        }
        if (s === "review") {
            el.btnReview.style.background = "var(--status-review-soft)";
            el.btnReview.style.color = "var(--status-review)";
            el.btnReview.style.borderColor = "var(--status-review-border)";
        } else {
            el.btnReview.style.cssText = "";
        }
        if (isStar) {
            el.btnStar.style.background = "var(--status-star-soft)";
            el.btnStar.style.color = "var(--status-star)";
            el.btnStar.style.borderColor = "rgba(229,184,105,0.4)";
        } else {
            el.btnStar.style.cssText = "";
        }
        el.btnBlind.classList.toggle("active", state.blindRecall);
        el.btnNotes.classList.toggle("active", state.showNotes);
    }

    function toggleStatus(targetStatus) {
        if (!state.currentFile || state.currentMode !== "CODE") return;
        const cur = state.revision.status[state.currentFile];
        if (cur === targetStatus) delete state.revision.status[state.currentFile];
        else state.revision.status[state.currentFile] = targetStatus;
        saveRevisionStore();
        syncRevisionButtons();
        updateProgressUI();
        applyFiltersAndRender();
        highlightActiveSidebarItem();
    }

    function toggleStar() {
        if (!state.currentFile || state.currentMode !== "CODE") return;
        if (state.revision.starred.has(state.currentFile)) state.revision.starred.delete(state.currentFile);
        else state.revision.starred.add(state.currentFile);
        saveRevisionStore();
        syncRevisionButtons();
        updateProgressUI();
        applyFiltersAndRender();
        highlightActiveSidebarItem();
    }

    function applyBlindRecallUI() {
        el.codePre.classList.toggle("code-blurred", state.blindRecall);
        el.blindOverlay.classList.toggle("hidden", !state.blindRecall);
        el.btnBlind.classList.toggle("active", state.blindRecall);
    }

    function toggleBlindRecall(forceVal) {
        if (state.currentMode !== "CODE") return;
        state.blindRecall = typeof forceVal === "boolean" ? forceVal : !state.blindRecall;
        applyBlindRecallUI();
    }

    function navigateRelative(delta) {
        const list = state.currentMode === "CODE" ? state.filteredFiles
            : state.currentMode === "SUMMARY" ? state.filteredSummaries
            : state.filteredCheatsheets;
        if (list.length === 0) return;
        const idx = list.findIndex(item => item.name === state.currentFile);
        const nextIdx = idx === -1 ? 0 : (idx + delta + list.length) % list.length;
        loadItem(list[nextIdx]);
    }

    function pickRandomProblem() {
        if (state.currentMode !== "CODE") switchMode("CODE");
        const pool = state.filteredFiles.length > 0 ? state.filteredFiles : state.allFiles;
        if (pool.length === 0) return;
        let pick = pool[Math.floor(Math.random() * pool.length)];
        if (pool.length > 1 && pick.name === state.currentFile) {
            pick = pool[(pool.indexOf(pick) + 1) % pool.length];
        }
        loadItem(pick);
    }

    // ============================================================
    // Sidebar Mobile & Resizer
    // ============================================================
    function toggleSidebar() {
        const isClosed = el.sidebar.classList.contains("-translate-x-full");
        if (isClosed) {
            el.sidebar.classList.remove("-translate-x-full");
            el.sidebarBackdrop.classList.remove("hidden");
            requestAnimationFrame(() => el.sidebarBackdrop.classList.remove("opacity-0"));
        } else {
            closeSidebar();
        }
    }

    function closeSidebar() {
        if (!el.sidebar.classList.contains("-translate-x-full")) {
            el.sidebar.classList.add("-translate-x-full");
            el.sidebarBackdrop.classList.add("opacity-0");
            setTimeout(() => el.sidebarBackdrop.classList.add("hidden"), 250);
        }
    }

    // ============================================================
    // Event Listeners
    // ============================================================
    function setupEventListeners() {
        el.modeCode.addEventListener("click", () => switchMode("CODE"));
        el.modeSummary.addEventListener("click", () => switchMode("SUMMARY"));
        el.modeCheatsheet.addEventListener("click", () => switchMode("CHEATSHEET"));

        const onSearch = debounce((val) => {
            state.searchQuery = val;
            updateTopicHeaderControls();
            applyFiltersAndRender();
            el.searchSpinner.classList.add("hidden");
        }, 160);

        const handleInput = (e) => {
            el.searchSpinner.classList.remove("hidden");
            if (e.target === el.searchInput && el.searchInputMobile) el.searchInputMobile.value = e.target.value;
            if (e.target === el.searchInputMobile && el.searchInput) el.searchInput.value = e.target.value;
            onSearch(e.target.value);
        };
        el.searchInput.addEventListener("input", handleInput);
        if (el.searchInputMobile) el.searchInputMobile.addEventListener("input", handleInput);

        el.langPills.addEventListener("click", (e) => {
            const btn = e.target.closest("[data-lang]");
            if (btn) setLangFilter(btn.dataset.lang);
        });
        el.statusPills.addEventListener("click", (e) => {
            const btn = e.target.closest("[data-status]");
            if (btn) setStatusFilter(btn.dataset.status);
        });
        el.levelPills.addEventListener("click", (e) => {
            const btn = e.target.closest("[data-level]");
            if (btn) setLevelFilter(btn.dataset.level);
        });

        el.dateFilterSelect.addEventListener("change", (e) => {
            state.filters.dateDays = e.target.value;
            updateTopicHeaderControls();
            applyFiltersAndRender();
        });
        el.sortSelect.addEventListener("change", (e) => {
            state.sortMode = e.target.value;
            applyFiltersAndRender();
        });

        el.topicsToggleBtn.addEventListener("click", () => {
            const open = el.topicsDrawer.classList.toggle("hidden") === false;
            el.topicsChevron.style.transform = open ? "rotate(90deg)" : "";
        });
        el.topicSearchInput.addEventListener("input", debounce(renderTopicsPicker, 120));
        el.topicMatchModeBtn.addEventListener("click", () => {
            state.filters.topicMatch = state.filters.topicMatch === "ANY" ? "ALL" : "ANY";
            updateTopicHeaderControls();
            applyFiltersAndRender();
        });
        el.clearFiltersBtn.addEventListener("click", resetAllFilters);

        // Header actions
        el.themeToggle.addEventListener("click", () => {
            applyTheme(document.documentElement.classList.contains("light") ? "dark" : "light");
        });
        el.refreshBtn.addEventListener("click", () => Promise.all([loadFiles(true), loadSummaries(true), loadCheatsheets(true)]));
        el.randomBtn.addEventListener("click", pickRandomProblem);
        el.welcomeRandom.addEventListener("click", pickRandomProblem);
        el.welcomeCheatsheet.addEventListener("click", () => switchMode("CHEATSHEET"));

        // Revision controls
        el.btnRevised.addEventListener("click", () => toggleStatus("revised"));
        el.btnReview.addEventListener("click", () => toggleStatus("review"));
        el.btnStar.addEventListener("click", toggleStar);
        el.btnBlind.addEventListener("click", () => toggleBlindRecall());
        el.btnReveal.addEventListener("click", () => toggleBlindRecall(false));
        el.btnPrev.addEventListener("click", () => navigateRelative(-1));
        el.btnNext.addEventListener("click", () => navigateRelative(1));
        el.btnNotes.addEventListener("click", () => {
            state.showNotes = !state.showNotes;
            el.notesDrawer.classList.toggle("hidden", !state.showNotes);
            syncRevisionButtons();
            if (state.showNotes) el.notesTextarea.focus();
        });
        el.notesTextarea.addEventListener("input", debounce(() => {
            if (!state.currentFile) return;
            const val = el.notesTextarea.value;
            if (val.trim()) state.revision.notes[state.currentFile] = val;
            else delete state.revision.notes[state.currentFile];
            saveRevisionStore();
            el.notesSavedHint.textContent = "Saved ✓";
            setTimeout(() => el.notesSavedHint.textContent = "Auto-saved", 1200);
        }, 250));

        el.intuitionToggle.addEventListener("click", () => {
            state.showIntuition = !state.showIntuition;
            el.intuitionPanel.classList.toggle("hidden", !state.showIntuition);
            el.intuitionToggle.textContent = state.showIntuition ? "Hide Intuition" : "Show Intuition";
        });

        el.btnCopy.addEventListener("click", async () => {
            try {
                await navigator.clipboard.writeText(state.currentCodeRaw || "");
                el.copyLabel.textContent = "Copied";
                setTimeout(() => el.copyLabel.textContent = "Copy", 1400);
            } catch (e) {}
        });

        el.btnTocToggle.addEventListener("click", () => {
            state.showToc = !state.showToc;
            el.docToc.classList.toggle("xl:block", state.showToc);
        });
        el.btnPrint.addEventListener("click", () => window.print());

        // Sidebar mobile + resizer
        el.menuToggle.addEventListener("click", toggleSidebar);
        el.sidebarBackdrop.addEventListener("click", closeSidebar);

        let isResizing = false;
        el.resizer.addEventListener("mousedown", (e) => {
            isResizing = true;
            document.body.style.cursor = "col-resize";
            e.preventDefault();
        });
        document.addEventListener("mousemove", (e) => {
            if (!isResizing) return;
            if (e.clientX >= 240 && e.clientX <= 560) {
                el.sidebar.style.width = `${e.clientX}px`;
            }
        });
        document.addEventListener("mouseup", () => {
            if (isResizing) {
                isResizing = false;
                document.body.style.cursor = "";
            }
        });

        // Modals
        el.shortcutsBtn.addEventListener("click", () => el.shortcutsModal.classList.remove("hidden"));
        el.closeShortcutsModal.addEventListener("click", () => el.shortcutsModal.classList.add("hidden"));
        el.shortcutsModal.addEventListener("click", (e) => {
            if (e.target === el.shortcutsModal) el.shortcutsModal.classList.add("hidden");
        });

        el.progressMenuBtn.addEventListener("click", () => {
            el.progressModalMsg.textContent = "";
            el.progressModal.classList.remove("hidden");
        });
        el.closeProgressModal.addEventListener("click", () => el.progressModal.classList.add("hidden"));
        el.progressModal.addEventListener("click", (e) => {
            if (e.target === el.progressModal) el.progressModal.classList.add("hidden");
        });
        el.exportProgressBtn.addEventListener("click", () => {
            const payload = JSON.stringify({
                status: state.revision.status,
                starred: Array.from(state.revision.starred),
                notes: state.revision.notes,
                exportedAt: new Date().toISOString()
            }, null, 2);
            const blob = new Blob([payload], { type: "application/json" });
            const url = URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = `codex-revision-${new Date().toISOString().slice(0, 10)}.json`;
            a.click();
            URL.revokeObjectURL(url);
            el.progressModalMsg.textContent = "Backup JSON downloaded.";
        });
        el.importProgressInput.addEventListener("change", (e) => {
            const file = e.target.files[0];
            if (!file) return;
            const reader = new FileReader();
            reader.onload = () => {
                try {
                    const parsed = JSON.parse(reader.result);
                    state.revision = {
                        status: parsed.status || {},
                        starred: new Set(parsed.starred || []),
                        notes: parsed.notes || {}
                    };
                    saveRevisionStore();
                    updateProgressUI();
                    syncRevisionButtons();
                    applyFiltersAndRender();
                    el.progressModalMsg.textContent = "Progress imported successfully.";
                } catch (err) {
                    el.progressModalMsg.textContent = "Invalid JSON file.";
                }
            };
            reader.readAsText(file);
        });
        el.resetProgressBtn.addEventListener("click", () => {
            state.revision = { status: {}, starred: new Set(), notes: {} };
            saveRevisionStore();
            updateProgressUI();
            syncRevisionButtons();
            applyFiltersAndRender();
            el.progressModalMsg.textContent = "All local progress cleared.";
        });

        // Keyboard Shortcuts
        document.addEventListener("keydown", (e) => {
            const tag = (e.target.tagName || "").toLowerCase();
            const isTyping = tag === "input" || tag === "textarea" || tag === "select";

            if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
                e.preventDefault();
                el.searchInput.focus();
                return;
            }
            if (e.key === "Escape") {
                el.shortcutsModal.classList.add("hidden");
                el.progressModal.classList.add("hidden");
                if (isTyping) e.target.blur();
                return;
            }
            if (isTyping) return;

            const k = e.key.toLowerCase();
            if (e.key === "/") { e.preventDefault(); el.searchInput.focus(); }
            else if (e.key === "?") { el.shortcutsModal.classList.toggle("hidden"); }
            else if (k === "1") switchMode("CODE");
            else if (k === "2") switchMode("SUMMARY");
            else if (k === "3") switchMode("CHEATSHEET");
            else if (k === "j") navigateRelative(1);
            else if (k === "k") navigateRelative(-1);
            else if (k === "m") toggleStatus("revised");
            else if (k === "r") toggleStatus("review");
            else if (k === "s") toggleStar();
            else if (k === "b") toggleBlindRecall();
            else if (e.key === " " && state.blindRecall) { e.preventDefault(); toggleBlindRecall(false); }
            else if (k === "n" && state.currentMode === "CODE" && state.currentFile) {
                e.preventDefault();
                state.showNotes = !state.showNotes;
                el.notesDrawer.classList.toggle("hidden", !state.showNotes);
                syncRevisionButtons();
                if (state.showNotes) el.notesTextarea.focus();
            }
        });

        window.addEventListener("popstate", () => {
            applyRoute(parseCurrentRoute(), true);
        });

        window.addEventListener("online", () => updateStatus(true));
        window.addEventListener("offline", () => updateStatus(false));
    }
});
