const fs = require('fs');
const path = require('path');

const dsaFolder = path.join(__dirname, '../dsa');
const summariesFolder = path.join(__dirname, '../Summaries');
const cheatsheetFolder = path.join(__dirname, '../cheatsheet');

const dsaOutputFile = path.join(__dirname, '../assets/files.json');
const summariesOutputFile = path.join(__dirname, '../assets/summaries.json');
const cheatsheetOutputFile = path.join(__dirname, '../assets/cheatsheet.json');

// Ensure output directory exists
const outputDir = path.dirname(dsaOutputFile);
if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
}

function parseFrontmatter(content) {
    const match = content.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
    if (!match) return { meta: {}, body: content };
    const meta = {};
    const raw = match[1];
    raw.split(/\r?\n/).forEach(line => {
        const idx = line.indexOf(':');
        if (idx === -1) return;
        const key = line.slice(0, idx).trim();
        let value = line.slice(idx + 1).trim();
        if (value.startsWith('[') && value.endsWith(']')) {
            value = value
                .slice(1, -1)
                .split(',')
                .map(v => v.trim().replace(/^['"]|['"]$/g, ''))
                .filter(Boolean);
        } else {
            value = value.replace(/^['"]|['"]$/g, '');
        }
        meta[key] = value;
    });
    return { meta, body: content.slice(match[0].length) };
}

function extractToc(markdownBody) {
    const toc = [];
    const lines = markdownBody.split(/\r?\n/);
    let inFence = false;
    for (const line of lines) {
        if (/^\s*```/.test(line)) {
            inFence = !inFence;
            continue;
        }
        if (inFence) continue;
        const h = line.match(/^(#{2,3})\s+(.+?)\s*$/);
        if (h) {
            const text = h[2].replace(/`/g, '').trim();
            const slug = text
                .toLowerCase()
                .replace(/[^a-z0-9\s-]/g, '')
                .trim()
                .replace(/\s+/g, '-');
            toc.push({ level: h[1].length, text, slug });
        }
    }
    return toc;
}

try {
    // --- 1. Generate DSA Files Index ---
    const files = fs.readdirSync(dsaFolder);
    const fileList = [];

    files.forEach(file => {
        const fullPath = path.join(dsaFolder, file);
        const stats = fs.statSync(fullPath);

        if (stats.isFile()) {
            let customDate = null;
            let timestamp = stats.mtimeMs;
            let problemNo = null;
            let problemUrl = null;
            let hasLogicNote = false;
            let topics = [];
            let language = 'java';

            try {
                const content = fs.readFileSync(fullPath, 'utf8');

                // Detect Language
                if (file.endsWith('.py')) language = 'python';
                else if (file.endsWith('.java')) language = 'java';
                else if (file.endsWith('.cpp')) language = 'cpp';
                else if (content.trim().startsWith('#')) language = 'python';
                else if (content.trim().startsWith('//') || content.includes('import java.')) language = 'java';

                // Parse Date
                const dateMatch = content.match(/(?:\/\/|#)\s*Date:\s*(.*)/i);
                if (dateMatch) {
                    const rawDate = dateMatch[1].trim();
                    customDate = rawDate;

                    const dmy = rawDate.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
                    if (dmy) {
                        timestamp = new Date(`${dmy[3]}-${dmy[2]}-${dmy[1]}`).getTime();
                    } else if (rawDate.match(/^(\d{1,2})-(\d{1,2})-(\d{4})$/)) {
                        const parts = rawDate.match(/^(\d{1,2})-(\d{1,2})-(\d{4})$/);
                        timestamp = new Date(`${parts[3]}-${parts[2]}-${parts[1]}`).getTime();
                    } else if (rawDate.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/)) {
                        timestamp = new Date(rawDate).getTime();
                    }
                }

                // Parse LeetCode Problem URL
                const urlMatch = content.match(/(?:\/\/|#)\s*Problem:\s*(https?:\/\/\S+)/i);
                if (urlMatch) {
                    problemUrl = urlMatch[1].trim();
                }

                // Parse Leetcode Problem No
                const problemMatch = content.match(/(?:\/\/|#)\s*Leetcode\s*Problem\s*No:\s*(\d+)/i);
                if (problemMatch) {
                    problemNo = parseInt(problemMatch[1], 10);
                }

                // Parse Relevance (Topics)
                const relevanceMatch = content.match(/(?:\/\/|#)\s*Relevance:\s*(.*)/i);
                if (relevanceMatch) {
                    topics = relevanceMatch[1].split(',').map(t => t.trim()).filter(t => t.length > 0);
                }

                // Detect inline Logic / Dry run commentary
                hasLogicNote = /(?:\/\/|#)\s*(?:Logic|Intuition|Approach|Dry\s*run)\s*:/i.test(content);
            } catch (readErr) {
                console.warn(`Could not read file content for ${file}:`, readErr);
            }

            fileList.push({
                name: file,
                path: `dsa/${file}`,
                size: stats.size,
                timestamp: timestamp || 0,
                displayDate: customDate,
                problemNo: problemNo,
                problemUrl: problemUrl,
                hasLogicNote: hasLogicNote,
                topics: topics,
                language: language,
                type: 'file'
            });
        }
    });

    fs.writeFileSync(dsaOutputFile, JSON.stringify(fileList, null, 2));
    console.log(`Successfully generated ${dsaOutputFile} with ${fileList.length} files.`);

    // --- 2. Generate Summaries Index ---
    const summaryList = [];
    if (fs.existsSync(summariesFolder)) {
        const summaryFiles = fs.readdirSync(summariesFolder);
        summaryFiles.forEach(file => {
            const fullPath = path.join(summariesFolder, file);
            const stats = fs.statSync(fullPath);
            if (stats.isFile() && file.endsWith('.md')) {
                const raw = fs.readFileSync(fullPath, 'utf8');
                const toc = extractToc(raw);
                summaryList.push({
                    name: file,
                    path: `Summaries/${file}`,
                    size: stats.size,
                    created: stats.birthtime,
                    modified: stats.mtime,
                    toc: toc,
                    type: 'file'
                });
            }
        });
        summaryList.sort((a, b) => a.name.localeCompare(b.name));
        fs.writeFileSync(summariesOutputFile, JSON.stringify(summaryList, null, 2));
        console.log(`Successfully generated ${summariesOutputFile} with ${summaryList.length} files.`);
    } else {
        console.warn(`Summaries folder not found at ${summariesFolder}`);
        fs.writeFileSync(summariesOutputFile, "[]");
    }

    // --- 3. Generate Cheatsheet Index ---
    const cheatsheetList = [];
    if (fs.existsSync(cheatsheetFolder)) {
        const csFiles = fs.readdirSync(cheatsheetFolder).filter(f => f.endsWith('.md')).sort();
        csFiles.forEach((file, idx) => {
            const fullPath = path.join(cheatsheetFolder, file);
            const stats = fs.statSync(fullPath);
            const raw = fs.readFileSync(fullPath, 'utf8');
            const { meta, body } = parseFrontmatter(raw);
            const toc = extractToc(body);
            const order = meta.order ? parseInt(meta.order, 10) : idx + 1;
            const tags = Array.isArray(meta.tags)
                ? meta.tags
                : (typeof meta.tags === 'string' && meta.tags ? meta.tags.split(',').map(s => s.trim()).filter(Boolean) : []);
            cheatsheetList.push({
                id: meta.id || file.replace(/\.md$/, ''),
                name: file,
                path: `cheatsheet/${file}`,
                order: order,
                title: meta.title || file.replace(/\.md$/, '').replace(/_/g, ' '),
                level: meta.level || 'Core',
                category: meta.category || 'General',
                summary: meta.summary || '',
                tags: tags,
                size: stats.size,
                modified: stats.mtime,
                timestamp: stats.mtimeMs,
                toc: toc,
                type: 'cheatsheet'
            });
        });
        cheatsheetList.sort((a, b) => a.order - b.order);
        fs.writeFileSync(cheatsheetOutputFile, JSON.stringify(cheatsheetList, null, 2));
        console.log(`Successfully generated ${cheatsheetOutputFile} with ${cheatsheetList.length} modules.`);
    } else {
        fs.writeFileSync(cheatsheetOutputFile, "[]");
    }

} catch (err) {
    console.error('Error generating index:', err);
    process.exit(1);
}
