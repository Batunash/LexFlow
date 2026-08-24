// Main UI Logic for LexFlow Pipeline Monitor

import { PIPELINE_STAGES, SUPPORTED_LANGUAGES, getPipelineStatus, getOverviewStats } from './pipeline-api.js';

// DOM Elements
const languageSelect = document.getElementById('language-select');
const stagesContainer = document.getElementById('stages-container');
const runFullPipelineBtn = document.getElementById('run-full-pipeline');
const runIndividualStageBtn = document.getElementById('run-individual-stage');
const refreshDataBtn = document.getElementById('refresh-data');
const tabsContainer = document.querySelector('.tabs');
const tabContentsContainer = document.querySelector('.tab-content');
const logsContainer = document.getElementById('logs-container');
const overviewContent = document.getElementById('overview-content');

// State
let currentLanguage = 'tr';
let pipelineStatus = [];

// Initialize
async function init() {
    // Set initial language from selector
    currentLanguage = languageSelect.value;

    // Load initial data
    await loadPipelineData();

    // Setup event listeners
    languageSelect.addEventListener('change', onLanguageChange);
    runFullPipelineBtn.addEventListener('click', onRunFullPipeline);
    runIndividualStageBtn.addEventListener('click', onRunIndividualStage);
    refreshDataBtn.addEventListener('click', onRefreshData);

    // Add keyboard shortcuts
    document.addEventListener('keydown', (e) => {
        if (e.key === 'r' && (e.ctrlKey || e.metaKey)) {
            e.preventDefault();
            onRefreshData();
        }
    });
}

// Event Handlers
async function onLanguageChange() {
    currentLanguage = languageSelect.value;
    await loadPipelineData();
}

async function onRefreshData() {
    await loadPipelineData();
}

async function onRunFullPipeline() {
    logMessage('info', 'Starting full pipeline execution...');
    runFullPipelineBtn.disabled = true;

    try {
        // In a real implementation, we would call the pipeline CLI
        // For now, we'll simulate by updating status after a delay
        await simulatePipelineExecution();
        logMessage('success', 'Full pipeline completed successfully!');
    } catch (error) {
        logMessage('error', `Pipeline failed: ${error.message}`);
    } finally {
        runFullPipelineBtn.disabled = false;
        await loadPipelineData(); // Refresh status
    }
}

async function onRunIndividualStage() {
    // For simplicity, we'll just run a placeholder
    logMessage('info', 'Individual stage execution not implemented in this demo');
    alert('Individual stage execution would be implemented here');
}

async function loadPipelineData() {
    try {
        // Show loading state
        stagesContainer.innerHTML = '<p>Loading pipeline data...</p>';
        overviewContent.innerHTML = '<p>Loading overview...</p>';

        // Get pipeline status and overview stats
        pipelineStatus = await getPipelineStatus(currentLanguage);
        const overviewStats = await getOverviewStats(currentLanguage);

        // Update UI
        renderPipelineStages();
        renderOverview(overviewStats);
        renderTabs();

        // Select first tab by default
        if (tabsContainer.children.length > 0) {
            // Click the first tab (overview) to activate it
            const firstTab = tabsContainer.querySelector('.tab-btn');
            if (firstTab) {
                onTabClick(firstTab);
            }
        }
    } catch (error) {
        console.error('Error loading pipeline data:', error);
        stagesContainer.innerHTML = '<p>Error loading pipeline data. Please check console.</p>';
        overviewContent.innerHTML = '<p>Error loading overview data.</p>';
    }
}

