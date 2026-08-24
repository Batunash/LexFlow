// Pipeline API Helper Functions
// Provides functions to read pipeline output files and interact with the pipeline

const PIPELINE_STAGES = [
    { id: 1, name: 'Corpus', filePattern: '{lang}_words.json', description: 'Generate 2,000-word frequency list' },
    { id: 2, name: 'Definitions', filePattern: '{lang}_definitions.json', description: 'Fetch from Wiktionary API' },
    { id: 3, name: 'Sentences', filePattern: '{lang}_sentences.json', description: 'Fetch from Tatoeba corpus' },
    { id: 4, name: 'Classification', filePattern: '{lang}_classified.json', description: 'Classify sentences by register' },
    { id: 5, name: 'Slang', filePattern: '{lang}_slang.json', description: 'Fetch slang from Urban Dictionary' },
    { id: 6, name: 'Distractors', filePattern: '{lang}_distractors.json', description: 'Generate semantic distractors' },
    { id: 7, name: 'Mnemonics', filePattern: '{lang}_mnemonics.json', description: 'Generate memory hooks' },
    { id: 8, name: 'Audio', filePattern: '{lang}_audio.json', description: 'Generate TTS audio' },
    { id: 9, name: 'Gap Fill', filePattern: '{lang}_gap_filled.json', description: 'Handle missing sentences' },
    { id: 10, name: 'Validation', filePattern: '{lang}_validated.json', description: 'Validate all content' },
    { id: 11, name: 'Upload', filePattern: 'upload_manifest.json', description: 'Upload to S3/CDN' }
];

const SUPPORTED_LANGUAGES = ['tr', 'en', 'de', 'it'];

// Get the base path for pipeline output data
function getDataBasePath(language) {
    return `data/output/${language}/`;
}

// Construct the file path for a specific stage and language
function getStageFilePath(stageId, language) {
    const stage = PIPELINE_STAGES.find(s => s.id === stageId);
    if (!stage) return null;

    const fileName = stage.filePattern.replace('{lang}', language);
    return `${getDataBasePath(language)}${fileName}`;
}

// Read JSON data from a file (simulated for frontend - in reality would use fetch or backend)
async function readPipelineFile(filePath) {
    try {
        // In a real implementation, this would fetch from a server
        // For now, we'll simulate by trying to fetch the file
        const response = await fetch(filePath);
        if (!response.ok) {
            throw new Error(`Failed to load ${filePath}: ${response.status}`);
        }
        return await response.json();
    } catch (error) {
        console.warn(`Could not load pipeline file ${filePath}:`, error);
        return null;
    }
}

// Get status for all pipeline stages for a given language
async function getPipelineStatus(language) {
    const basePath = getDataBasePath(language);
    const statuses = [];

    for (const stage of PIPELINE_STAGES) {
        const filePath = getStageFilePath(stage.id, language);
        let status = 'pending';
        let data = null;
        let error = null;

        try {
            const response = await fetch(filePath);
            if (response.ok) {
                data = await response.json();
                status = 'completed';
            } else {
                status = 'failed';
            }
        } catch (error) {
            // File doesn't exist or network error
            status = 'pending';
        }

        statuses.push({
            id: stage.id,
            name: stage.name,
            description: stage.description,
            status,
            data,
            error,
            filePath
        });
    }

    return statuses;
}

// Get overview statistics for a language
async function getOverviewStats(language) {
    try {
        // Try to get validation report first
        const validationPath = `${getDataBasePath(language)}${language}_validated.json`;
        const validationResponse = await fetch(validationPath);

        if (validationResponse.ok) {
            const validationData = await validationResponse.json();

            // Calculate statistics from validation data
            const totalWords = validationData.length || 0;
            const passedWords = validationData.filter(word => word.validation_status === 'passed').length || 0;
            const passRate = totalWords > 0 ? (passedWords / totalWords) * 100 : 0;

            // Get additional stats from manifest if available
            let manifestStats = {};
            try {
                const manifestPath = `${getDataBasePath(language)}upload_manifest.json`;
                const manifestResponse = await fetch(manifestPath);
                if (manifestResponse.ok) {
                    manifestStats = await manifestResponse.json();
                }
            } catch (e) {
                // Manifest might not exist
            }

            return {
                totalWords,
                passedWords,
                passRate: Math.round(passRate * 10) / 10, // One decimal place
                avgSentencesPerWord: manifestStats.avg_sentences_per_word || 0,
                registerDistribution: manifestStats.register_distribution || {},
                gapFillRate: manifestStats.gap_fill_rate || 0,
                validationPassRate: manifestStats.validation_pass_rate || 0
            };
        }
    } catch (error) {
        console.warn('Could not load validation data:', error);
    }

    // Return default stats if no data available
    return {
        totalWords: 0,
        passedWords: 0,
        passRate: 0,
        avgSentencesPerWord: 0,
        registerDistribution: {},
        gapFillRate: 0,
        validationPassRate: 0
    };
}

// Export functions for use in other modules
export {
    PIPELINE_STAGES,
    SUPPORTED_LANGUAGES,
    getPipelineStatus,
    getOverviewStats,
    readPipelineFile,
    getDataBasePath,
    getStageFilePath
};