function renderPipelineStages() {
    stagesContainer.innerHTML = '';

    pipelineStatus.forEach(stage => {
        const stageCard = document.createElement('div');
        stageCard.className = `stage-card ${stage.status}`;

        const stageHeader = document.createElement('div');
        stageHeader.className = 'stage-header';

        const stageNumber = document.createElement('div');
        stageNumber.className = 'stage-number';
        stageNumber.textContent = stage.id;

        const stageInfo = document.createElement('div');

        const stageTitle = document.createElement('div');
        stageTitle.className = 'stage-title';
        stageTitle.textContent = stage.name;

        const stageDescription = document.createElement('div');
        stageDescription.className = 'stage-description';
        stageDescription.textContent = stage.description;

        stageInfo.appendChild(stageTitle);
        stageInfo.appendChild(stageDescription);

        const stageStatus = document.createElement('div');
        stageStatus.className = `stage-status ${stage.status}`;
        stageStatus.textContent = stage.status.toUpperCase();

        stageHeader.appendChild(stageNumber);
        stageHeader.appendChild(stageInfo);
        stageHeader.appendChild(stageStatus);

        stageCard.appendChild(stageHeader);

        if (stage.data) {
            const stageMetrics = document.createElement('div');
            stageMetrics.className = 'stage-metrics';

            const dataLoaded = document.createElement('div');
            dataLoaded.textContent = 'Data loaded';

            const itemCount = document.createElement('div');
            itemCount.textContent = stage.data && Array.isArray(stage.data) ? `${stage.data.length} items` : 'N/A';

            stageMetrics.appendChild(dataLoaded);
            stageMetrics.appendChild(itemCount);

            stageCard.appendChild(stageMetrics);
        }

        stagesContainer.appendChild(stageCard);
    });
}

function renderStageMetrics(stage) {
    // This would show specific metrics for each stage based on the data
    // For now, we'll show a simple indicator
    return `
        <div class="stage-metrics">
            <div>Data loaded</div>
            <div>${stage.data && Array.isArray(stage.data) ? stage.data.length : 'N/A'} items</div>
        </div>
    `;
}

function renderOverview(stats) {
    overviewContent.innerHTML = '';

    // Total Words Card
    const totalWordsCard = createOverviewCard('Total Words', [
        { label: 'Processed:', value: stats.totalWords },
        { label: 'Passed:', value: stats.passedWords },
        { label: 'Pass Rate:', value: `${stats.passRate}%` }
    ]);

    // Content Quality Card
    const qualityCard = createOverviewCard('Content Quality', [
        { label: 'Avg Sentences/Word:', value: stats.avgSentencesPerWord },
        { label: 'Gap Fill Rate:', value: `${stats.gapFillRate}%` },
        { label: 'Validation Pass Rate:', value: `${stats.validationPassRate}%` }
    ]);

    // Register Distribution Card
    const registerCard = createOverviewCard('Register Distribution',
        Object.entries(stats.registerDistribution || {}).map(([register, count]) => ({
            label: `${register}:`,
            value: count
        }))
    );

    overviewContent.appendChild(totalWordsCard);
    overviewContent.appendChild(qualityCard);
    overviewContent.appendChild(registerCard);
}

function createOverviewCard(title, stats) {
    const card = document.createElement('div');
    card.className = 'overview-card';

    const titleElem = document.createElement('h3');
    titleElem.textContent = title;

    const statsContainer = document.createElement('div');
    statsContainer.className = 'overview-stats';

    stats.forEach(stat => {
        const statRow = document.createElement('div');

        const label = document.createElement('span');
        label.className = 'stat-label';
        label.textContent = stat.label;

        const value = document.createElement('span');
        value.className = 'stat-value';
        value.textContent = stat.value;

        statRow.appendChild(label);
        statRow.appendChild(value);
        statsContainer.appendChild(statRow);
    });

    card.appendChild(titleElem);
    card.appendChild(statsContainer);

    return card;
}

function renderTabs() {
    // Clear existing dynamic tabs (keep the first overview tab)
    while (tabsContainer.children.length > 1) {
        tabsContainer.removeChild(tabsContainer.lastChild);
    }

    // Remove all tab panes except the first one
    while (tabContentsContainer.children.length > 1) {
        tabContentsContainer.removeChild(tabContentsContainer.lastChild);
    }

    // Add tabs for each pipeline stage
    pipelineStatus.forEach(stage => {
        // Tab button
        const tabBtn = document.createElement('button');
        tabBtn.className = 'tab-btn';
        tabBtn.dataset.tab = `stage-${stage.id}`;
        tabBtn.textContent = stage.name;
        tabsContainer.appendChild(tabBtn);

        // Tab content
        const tabPane = document.createElement('div');
        tabPane.className = 'tab-pane';
        tabPane.id = `tab-stage-${stage.id}`;

        const contentDiv = document.createElement('div');
        contentDiv.id = `stage-${stage.id}-content`;
        contentDiv.textContent = 'Loading stage data...';
        tabPane.appendChild(contentDiv);

        tabContentsContainer.appendChild(tabPane);
    });

    // Re-add event listeners to new tabs
    document.querySelectorAll('.tab-btn').forEach(tab => {
        tab.addEventListener('click', () => onTabClick(tab));
    });
}

async function onTabClick(tabBtn) {
    // Update active tab
    document.querySelectorAll('.tab-btn').forEach(t => t.classList.remove('active'));
    tabBtn.classList.add('active');

    // Show corresponding tab content
    const tabName = tabBtn.dataset.tab;
    document.querySelectorAll('.tab-pane').forEach(content => {
        content.classList.remove('active');
        if (content.id === `tab-${tabName}`) {
            content.classList.add('active');
            // Load content for this tab
            loadTabContent(tabName);
        }
    });
}

async function loadTabContent(tabName) {
    if (tabName === 'overview') {
        // Overview tab is already handled
        return;
    }

    // Extract stage ID from tabName (e.g., "stage-3" -> 3)
    const stageId = parseInt(tabName.split('-')[1]);
    const stage = pipelineStatus.find(s => s.id === stageId);

    if (!stage) {
        const contentDiv = document.getElementById(`tab-${tabName}`).querySelector('div');
        if (contentDiv) {
            contentDiv.textContent = 'Stage not found';
        }
        return;
    }

    const contentDiv = document.getElementById(`${tabName}-content`);

    if (!stage.data) {
        contentDiv.innerHTML = ''; // Clear first
        const emptyState = document.createElement('p');
        emptyState.className = 'empty-state';
        emptyState.textContent = `No data available for ${stage.name}. Run this stage to generate data.`;
        contentDiv.appendChild(emptyState);
        return;
    }

    // Render stage-specific content
    try {
        const stageContent = await renderStageContent(stage);
        contentDiv.innerHTML = stageContent; // This is safe as we control the content
    } catch (error) {
        console.error(`Error rendering stage ${stageId}:`, error);
        contentDiv.innerHTML = ''; // Clear first
        const errorMsg = document.createElement('p');
        errorMsg.textContent = `Error loading stage data: ${error.message}`;
        contentDiv.appendChild(errorMsg);
    }
}

async function renderStageContent(stage) {
    // This would render different views based on the stage
    // For now, we'll show a user-friendly view of the data
    if (!stage.data || !Array.isArray(stage.data)) {
        return `<p>No array data available for ${stage.name}</p>`;
    }

    // Special handling for corpus stage to show just words
    if (stage.id === 1) { // Corpus stage
        return renderCorpusWords(stage.data);
    }

    // For other stages, show a more readable format
    const sampleData = stage.data.slice(0, 5); // Show first 5 items

    let content = `
        <div class="data-preview">
            <h3>${stage.name} - Sample Data (${stage.data.length} total items)</h3>
            <p>Showing first ${sampleData.length} items:</p>
            <div class="json-viewer">
    `;

    if (stage.id === 2) { // Definitions
        content += renderDefinitionsPreview(sampleData);
    } else if (stage.id === 3) { // Sentences
        content += renderSentencesPreview(sampleData);
    } else if (stage.id === 4) { // Classification
        content += renderClassificationPreview(sampleData);
    } else if (stage.id === 5) { // Slang
        content += renderSlangPreview(sampleData);
    } else if (stage.id === 6) { // Distractors
        content += renderDistractorsPreview(sampleData);
    } else if (stage.id === 7) { // Mnemonics
        content += renderMnemonicsPreview(sampleData);
    } else if (stage.id === 8) { // Audio
        content += renderAudioPreview(sampleData);
    } else if (stage.id === 9) { // Gap Fill
        content += renderGapFillPreview(sampleData);
    } else if (stage.id === 10) { // Validation
        content += renderValidationPreview(sampleData);
    } else if (stage.id === 11) { // Upload
        content += renderUploadPreview(sampleData);
    } else {
        content += formatJson(sampleData);
    }

    content += `
            </div>
        </div>
    `;

    if (stage.data.length > 5) {
        content += `<p><em>Showing 5 of ${stage.data.length} items. Full data available in output files.</em></p>`;
    }

    return content;
}

// Special renderers for each stage
function renderCorpusWords(words) {
    // Extract just the words for display
    const wordList = words.map(w => w.word);

    return `
        <div class="data-preview">
            <h3>Corpus - Word List (${words.length} total words)</h3>
            <p>First 20 words:</p>
            <div class="word-list">
                ${wordList.slice(0, 20).map(word => `<span class="word-item">${escapeHtml(word)}</span>`).join(' ')}
            </div>
        </div>
        ${words.length > 20 ?
            `<p><em>Showing 20 of ${words.length} words. Full list available in output files.</em></p>` : ''}
    `;
}

function renderDefinitionsPreview(words) {
    return words.map(w => {
        const defCount = w.definitions?.length || 0;
        const ipa = w.pronunciation_ipa || 'N/A';
        return `
            <div class="word-entry">
                <strong>${escapeHtml(w.word)}</strong>
                <span class="ipa">[${ipa}]</span>
                <span class="def-count">(${defCount} definitions)</span>
                ${defCount > 0 ?
                    `<div class="definition-preview">${escapeHtml(w.definitions[0].text)}</div>` : ''}
            </div>
        `;
    }).join('');
}

function renderSentencesPreview(words) {
    return words.map(w => {
        const sentenceCount = w.sentences?.length || 0;
        return `
            <div class="word-entry">
                <strong>${escapeHtml(w.word)}</strong>
                <span class="sentence-count">(${sentenceCount} sentences)</span>
                ${sentenceCount > 0 ?
                    `<div class="sentence-preview">"${escapeHtml(w.sentences[0].text)}"</div>` : ''}
            </div>
        `;
    }).join('');
}

function renderClassificationPreview(words) {
    // Count sentences by register
    return words.map(w => {
        const formalCount = w.sentences?.filter(s => s.register === 'formal').length || 0;
        const casualCount = w.sentences?.filter(s => s.register === 'casual').length || 0;
        return `
            <div class="word-entry">
                <strong>${escapeHtml(w.word)}</strong>
                <span class="register-count">Formal: ${formalCount}, Casual: ${casualCount}</span>
            </div>
        `;
    }).join('');
}

function renderSlangPreview(words) {
    const slangWords = words.filter(w => w.slang_definition);
    return `
        <p>${slangWords.length} words with slang definitions</p>
        ${slangWords.slice(0, 5).map(w => `
            <div class="word-entry">
                <strong>${escapeHtml(w.word)}</strong>
                <div class="slang-def">${escapeHtml(w.slang_definition?.definition || '')}</div>
            </div>
        `).join('')}
    `;
}

function renderDistractorsPreview(words) {
    return words.map(w => {
        const distractors = w.distractors || [];
        return `
            <div class="word-entry">
                <strong>${escapeHtml(w.word)}</strong>
                <span class="distractor-list">${distractors.slice(0, 3).map(d => escapeHtml(d)).join(', ')}${distractors.length > 3 ? ', ...' : ''}</span>
            </div>
        `;
    }).join('');
}

function renderMnemonicsPreview(words) {
    const mnemonicWords = words.filter(w => w.mnemonic_hint);
    return `
        <p>${mnemonicWords.length} words with mnemonics</p>
        ${mnemonicWords.slice(0, 5).map(w => `
            <div class="word-entry">
                <strong>${escapeHtml(w.word)}</strong>
                <span class="mnemonic">💡 ${escapeHtml(w.mnemonic_hint)}</span>
            </div>
        `).join('');
    `;
}

function renderAudioPreview(words) {
    const audioWords = words.filter(w => w.audio_url);
    return `
        <p>${audioWords.length} words with audio URLs</p>
        ${audioWords.slice(0, 5).map(w => `
            <div class="word-entry">
                <strong>${escapeHtml(w.word)}</strong>
                <span class="audio-url">🔊 ${escapeHtml(w.audio_url)}</span>
            </div>
        `).join('')}
    `;
}

function renderGapFillPreview(words) {
    const gapFillWords = words.filter(w => w.gap_fill_applied);
    return `
        <p>${gapFillWords.length} words needed gap fill</p>
        ${gapFillWords.slice(0, 5).map(w => `
            <div class="word-entry">
                <strong>${escapeHtml(w.word)}</strong>
                <span class="gap-fill">Tier ${w.gap_fill_tier}</span>
            </div>
        `).join('')}
    `;
}

function renderValidationPreview(words) {
    const passedWords = words.filter(w => w.validation_status === 'passed');
    const failedWords = words.filter(w => w.validation_status === 'failed');
    return `
        <div class="stats-summary">
            <p>✅ Passed: ${passedWords.length}</p>
            <p>❌ Failed: ${failedWords.length}</p>
        </div>
        ${failedWords.length > 0 ?
            `<h4>Failed Words (first 5):</h4>
            <div class="word-list">
                ${failedWords.slice(0, 5).map(w => `<span class="word-item failed">${escapeHtml(w.word)}</span>`).join(' ')}
            </div>` : ''}
    `;
}

function renderUploadPreview(words) {
    // Upload manifest would be a single object, not an array of words
    if (typeof words === 'object' && !Array.isArray(words)) {
        return formatJson(words);
    }
    return formatJson(words.slice(0, 3));
}

function formatJson(obj) {
    if (obj === null) return '<span class="json-null">null</span>';
    if (typeof obj === 'string') return `<span class="json-string">"${escapeHtml(obj)}"</span>`;
    if (typeof obj === 'number') return `<span class="json-number">${obj}</span>`;
    if (typeof obj === 'boolean') return `<span class="json-boolean">${obj}</span>`;
    if (Array.isArray(obj)) {
        if (obj.length === 0) return '[]';
        const items = obj.map(item => `<div>${formatJson(item)}</div>`);
        return `[${items.join(', ')}]`;
    }
    if (typeof obj === 'object') {
        const entries = Object.entries(obj);
        if (entries.length === 0) return '{}';
        const items = entries.map(([key, value]) => {
            return `<div><span class="json-key">"${escapeHtml(key)}"</span>: ${formatJson(value)}</div>`;
        });
        return `{${items.join(', ')}}`;
    }
    return `<span class="json-string">${escapeHtml(String(obj))}</span>`;
}

function escapeHtml(text) {
    const map = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    };
    return text.replace(/[&<>"']/g, m => map[m]);
}

// Logging
function logMessage(level, message) {
    const timestamp = new Date().toLocaleTimeString();
    const logEntry = document.createElement('div');
    logEntry.className = `log-entry log-level-${level}`;

    const timestampSpan = document.createElement('span');
    timestampSpan.className = 'log-timestamp';
    timestampSpan.textContent = `[${timestamp}]`;

    const messageSpan = document.createElement('span');
    messageSpan.className = 'log-message';
    messageSpan.textContent = message;

    logEntry.appendChild(timestampSpan);
    logEntry.appendChild(messageSpan);

    logsContainer.appendChild(logEntry);
    // Auto-scroll to bottom
    logsContainer.scrollTop = logsContainer.scrollHeight;

    // Limit logs to prevent excessive growth
    if (logsContainer.children.length > 100) {
        logsContainer.removeChild(logsContainer.firstChild);
    }
}

// Simulate pipeline execution for demo purposes
async function simulatePipelineExecution() {
    // Update stage statuses to running
    pipelineStatus.forEach(stage => {
        if (stage.status === 'pending') {
            stage.status = 'running';
        }
    });
    renderPipelineStages();

    // Simulate each stage taking some time
    for (let i = 0; i < PIPELINE_STAGES.length; i++) {
        await new Promise(resolve => setTimeout(resolve, 500)); // 500ms per stage

        // Mark stage as completed
        const stageId = PIPELINE_STAGES[i].id;
        const stageIndex = pipelineStatus.findIndex(s => s.id === stageId);
        if (stageIndex !== -1) {
            pipelineStatus[stageIndex].status = 'completed';
            renderPipelineStages();

            logMessage('success', `${PIPELINE_STAGES[i].name} completed`);
        }
    }

    // In a real implementation, we would actually run:
    // npm run pipeline -- generate --lang ${currentLanguage}
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', init);