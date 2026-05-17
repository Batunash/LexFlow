⚡

**LexFlow**

_AI-Powered Vocabulary Learning Mobile App_

**Software Design Document**

Version 1.1 · May 2026

**Status: Draft**

_Confidential - Internal Use Only_

# **1\. Executive Summary**

LexFlow is a mobile-first language vocabulary application that teaches users the **2,000 most common words, slangs, and sentence patterns** of a target language through a fully automated AI pipeline. Unlike traditional flashcard apps or course platforms, LexFlow combines three scientifically proven pillars: **FSRS-5 spaced repetition**, **contextual sentence learning**, and **active production exercises** - all generated automatically by a large language model with no manual content authoring required.

Research on corpus linguistics (Brown Corpus analysis) demonstrates that mastering the top 2,000 high-frequency words provides approximately **80% comprehension of everyday language**. LexFlow targets this exact threshold and provides learners with the fastest path to functional fluency.

**Core Value Proposition**

Learn 2,000 words in any language - automatically generated, contextually taught, intelligently reviewed - without a single manually written content card.

| **Attribute**         | **Value**                                             |
| --------------------- | ----------------------------------------------------- |
| Platform              | iOS & Android (React Native / Expo)                   |
| Target Users          | Language learners, travelers, students, professionals |
| Languages Supported   | Any language (AI-generated content)                   |
| Core Algorithm        | FSRS-5 Spaced Repetition (state-of-the-art, 2024)     |
| Content Source        | 100% AI-generated - zero manual authoring             |
| Daily Time Commitment | 10-15 minutes (sustainable habit design               |
| Monetization          | Freemium - 50 words free, subscription for full 2,000 |

# **2\. Problem Statement & Research Basis**

## **2.1 Why Current Apps Fail**

Existing vocabulary apps fall into two broken patterns:

- **Duolingo / gamified apps:** Prioritize engagement over learning efficiency. Too much gamification obscures actual vocabulary acquisition. Progress feels good but retention is poor.
- **Anki / raw flashcards:** Scientifically effective but require enormous manual effort to set up. Most learners give up during the content-creation phase.
- **Udemy / course platforms:** Passive video consumption. No active recall. No spaced repetition. Information is forgotten within days.
- **Google Translate / dictionary apps:** No structured learning path. No repetition system. Context-free lookup only.

**The Gap**

There is no app that is simultaneously: (1) scientifically optimal in its learning method, (2) completely automated in content generation, and (3) focused specifically on the high-value 2,000-word threshold. LexFlow fills this gap.

## **2.2 Scientific Foundations**

### **2.2.1 The 2,000-Word Threshold**

Analysis of the Brown Corpus - a comprehensive corpus of diverse English texts used by linguists - shows that the top 2,000 most frequent words cover **approximately 80% of all words encountered in everyday spoken and written communication**. Beyond this threshold, each additional 1,000 words adds only 3-4% more comprehension. This creates a clear and scientifically defensible target: master 2,000 words first.

### **2.2.2 FSRS-5: State-of-the-Art Spaced Repetition**

The SM-2 algorithm, invented in 1987, powered Anki and most flashcard apps for over 35 years. In 2022-2024, Jarrett Ye published FSRS (Free Spaced Repetition Scheduler), which models memory using a **Difficulty-Stability-Retrievability (DSR) framework**. Benchmarked against 700 million anonymous Anki reviews:

| **Algorithm**   | **Log-Loss** | **Retention RMSE** | **Verdict**                          |
| --------------- | ------------ | ------------------ | ------------------------------------ |
| SM-2 (1987)     | 0.354        | ±16.2%             | Legacy - overdue for replacement     |
| FSRS-4.5 (2023) | 0.298        | ±6.1%              | Significant improvement              |
| FSRS-5 (2024)   | 0.291        | ±5.3%              | State of the art - LexFlow uses this |

In practice, FSRS-5 reduces daily review volume by **~25%** compared to SM-2 for identical 90% retention targets. It personalizes the forgetting curve per-user and per-card over time.

### **2.2.3 Contextual vs. Isolated Word Learning**

Research shows a clear hierarchy for vocabulary retention and production ability:

- **Isolated flashcards (word → definition):** Strong for initial recognition, weak for active production and long-term retention.
- **Contextual sentence cards (word in a sentence):** Significantly better for meaning comprehension and real-world usage. Learners also develop the ability to infer unfamiliar words from context - a skill critical for fluency.
- **Multiple contextual sentences per word:** Researchers (Webb et al.) show that learning from multiple informative sentences (not just one) enhances contextual vocabulary acquisition further.
- **Retrieval + context combined:** The optimal approach (van den Broek et al., 2022) combines active retrieval practice with contextual exposure. This is LexFlow's core exercise design.

**LexFlow's Approach**

Every word in LexFlow is taught through 3 AI-generated sentences: (1) a formal/written context, (2) a conversational/everyday context, and (3) a slang/idiomatic context where applicable. Users encounter words in these contexts across multiple exercise types, not just as isolated definitions.

### **2.2.4 Exposure Count & Forgetting Curve**

Research (EnglishClub, Schmitt) estimates that **8-17 exposures** are required for a learner to recognize and use a new word with confidence. LexFlow's FSRS-5 engine automatically manages this exposure schedule across days and weeks, ensuring the minimum effective number of reviews without over-drilling. The first review occurs 10-15 minutes after initial learning (immediate reinforcement), then at optimal intervals per the forgetting curve formula.

# **3\. App Philosophy & Learning Model**

## **3.1 Core Principles**

LexFlow is built on five non-negotiable design principles:

| **Principle**                           | **Description**                                                                                                                         |
| --------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| Science Over Gamification               | Every UX decision is justified by learning research. Streaks and points support motivation but never compromise the learning algorithm. |
| Context-First Teaching                  | Words are never shown as bare definitions. Every presentation is in a meaningful sentence context.                                      |
| Active Production > Passive Recognition | Exercises demand that users produce or complete language - not just recognize the right answer from 4 options.                          |
| Zero Manual Effort                      | Learners should only study, never set up content. All word lists, sentences, audio, and exercises are AI-generated on demand.           |
| Sustainable Habit Design                | Sessions are capped at 15 minutes. Daily goals are small and achievable. The system adapts to user pace, never punishes breaks.         |

## **3.2 The LexFlow Learning Loop**

Each word progresses through a defined lifecycle managed by the FSRS-5 engine:

| **Stage** | **Name**   | **Description**                                                             | **Trigger**              |
| --------- | ---------- | --------------------------------------------------------------------------- | ------------------------ |
| 0         | Unseen     | Word exists in the 2,000-word bank but has not been introduced              | -                        |
| 1         | Introduced | Word shown for first time: word card → pronunciation → 3 context sentences  | Daily lesson quota       |
| 2         | Reinforced | Word appears in exercises (cloze, multi-choice) within same session         | 5 min after introduction |
| 3         | Scheduled  | Word enters FSRS-5 review queue with first interval (1 day)                 | Session completion       |
| 4         | Review     | Word revisited at computed interval; difficulty updated after user response | FSRS-5 schedule          |
| 5         | Mastered   | Retrievability consistently ≥ 90% over multiple review cycles               | Algorithm decision       |

## **3.3 Session Structure**

A standard daily session (10-15 min) follows this exact sequence:

- **Review Phase (3-5 min):** All cards due today per FSRS-5 schedule are reviewed first. These are the highest cognitive priority.
- **New Words Phase (5-8 min):** 5-10 new words introduced, each with word card → context sentences → immediate recall exercise.
- **Production Sprint (2 min):** 3 rapid production exercises (sentence builder, cloze) on today's new words.
- **Summary + XP (30 sec):** Accuracy stats, XP earned, streak update, next session preview.

# **4\. Feature Specification**

## **4.1 Core Learning Features**

### **4.1.1 Word Bank - The 2,000-Word Corpus**

The word bank is not a static list. It is AI-curated and enriched at build-time for each target language. Each entry contains:

| **Field**          | **Type**      | **Description**                                                |
| ------------------ | ------------- | -------------------------------------------------------------- |
| word_id            | UUID          | Primary key                                                    |
| word               | string        | The target word (e.g., 'peculiar')                             |
| frequency_rank     | integer       | 1 = most common, 2000 = least common in the set                |
| part_of_speech     | string\[\]    | noun, verb, adjective, adverb, slang, idiom, phrase            |
| register           | enum          | formal \| neutral \| informal \| slang \| vulgar               |
| definitions        | string\[\]    | 2-3 short definitions in the user's native language            |
| pronunciation_ipa  | string        | IPA transcription (e.g., /pɪˈkjuːliər/)                        |
| audio_url          | string        | TTS-generated audio file URL                                   |
| sentences          | Sentence\[3\] | 3 AI-generated context sentences (formal, casual, slang)       |
| mnemonic_hint      | string        | AI-generated memory hook (e.g., visual association, etymology) |
| difficulty_default | float         | Initial FSRS difficulty parameter (0.0-1.0)                    |
| tags               | string\[\]    | travel, business, emotions, food, tech, relationship, etc.     |
| related_words      | string\[\]    | Synonyms, antonyms, collocations                               |
| example_dialogue   | string        | Short 2-turn dialogue showcasing natural usage                 |

### **4.1.2 Exercise Types**

LexFlow uses 6 distinct exercise formats, each targeting a different memory system:

**① Cloze (Fill-in-the-Blank)**

The most powerful exercise type. A contextual sentence is displayed with the target word removed. User types or selects the missing word.

Example: "She had a \_**\_**\_ habit of reading every sign she passed." → Answer: **peculiar**

- Difficulty: Medium
- Memory System: Active recall + context association
- FSRS Weight: 1.2× (slightly more weight than passive exercises)

**② Multi-Choice in Context**

A sentence with the target word replaced by a blank. User selects from 4 options. Distractors are semantically similar (chosen by AI to maximize discrimination).

- Difficulty: Easy-Medium
- Memory System: Recognition with contextual cue
- FSRS Weight: 0.9×

**③ Reverse Recall**

Definition or image is shown. User must produce the word (type it). Tests active production - the hardest and most valuable skill.

- Difficulty: Hard
- Memory System: Active production from semantic memory
- FSRS Weight: 1.4×

**④ Sentence Builder**

Target word is given. A shuffled set of words is shown. User must arrange them to form the correct sentence. Builds grammatical pattern recognition.

- Difficulty: Medium-Hard
- Memory System: Syntactic pattern + contextual memory
- FSRS Weight: 1.3×

**⑤ Audio Recognition**

Word is played via TTS audio only (no text shown). User must identify the word by typing or selecting. Builds listening comprehension.

- Difficulty: Medium
- Memory System: Phonological + lexical memory
- FSRS Weight: 1.0×

**⑥ Mini Dialogue Completion**

A 2-turn dialogue (sourced from Tatoeba conversation-tagged sentence pairs) is shown with the target word blanked out. User selects the correct word to complete the natural conversational exchange. Teaches pragmatics and social usage.

Example: A: "You look different today." B: "I know, I tried something \_\_\_\_\_ with my hair." → **peculiar / unusual**

- Difficulty: Medium
- Memory System: Pragmatic + contextual memory
- FSRS Weight: 1.1×

## **4.2 Zero-Cost Open Source Content Pipeline**

This is LexFlow's key differentiator. All content - word lists, definitions, example sentences, audio, and distractor options - is assembled automatically through a **100% free, open source pipeline** with zero dependency on paid AI APIs. Every data source used is either a free public dataset, an open corpus, or an offline open source tool.

**Design Principle**

Content is generated once, at build-time, and stored in S3. The mobile app and API never make any paid API calls during user sessions. Total cost per language pair: ~\$0 (excluding S3 storage at ~\$0.50/mo).

### **4.2.1 Data Sources**

| **Source**                   | **What It Provides**                                                                                                                                                           | **License**              | **URL**                                         |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------ | ----------------------------------------------- |
| SUBTLEX Frequency Lists      | 2,000 most common words ranked by real subtitle corpus frequency - more representative of spoken language than written corpus lists                                            | Free for research & apps | crr.ugent.be/programs-data/subtitle-frequencies |
| Wiktionary API               | Definitions (2-3 per word), part-of-speech, IPA pronunciation, etymology, related words - in 200+ languages, JSON endpoint                                                     | CC BY-SA (open)          | en.wiktionary.org/w/api.php                     |
| Tatoeba Corpus               | 13.4M+ human-written, native-speaker sentences in 429 languages with translations. Downloadable as a single TSV bulk file. 900k+ English sentences, 89% have audio recordings. | CC BY 2.0 (open)         | tatoeba.org/en/downloads                        |
| FastText Pre-trained Vectors | 157-language word embedding vectors by Meta - used to find semantically similar words for distractor generation in multi-choice exercises                                      | CC BY-SA / MIT           | fasttext.cc/docs/en/crawl-vectors.html          |
| espeak-ng                    | Offline TTS + IPA generation for 100+ languages. No API key, no internet needed, runs locally during pipeline.                                                                 | GPL v3 (open source)     | github.com/espeak-ng/espeak-ng                  |
| Coqui TTS                    | Higher-quality offline neural TTS as an alternative to espeak-ng for select major languages (EN, DE, FR, ES, TR)                                                               | MPL 2.0 (open source)    | github.com/coqui-ai/TTS                         |
| Urban Dictionary API         | Slang definitions and example usage for informal/slang register words. Free, no auth required.                                                                                 | Public (no auth)         | api.urbandictionary.com/v0/define               |
| WordNet                      | Semantic lexical database: synonyms, antonyms, hyponyms - used for related_words field and fallback distractor generation                                                      | WordNet License (free)   | wordnet.princeton.edu                           |

### **4.2.2 Pipeline Architecture**

The pipeline is a Node.js CLI script suite that runs fully offline (except Wiktionary and Urban Dictionary HTTP calls). All output is static JSON + MP3 files uploaded to S3.

| **Stage**             | **Script**        | **Source Used**                             | **Output**                                                            |
| --------------------- | ----------------- | ------------------------------------------- | --------------------------------------------------------------------- |
| 1\. Word Corpus       | 01_corpus.ts      | SUBTLEX frequency TSV                       | words_en.json - 2,000 words ranked by frequency with POS tags         |
| 2\. Definitions + IPA | 02_definitions.ts | Wiktionary API (HTTP, free)                 | Definitions array, IPA string, etymology, related_words per word      |
| 3\. Sentence Fetch    | 03_sentences.ts   | Tatoeba bulk TSV (local file)               | Up to 5 example sentences per word, filtered by length (8-15 words)   |
| 4\. Sentence Classify | 04_classify.ts    | Rule-based register classifier (local)      | Sentences tagged: formal \| casual \| slang - top 3 kept per word     |
| 5\. Slang Fetch       | 05_slang.ts       | Urban Dictionary API (HTTP, free)           | Slang definition + example for informal-register words                |
| 6\. Distractor Gen    | 06_distractors.ts | FastText vectors (local, ~2GB file)         | 4 semantically near, lexically distinct distractor words per word     |
| 7\. Mnemonic Build    | 07_mnemonics.ts   | Wiktionary etymology field (parsed)         | Short etymology-based memory hint (e.g., root word, cognates)         |
| 8\. Audio TTS         | 08_audio.ts       | Coqui TTS or espeak-ng (local, offline)     | One MP3 per word + one MP3 per sentence → uploaded to S3              |
| 9\. Gap Fill          | 09_gap_fill.ts    | Flags words with < 3 sentences from Tatoeba | flagged_words.json - words needing manual or AI fallback              |
| 10\. Validate & Merge | 10_validate.ts    | Rule-based checks (local)                   | Final words_en_complete.json; rejects entries missing required fields |
| 11\. CDN Upload       | 11_upload.ts      | AWS S3 + CloudFront                         | All JSON + MP3 files live at CDN URLs; manifest.json updated          |

### **4.2.3 Sentence Selection Strategy**

The sentence fetch stage (Step 3) applies the following filters when pulling from the Tatoeba local database to ensure content quality without any AI:

- **Length filter:** Only sentences between 8 and 15 words are accepted - long enough for context, short enough for mobile display.
- **Frequency ceiling:** A word frequency check rejects sentences containing words outside the top 5,000 most common - preventing learner confusion from unknown supporting vocabulary.
- **Native speaker preference:** Tatoeba metadata flags sentences by native speaker status. Native-speaker sentences are ranked first.
- **Deduplication:** No two sentences for the same word may start with the same word or share a root clause structure.
- **Register classifier:** A lightweight rule-based classifier (contraction detection, punctuation patterns, slang word-list lookup) tags each sentence as formal, casual, or slang.

### **4.2.4 Gap Fill Strategy - Handling Low-Coverage Words**

Not every word in the 2,000-word list will have 3 usable sentences in Tatoeba. Step 9 of the pipeline identifies these **gap words** (typically 5-10% of the list for major languages, higher for rare languages). The resolution strategy is tiered:

| **Tier** | **Condition**                                  | **Action**                                                                                | **Cost**          |
| -------- | ---------------------------------------------- | ----------------------------------------------------------------------------------------- | ----------------- |
| Tier 1   | 1-2 sentences found in Tatoeba                 | Duplicate the best sentence with minor word-order variation using a local template engine | \$0               |
| Tier 2   | 0 sentences in Tatoeba, word exists in WordNet | Construct a sentence from WordNet example text + template                                 | \$0               |
| Tier 3   | 0 sentences, not in WordNet (rare/slang words) | Call Claude API for this word only - scoped, minimal cost                                 | ~\$0.001 per word |

For a 2,000-word English corpus, Tier 3 is expected to apply to fewer than **100-200 words** - making the total AI API cost under **\$0.20 per language pair**. This hybrid approach delivers essentially free content while maintaining 100% coverage.

## **4.3 FSRS-5 Implementation**

### **4.3.1 Algorithm Overview**

FSRS-5 models every card using three state variables per card per user:

- **D (Difficulty):** Float 0-10. How inherently hard this word is for this user. Updated after each review.
- **S (Stability):** Days until retrievability falls to 90%. High S = the word has been well-consolidated in long-term memory.
- **R (Retrievability):** Current probability of recall. Computed as: R(t) = (1 + t / (9·S))^(-1) where t = days since last review.

After each review, the user rates their recall quality on a 4-point scale:

| **Rating** | **Label** | **Meaning**                                | **FSRS Effect**                                 |
| ---------- | --------- | ------------------------------------------ | ----------------------------------------------- |
| 1          | Again     | Complete blackout - didn't remember at all | Card reset; short interval (1 day); D increases |
| 2          | Hard      | Remembered but with significant difficulty | Short interval; D increases slightly            |
| 3          | Good      | Remembered correctly with normal effort    | Standard interval increase                      |
| 4          | Easy      | Remembered instantly, no effort required   | Large interval jump; D decreases                |

### **4.3.2 Personalization Over Time**

FSRS-5 initializes with global default parameters trained on **700 million Anki reviews**. After a user accumulates 50+ reviews per card, the algorithm fine-tunes its predictions based on that specific user's review history. This means LexFlow gets **more accurate for each individual user over time** - not a one-size-fits-all schedule.

## **4.4 Smart Word Selection - Personalization Layer**

Beyond FSRS-5 scheduling, LexFlow includes a personalization layer that adjusts which words are introduced and prioritized:

- **Topic Filtering:** User selects interest tags at onboarding (travel, business, social, tech, food, romance). Words with matching tags get introduction priority.
- **Register Preference:** Users can specify 'formal' vs 'casual' learning goal. Slang-heavy users unlock slang-register words earlier in the frequency ranking.
- **Weak Cluster Detection:** If user consistently struggles with words from the same semantic cluster (e.g., emotion words), the system introduces more words from that cluster to build semantic network density.
- **Pace Adaptation:** If a user has not opened the app for 3+ days, the system reduces the new word quota for the next session and increases reviews to avoid overwhelm.

## **4.5 Gamification - Motivation Without Distraction**

Gamification elements in LexFlow are designed to sustain habit without replacing learning:

| **Element**          | **Mechanic**                                                                | **Design Rationale**                                                      |
| -------------------- | --------------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| Daily Streak         | Consecutive days with ≥1 completed session                                  | Habit-forming; does not penalize if already reviewed all due cards        |
| XP System            | Points per session based on accuracy and word difficulty                    | Progress visualization; not shown during exercises (no distraction)       |
| Mastery Badges       | Unlocked per 100 words mastered                                             | Long-term milestone celebration; semantic categories unlock themed badges |
| Weekly Report        | Stats: words reviewed, accuracy rate, weakest words, projected mastery date | Data-driven feedback sustains intrinsic motivation                        |
| Word of the Day      | Notification with 1 interesting slang/idiom per day                         | Engagement touchpoint for users not in a daily session habit yet          |
| Leaderboard (opt-in) | Friends-only leaderboard by weekly XP                                       | Social motivation without toxic comparison; strictly opt-in               |

# **5\. System Architecture**

## **5.1 High-Level Architecture**

LexFlow uses a classic 3-tier mobile architecture with a content delivery layer:

**Architecture Pattern**

React Native Client ↔ REST/WebSocket API (Node.js/Fastify) ↔ PostgreSQL + Redis Static word content served from CDN (S3 + CloudFront) - never from the API server. FSRS-5 computation runs client-side for zero-latency review scheduling.

| **Layer**          | **Technology**                               | **Responsibility**                                                 |
| ------------------ | -------------------------------------------- | ------------------------------------------------------------------ |
| Mobile Client      | React Native (Expo SDK 52)                   | UI, offline-first study, local FSRS-5 engine, audio playback       |
| API Server         | Node.js 22 + Fastify 5                       | Auth, user data sync, progress persistence, pipeline orchestration |
| Primary Database   | PostgreSQL 16                                | Users, progress, FSRS card states, reviews history                 |
| Cache Layer        | Redis 7                                      | Session tokens, daily review queues, leaderboard counters          |
| Content CDN        | AWS S3 + CloudFront                          | Pre-generated word JSON files, MP3 audio files                     |
| Word Corpus        | SUBTLEX Frequency Lists (offline TSV)        | Ranked 2,000-word list per language - build-time only              |
| Definitions + IPA  | Wiktionary API (free, open)                  | Definitions, IPA, etymology - build-time HTTP calls                |
| Example Sentences  | Tatoeba Corpus (free bulk download)          | Human-written native-speaker sentences - build-time local file     |
| Word Embeddings    | FastText Pre-trained Vectors (offline)       | Semantic distractor generation - build-time, ~2GB local model      |
| TTS Audio          | Coqui TTS / espeak-ng (offline, open source) | MP3 generation per word and sentence - build-time, no API cost     |
| Slang Content      | Urban Dictionary API (free, no auth)         | Informal register definitions and examples - build-time HTTP calls |
| Push Notifications | Expo Notifications + FCM/APNs                | Daily reminders, streak alerts, Word of the Day                    |
| Auth               | JWT (access 15min) + Refresh tokens          | Stateless auth with secure rotation                                |
| Monitoring         | Grafana + Prometheus + Sentry                | Performance, error tracking, user analytics                        |

## **5.2 Offline-First Design**

LexFlow is designed to function fully offline. This is critical for mobile language learners who may study on trains, flights, or in areas with poor connectivity.

| **Feature**   | **Online Behavior**                   | **Offline Behavior**                                    |
| ------------- | ------------------------------------- | ------------------------------------------------------- |
| Study Session | Reviews synced to server in real-time | Reviews stored in SQLite; batch sync on next connection |
| Word Content  | Streamed from CDN                     | Full 2,000-word JSON downloaded at first launch (~12MB) |
| Audio Files   | Streamed on demand                    | Learned words' audio cached locally via Expo FileSystem |
| New Words     | Pulled from CDN                       | Available from local cache (pre-downloaded)             |
| Progress Sync | Real-time POST to API                 | Queued in local sync queue; retried on reconnect        |
| XP / Streaks  | Written to PostgreSQL                 | Computed locally; reconciled on sync                    |

## **5.3 Client-Side FSRS-5 Engine**

The FSRS-5 scheduling algorithm runs **entirely on the client device** (JavaScript/TypeScript). This eliminates API round-trips for review scheduling, enabling instant next-card decisions and full offline functionality. The FSRS state (D, S, R, next_due) for each card is stored in the local SQLite database and synced to PostgreSQL on reconnection.

- Library: open-source fsrs-ts (TypeScript port of the Python reference implementation)
- Sync strategy: Last-write-wins with server timestamp authority on conflict
- State stored per card: { difficulty, stability, due_date, last_review, review_count, state }

# **6\. Data Models**

## **6.1 PostgreSQL Schema Overview**

### **Table: users**

| **Column**           | **Type**            | **Description**                             |
| -------------------- | ------------------- | ------------------------------------------- |
| id                   | UUID PK             | User identifier                             |
| email                | varchar(255) UNIQUE | Login email                                 |
| password_hash        | varchar             | bcrypt hash                                 |
| native_language      | varchar(10)         | ISO 639-1 code (e.g., 'tr', 'en')           |
| target_language      | varchar(10)         | Language being learned                      |
| created_at           | timestamptz         | Account creation                            |
| streak_current       | integer             | Current consecutive day streak              |
| streak_max           | integer             | All-time best streak                        |
| xp_total             | bigint              | Lifetime XP earned                          |
| daily_goal_words     | integer             | Words per day target (default: 10)          |
| subscription_tier    | enum                | free \| pro \| lifetime                     |
| subscription_expires | timestamptz         | Null if free or lifetime                    |
| preferences          | jsonb               | Topic tags, register, notification settings |
| timezone             | varchar(50)         | For streak midnight calculation             |

### **Table: words**

| **Column**         | **Type**     | **Description**                          |
| ------------------ | ------------ | ---------------------------------------- |
| id                 | UUID PK      | Word identifier                          |
| language_code      | varchar(10)  | Target language                          |
| word               | varchar(255) | The word itself                          |
| frequency_rank     | integer      | 1-2000                                   |
| part_of_speech     | varchar\[\]  | POS tags                                 |
| register           | varchar(20)  | formal\|neutral\|informal\|slang\|vulgar |
| definitions        | jsonb        | Array of definition objects per language |
| pronunciation_ipa  | varchar      | IPA string                               |
| audio_url          | text         | CDN URL to MP3                           |
| sentences          | jsonb        | Array of 3 sentence objects              |
| mnemonic_hint      | text         | AI memory hook                           |
| example_dialogue   | text         | Short dialogue                           |
| related_words      | varchar\[\]  | Synonyms/antonyms                        |
| tags               | varchar\[\]  | Topic tags                               |
| distractors        | varchar\[\]  | 4 distractor words for multi-choice      |
| difficulty_default | float4       | Initial FSRS D value                     |
| content_version    | integer      | For content updates/reruns               |

### **Table: user_cards (FSRS State per User per Word)**

| **Column**     | **Type**    | **Description**                                     |
| -------------- | ----------- | --------------------------------------------------- |
| id             | UUID PK     | -                                                   |
| user_id        | UUID FK     | → users.id                                          |
| word_id        | UUID FK     | → words.id                                          |
| state          | enum        | new \| learning \| review \| relearning \| mastered |
| difficulty     | float4      | FSRS D (personalized)                               |
| stability      | float4      | FSRS S (days)                                       |
| retrievability | float4      | FSRS R (current recall probability)                 |
| due_date       | timestamptz | Next scheduled review datetime                      |
| last_review_at | timestamptz | When last reviewed                                  |
| review_count   | integer     | Total times reviewed                                |
| lapse_count    | integer     | Times rated 'Again'                                 |
| introduced_at  | timestamptz | When word was first shown                           |

### **Table: reviews (Audit Log)**

| **Column**         | **Type**    | **Description**                                       |
| ------------------ | ----------- | ----------------------------------------------------- |
| id                 | UUID PK     | -                                                     |
| user_id            | UUID FK     | -                                                     |
| word_id            | UUID FK     | -                                                     |
| exercise_type      | varchar(30) | cloze\|multichoice\|reverse\|builder\|audio\|dialogue |
| rating             | integer     | 1=Again, 2=Hard, 3=Good, 4=Easy                       |
| response_time_ms   | integer     | How long user took to answer                          |
| was_correct        | boolean     | Whether answer was correct                            |
| reviewed_at        | timestamptz | Review timestamp                                      |
| scheduled_interval | float4      | FSRS-computed interval (days)                         |
| new_stability      | float4      | S after this review                                   |

# **7\. API Design**

## **7.1 REST Endpoints**

| **Method** | **Endpoint**                           | **Auth**      | **Description**                                                      |
| ---------- | -------------------------------------- | ------------- | -------------------------------------------------------------------- |
| POST       | /auth/register                         | Public        | Create account with email + password                                 |
| POST       | /auth/login                            | Public        | Returns access + refresh tokens                                      |
| POST       | /auth/refresh                          | Refresh token | Rotate access token                                                  |
| POST       | /auth/logout                           | Bearer        | Revoke refresh token                                                 |
| GET        | /users/me                              | Bearer        | Current user profile + stats                                         |
| PATCH      | /users/me                              | Bearer        | Update preferences, timezone, daily goal                             |
| GET        | /words?lang=en&rank_from=1&rank_to=100 | Bearer        | Paginated word list for a language                                   |
| GET        | /words/:id                             | Bearer        | Full word detail (sentences, audio, distractors)                     |
| GET        | /words/:id/audio                       | Bearer        | Redirect to CDN audio URL                                            |
| GET        | /sessions/today                        | Bearer        | Today's session: due reviews + new words queue                       |
| POST       | /sessions/start                        | Bearer        | Initialize a study session, returns session_id                       |
| POST       | /sessions/:id/review                   | Bearer        | Submit a review { word_id, rating, exercise_type, response_time_ms } |
| POST       | /sessions/:id/complete                 | Bearer        | End session, receive XP and summary                                  |
| GET        | /progress                              | Bearer        | User's overall progress stats                                        |
| GET        | /progress/streak                       | Bearer        | Streak details + history                                             |
| GET        | /progress/words                        | Bearer        | All user_cards with their FSRS state                                 |
| GET        | /leaderboard/friends                   | Bearer        | Weekly XP leaderboard among friends                                  |
| POST       | /friends/add                           | Bearer        | Send friend request by email                                         |
| GET        | /admin/pipeline/status                 | Admin JWT     | Content generation pipeline status                                   |

## **7.2 WebSocket Events**

A WebSocket connection (/ws) is maintained during active study sessions for real-time features:

| **Direction**   | **Event**         | **Payload**                       | **Purpose**                    |
| --------------- | ----------------- | --------------------------------- | ------------------------------ |
| Client → Server | session.review    | { word_id, rating, time_ms }      | Submit review answer           |
| Server → Client | session.next_card | { card: WordCard, exercise_type } | Push next card to client       |
| Server → Client | session.xp_update | { delta_xp, total_xp }            | Real-time XP animation trigger |
| Server → Client | streak.achieved   | { streak_count }                  | Streak milestone notification  |
| Client → Server | session.pause     | {}                                | Pause timer, save state        |

# **8\. Screen Flow & UX Design**

## **8.1 Screen Inventory**

| **Screen**                   | **Route**            | **Description**                                                          |
| ---------------------------- | -------------------- | ------------------------------------------------------------------------ |
| Splash                       | /                    | Logo + auth check, redirect to onboarding or home                        |
| Onboarding - Language Select | /onboarding/language | Select target language + native language                                 |
| Onboarding - Topics          | /onboarding/topics   | Multi-select interest tags (travel, business, etc.)                      |
| Onboarding - Goal            | /onboarding/goal     | Daily word quota (5/10/15/20) + notification permission                  |
| Home / Dashboard             | /home                | Today's session card, streak, XP bar, word count progress ring           |
| Study Session - Intro        | /session/intro       | Today's session overview: X reviews + Y new words                        |
| Study Session - Word Card    | /session/word        | Word intro: word → IPA → audio → 3 sentences                             |
| Study Session - Exercise     | /session/exercise    | Exercise card (adapts to exercise_type)                                  |
| Study Session - Rating       | /session/rating      | Post-answer: show correct answer + FSRS rating buttons                   |
| Study Session - Summary      | /session/summary     | XP earned, accuracy %, mastered count, next session preview              |
| Word Detail                  | /words/:id           | Full word entry: all sentences, dialogue, mnemonic, review history graph |
| Word Browser                 | /words               | Browse/search entire 2000-word list by status, tag, register             |
| Progress                     | /progress            | Charts: words mastered over time, daily accuracy, weakest words          |
| Settings                     | /settings            | Language pair, daily goal, notification times, subscription              |
| Subscription / Paywall       | /subscribe           | Pro plan feature comparison + payment (RevenueCat)                       |
| Profile                      | /profile             | Stats, badges, friends list, leaderboard                                 |
| Friends                      | /friends             | Friend list, add friend, leaderboard                                     |

## **8.2 Study Session UX Flow**

The most critical UX in the app. Designed for zero friction and maximum cognitive focus:

- **No navigation chrome:** During a session, the header and bottom tab bar are hidden. Full screen is dedicated to the card.
- **Progress bar only:** A thin progress bar shows session completion (not a number to avoid anxiety).
- **Answer first, then see:** Cloze and Reverse exercises show the answer only after user has committed to an answer, preventing passive reading.
- **Swipe to rate:** After seeing the correct answer, user swipes right (Easy/Good) or left (Hard/Again). Inspired by Tinder UX - fast and intuitive.
- **Micro-animations:** Correct answers trigger a subtle green flash + haptic. Incorrect triggers red flash + haptic. No lengthy celebration animations (Duolingo anti-pattern).
- **Audio auto-plays:** When a new word is introduced, audio plays automatically. User can tap to replay during exercises.

## **8.3 Home Dashboard Design**

The home screen communicates learning health at a glance without information overload:

| **Element**          | **Position**              | **Data Shown**                                             |
| -------------------- | ------------------------- | ---------------------------------------------------------- |
| Today's Session Card | Top, full width           | Reviews due + new words today, estimated time, 'Start' CTA |
| Streak Ring          | Below session card, left  | Current streak in days, flame icon                         |
| XP Progress Bar      | Below session card, right | XP toward next level, level number                         |
| Word Mastery Ring    | Center                    | X of 2000 words mastered - the most motivating metric      |
| Recent Words         | Below ring                | Last 5 words reviewed with their current mastery state     |
| Word of the Day      | Bottom                    | A featured interesting word/slang with 1-tap quick review  |

# **9\. Technology Stack (Full Detail)**

| **Category**      | **Technology**                      | **Version**         | **Justification**                                                                                             |
| ----------------- | ----------------------------------- | ------------------- | ------------------------------------------------------------------------------------------------------------- |
| Mobile Framework  | React Native + Expo                 | SDK 52              | Cross-platform; Expo managed workflow eliminates native toolchain complexity; OTA updates via EAS Update      |
| Navigation        | Expo Router                         | v4                  | File-based routing; typed routes; deep link support out-of-box                                                |
| State Management  | Zustand                             | 5.x                 | Lightweight; no boilerplate; perfect for offline-first card queue state                                       |
| Local Database    | expo-sqlite (SQLite)                | built-in            | Offline FSRS state storage; review queue; downloaded word content                                             |
| HTTP Client       | TanStack Query v5                   | 5.x                 | Server state management; optimistic updates; background sync                                                  |
| Animations        | React Native Reanimated             | 3.x                 | 60fps native-driver animations for card flips and swipe gestures                                              |
| Gestures          | React Native Gesture Handler        | 2.x                 | Swipe-to-rate gesture for FSRS rating UX                                                                      |
| Audio             | expo-av                             | built-in            | TTS audio playback; pitch/speed control                                                                       |
| Notifications     | Expo Notifications                  | built-in            | Daily streak reminders; Word of the Day push                                                                  |
| Haptics           | expo-haptics                        | built-in            | Correct/incorrect feedback                                                                                    |
| Payments          | RevenueCat SDK                      | 7.x                 | Cross-platform subscription management; A/B paywall testing                                                   |
| Analytics         | PostHog (self-hosted)               | 3.x                 | Privacy-first event tracking; funnel analysis; feature flags                                                  |
| Backend Runtime   | Node.js                             | 22 LTS              | Latest LTS; native fetch; strong ecosystem                                                                    |
| Backend Framework | Fastify                             | 5.x                 | 2× faster than Express; schema validation via JSON Schema; TypeScript-first                                   |
| ORM               | Drizzle ORM                         | 0.30+               | Type-safe SQL; lightweight; excellent PostgreSQL support; no magic                                            |
| Primary DB        | PostgreSQL                          | 16                  | JSONB for flexible content; excellent indexing; pg_cron for daily streak calculation                          |
| Cache / Queue     | Redis (Upstash)                     | 7.x                 | Session cache; daily review queue pre-computation; pub/sub for WS events                                      |
| Content Storage   | AWS S3 + CloudFront                 | -                   | Static word JSON + MP3 audio CDN; edge caching globally                                                       |
| Infrastructure    | Fly.io (App) + Supabase (DB option) | -                   | Low-latency global deployment; auto-scaling; managed PostgreSQL                                               |
| CI/CD             | GitHub Actions + EAS Build          | -                   | Automated mobile builds; environment-specific deployments                                                     |
| Word Corpus Data  | SUBTLEX Frequency Lists             | Free TSV            | Most frequency-accurate word ranking for spoken language; based on real subtitle corpora; covers 5+ languages |
| Definitions / IPA | Wiktionary API                      | Free, CC BY-SA      | 200+ languages; JSON endpoint; IPA, etymology, related words; no auth required                                |
| Example Sentences | Tatoeba Corpus (bulk download)      | Free, CC BY 2.0     | 13.4M+ sentences in 429 languages; human-written by native speakers; one-time download (~1GB TSV)             |
| Word Embeddings   | FastText Crawl Vectors (Meta)       | Free, CC BY-SA      | 157-language pre-trained vectors for semantic distractor generation; ~2GB file, runs locally                  |
| TTS - Primary     | Coqui TTS (offline)                 | MPL 2.0 open source | Neural-quality speech synthesis; runs locally; good for EN, DE, FR, ES, TR without any API cost               |
| TTS - Fallback    | espeak-ng (offline)                 | GPL v3 open source  | Lightweight robotic-quality TTS for all other languages; 100% offline; zero cost                              |
| Slang Data        | Urban Dictionary API                | Free, no auth       | Informal register definitions and example sentences; rate-limited but sufficient for build-time use           |
| Monitoring        | Grafana + Prometheus + Sentry       | -                   | API performance; error tracking; user-facing crash reports                                                    |

# **10\. Security Design**

## **10.1 Authentication**

- JWT access tokens: 15-minute expiry, signed with RS256 (asymmetric)
- Refresh tokens: 30-day expiry, stored as httpOnly cookie or SecureStore (mobile)
- Refresh token rotation: each use invalidates the old token (sliding window)
- Password hashing: bcrypt with cost factor 12
- OAuth 2.0 social login: Apple Sign-In (required for iOS), Google Sign-In

## **10.2 Data Protection**

- All API traffic: TLS 1.3 minimum
- Sensitive fields encrypted at rest: email (deterministic AES-256), password_hash
- User review data: not shared with third parties; used only for FSRS personalization
- GDPR compliance: full data export and account deletion endpoints
- Content pipeline: operates entirely on open public datasets - no user data ever leaves the system during content generation

## **10.3 Rate Limiting**

| **Endpoint Group**       | **Limit**     | **Window**                         |
| ------------------------ | ------------- | ---------------------------------- |
| POST /auth/login         | 5 attempts    | 15 minutes per IP                  |
| POST /auth/register      | 10 requests   | 1 hour per IP                      |
| POST /sessions/\*/review | 300 reviews   | 1 hour per user (abuse protection) |
| GET /words               | 500 requests  | 1 hour per user                    |
| All other endpoints      | 1000 requests | 1 hour per user                    |

# **11\. Zero-Cost Content Pipeline (Technical Detail)**

## **11.1 Build-Time vs Runtime**

Content generation is strictly **build-time only** - all 2,000 word entries are assembled once and stored in S3. The mobile app and API never make any external content calls during user sessions. This ensures:

- Zero latency: all content pre-generated and CDN-cached
- Zero runtime cost: no per-session API charges, ever
- Offline capability: full content downloadable to device
- Reproducibility: same pipeline input always yields same output

## **11.2 Pipeline CLI Commands**

The pipeline is a Node.js/TypeScript script suite. Each script is idempotent - safe to re-run without duplicating data.

| **Script**        | **Command**                         | **Runtime** | **Output**                                                            |
| ----------------- | ----------------------------------- | ----------- | --------------------------------------------------------------------- |
| 01_corpus.ts      | pnpm pipeline corpus --lang en      | ~1 min      | words_en.json - 2,000 entries with frequency rank + POS               |
| 02_definitions.ts | pnpm pipeline definitions --lang en | ~15 min     | Wiktionary definitions, IPA, etymology per word (HTTP)                |
| 03_sentences.ts   | pnpm pipeline sentences --lang en   | ~5 min      | Up to 5 Tatoeba sentences per word (local TSV lookup)                 |
| 04_classify.ts    | pnpm pipeline classify --lang en    | ~2 min      | Register tag (formal\|casual\|slang) per sentence - rule-based, local |
| 05_slang.ts       | pnpm pipeline slang --lang en       | ~10 min     | Urban Dictionary examples for slang-register words (HTTP)             |
| 06_distractors.ts | pnpm pipeline distractors --lang en | ~8 min      | 4 FastText-nearest distractors per word (local model)                 |
| 07_mnemonics.ts   | pnpm pipeline mnemonics --lang en   | ~2 min      | Etymology-based memory hint from Wiktionary data (local)              |
| 08_audio.ts       | pnpm pipeline audio --lang en       | ~90 min     | MP3 per word + per sentence via Coqui TTS (local, offline)            |
| 09_gap_fill.ts    | pnpm pipeline gap-fill --lang en    | ~5 min      | Flags words with <3 sentences; applies template or tier-3 fallback    |
| 10_validate.ts    | pnpm pipeline validate --lang en    | ~3 min      | Rule-based checks; rejects incomplete entries; outputs report         |
| 11_upload.ts      | pnpm pipeline upload --lang en      | ~8 min      | S3 upload of JSON + MP3 files; updates manifest.json on CDN           |

## **11.3 Tatoeba Sentence Lookup - Implementation**

The Tatoeba bulk TSV (downloaded once, ~1GB for all languages) is imported into a local SQLite database at pipeline setup. Sentence lookup is then a fast indexed SQL query:

**SQL Query Pattern**

SELECT s.text, s.lang, s.is_native FROM sentences s WHERE s.lang = 'eng' AND s.text LIKE '% ' || :word || ' %' -- word boundary match AND length(s.text) BETWEEN 40 AND 100 -- ~8-15 words AND s.word_count <= 15 ORDER BY s.is_native DESC, s.quality_score DESC LIMIT 5;

After sentence retrieval, a secondary filter checks that no supporting word in the sentence ranks below #5,000 in the SUBTLEX frequency list, preventing sentences that confuse learners with rare supporting vocabulary.

## **11.4 FastText Distractor Generation - Implementation**

The FastText pre-trained crawl vectors (~2GB binary file per language, downloaded once) are loaded into memory during the distractor stage. For each word, the nearest-neighbor algorithm finds semantically similar but lexically distinct words:

**Distractor Logic**

neighbors = fasttext_model.get_nearest_neighbors(word, k=20) -- Filter neighbors: -- 1. Not a morphological variant of the target (stem check) -- 2. Not in the target word's synonym list (WordNet) -- 3. Same part-of-speech as the target word -- 4. Not a substring/superstring of the target distractors = filtered_neighbors\[:4\]

This produces distractors that are plausible (semantically near) but clearly incorrect in the sentence context - the ideal multi-choice wrong answer.

## **11.5 Coqui TTS Audio Generation**

Coqui TTS runs fully offline on the pipeline machine (CPU is sufficient; GPU speeds up 10×). One MP3 is generated per word (for the word card pronunciation) and one per example sentence (for audio recognition exercises):

| **Language**    | **Coqui Model**                      | **Quality**    | **Fallback**                       |
| --------------- | ------------------------------------ | -------------- | ---------------------------------- |
| English         | tts_models/en/ljspeech/tacotron2-DDC | High (natural) | -                                  |
| Turkish         | tts_models/tr/common-voice/glow-tts  | Medium-High    | espeak-ng tr                       |
| Spanish         | tts_models/es/css10/vits             | High           | -                                  |
| French          | tts_models/fr/css10/vits             | High           | -                                  |
| German          | tts_models/de/thorsten/tacotron2-DDC | High           | -                                  |
| Other languages | - (no Coqui model)                   | -              | espeak-ng (robotic but functional) |

## **11.6 Validation Rules (Rule-Based, No AI)**

The validate stage (Step 10) enforces the following checks with no LLM required:

| **Rule**              | **Check**                              | **Action on Failure**                             |
| --------------------- | -------------------------------------- | ------------------------------------------------- |
| Minimum sentences     | Every word has ≥ 3 sentences           | Trigger gap_fill for that word                    |
| Definition present    | definitions\[\] is non-empty           | Re-fetch from Wiktionary; log if still empty      |
| IPA present           | pronunciation_ipa is non-empty string  | Generate from espeak-ng --ipa flag                |
| Audio file exists     | S3 key for word audio returns 200      | Re-run Coqui TTS for that word                    |
| Distractor count      | distractors\[\] has exactly 4 entries  | Re-run FastText distractor stage                  |
| Register distribution | At least 1 formal + 1 casual sentence  | Re-classify or fetch additional Tatoeba sentences |
| Sentence length       | 8 ≤ word_count ≤ 15 for all sentences  | Filter out and replace with next Tatoeba result   |
| Target word present   | Each sentence contains the target word | Purge sentence; fetch next from Tatoeba           |

# **12\. Monetization Strategy**

## **12.1 Freemium Model**

| **Feature**        | **Free Tier**                               | **Pro (\$6.99/mo or \$49.99/yr)** |
| ------------------ | ------------------------------------------- | --------------------------------- |
| Word Bank Access   | Top 200 words                               | Full 2,000 words                  |
| Languages          | 1 language                                  | All available languages           |
| Exercise Types     | Cloze + Multi-choice only                   | All 6 exercise types              |
| Daily Review Limit | 20 reviews/day                              | Unlimited                         |
| Offline Access     | Partial (200 words cached)                  | Full word bank cached             |
| Progress Analytics | Basic (streak only)                         | Full charts + weak word analysis  |
| Leaderboard        | No                                          | Yes                               |
| Word of the Day    | Yes                                         | Yes + history                     |
| Custom Topics      | No                                          | Yes - filter word intro by topic  |
| Ads                | Non-intrusive banner (never during session) | Ad-free                           |

**Paywall Strategy**

The paywall appears naturally at word #201, not as an interstitial or pop-up. The user hits a wall mid-progress, making the upgrade feel earned rather than forced. This is the highest-converting paywall placement in education apps (data: RevenueCat benchmarks).

## **12.2 Revenue Projections (Year 1 Targets)**

| **Metric**                  | **Conservative** | **Moderate** | **Optimistic** |
| --------------------------- | ---------------- | ------------ | -------------- |
| Monthly Active Users (MAU)  | 10,000           | 50,000       | 200,000        |
| Free-to-Pro Conversion      | 2%               | 4%           | 6%             |
| Avg Revenue Per Paying User | \$4.50/mo        | \$5.00/mo    | \$5.50/mo      |
| Monthly Recurring Revenue   | \$900            | \$10,000     | \$66,000       |
| Annual Recurring Revenue    | \$10,800         | \$120,000    | \$792,000      |

# **13\. Development Roadmap**

## **Phase 1 - MVP (Months 1-3)**

- **Month 1:** Backend API (auth, words, sessions, reviews) + PostgreSQL schema + FSRS-5 engine (TypeScript)
- **Month 1:** Content pipeline: SUBTLEX corpus + Wiktionary definitions + Tatoeba sentence fetch for English → Turkish (first language pair)
- **Month 2:** React Native client: onboarding, home dashboard, word card screen, cloze exercise, multi-choice exercise
- **Month 2:** Offline-first architecture: SQLite + sync queue + S3 content download
- **Month 3:** FSRS-5 integration end-to-end: review submission → state update → next scheduling → client sync
- **Month 3:** Basic gamification: streak, XP, session summary screen
- **Month 3:** TestFlight / Google Play internal testing release

## **Phase 2 - Growth Features (Months 4-6)**

- **Month 4:** All 6 exercise types implemented
- **Month 4:** RevenueCat subscription integration + paywall screen
- **Month 5:** Push notifications (streak reminders, Word of the Day)
- **Month 5:** Progress analytics screen with charts
- **Month 5:** 3 additional language pairs generated (Spanish, French, German)
- **Month 6:** Friends + leaderboard system
- **Month 6:** App Store + Google Play public launch

## **Phase 3 - Intelligence Layer (Months 7-12)**

- **Month 7-8:** Per-user FSRS-5 parameter personalization (fine-tuning on user review history)
- **Month 8-9:** AI conversation practice: live Claude API session where user practices using learned words in dialogue (Pro feature)
- **Month 9-10:** Semantic cluster analysis: auto-detect weak word categories, adapt introduction order
- **Month 10-11:** User-generated examples: allow Pro users to add their own sentences for a word (community layer)
- **Month 12:** 10+ language pairs; localized app UI in 5 languages

# **14\. Risk Analysis & Mitigations**

| **Risk**                                                          | **Probability** | **Impact** | **Mitigation**                                                                                                                                                                           |
| ----------------------------------------------------------------- | --------------- | ---------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Open source data quality inconsistency (Tatoeba sentence quality) | Medium          | Medium     | Native-speaker filter + length filter + frequency ceiling eliminates most low-quality sentences; gap-fill strategy handles missing data; rule-based validation catches structural issues |
| Tatoeba coverage gap for rare/slang words                         | Medium          | Low        | Tiered gap-fill strategy: template generation → WordNet examples → minimal Claude API fallback (~\$0.20 total). Pipeline flags all gaps before upload.                                   |
| FSRS-5 algorithm bugs (incorrect scheduling)                      | Low             | High       | Use battle-tested open-source fsrs-ts library; unit test against reference implementation; A/B test vs SM-2 fallback                                                                     |
| App Store rejection (education + subscription)                    | Low             | Medium     | Use Apple's required native IAP (RevenueCat handles); review guidelines compliance from day 1                                                                                            |
| Low user retention (language learning is hard)                    | High            | High       | Sustainable 10-min sessions; no punishment for breaks; strong onboarding showing immediate value (first 5 words in <3 min)                                                               |
| Tatoeba or Wiktionary API downtime                                | Low             | Low        | Pipeline runs at build-time only, not runtime. Tatoeba is a bulk download (local file); Wiktionary calls can be retried. Neither affects live app users.                                 |
| Competition from Duolingo / Anki updates                          | Medium          | Medium     | Differentiation on speed (2,000-word focus) + automation (no setup) + FSRS-5 (better algorithm than Duolingo's)                                                                          |
| Data breach / user PII exposure                                   | Low             | Critical   | No PII in content pipeline; email encrypted at rest; GDPR endpoints; security audit before launch                                                                                        |
| Offline sync conflicts (FSRS state diverge)                       | Medium          | Medium     | Last-write-wins with server timestamp as authority; client shows 'sync pending' UI; audit log of all reviews                                                                             |

# **15\. Appendices**

## **Appendix A - Supported Language Pairs (Planned)**

| **Target Language** | **Native Language Support**                   | **Pipeline Priority** | **Status**  |
| ------------------- | --------------------------------------------- | --------------------- | ----------- |
| English             | Turkish, Spanish, Chinese, Arabic, Portuguese | P0 - MVP              | In Progress |
| Spanish             | English, Portuguese, Turkish                  | P1 - Phase 2          | Planned     |
| French              | English, Spanish, Turkish                     | P1 - Phase 2          | Planned     |
| German              | English, Turkish                              | P1 - Phase 2          | Planned     |
| Japanese            | English, Chinese                              | P2 - Phase 3          | Planned     |
| Mandarin Chinese    | English                                       | P2 - Phase 3          | Planned     |
| Italian             | English, Spanish                              | P2 - Phase 3          | Planned     |
| Korean              | English, Chinese                              | P2 - Phase 3          | Planned     |

## **Appendix B - FSRS-5 Core Formulas Reference**

**Retrievability Formula**

R(t) = (1 + t / (9·S))^(-1) where t = elapsed days since last review, S = stability (days to 90% recall) At t=0: R=1.0 (just reviewed). At t=S: R=0.90 (exactly the target retention).

**Stability Update (Good rating)**

S'\_r = S · e^(w₁·(11-D)·S^(-w₂)·(e^(w₃·(1-R))-1)) where w₁, w₂, w₃ are global parameters trained on 700M reviews, personalized per-user over time.

## **Appendix C - Content Pipeline Cost Estimate**

| **Stage**                       | **Tool / Service**              | **Cost Per Language Pair**     | **Notes**                                                     |
| ------------------------------- | ------------------------------- | ------------------------------ | ------------------------------------------------------------- |
| Word Corpus (SUBTLEX)           | Local TSV file                  | \$0                            | One-time download, no ongoing cost                            |
| Definitions + IPA (Wiktionary)  | Free HTTP API                   | \$0                            | Build-time only; rate-limited at 1 req/sec is sufficient      |
| Example Sentences (Tatoeba)     | Local SQLite (bulk download)    | \$0                            | ~1GB download once; all queries local after import            |
| Distractor Gen (FastText)       | Local model file (~2GB)         | \$0                            | CPU inference; one-time download per language                 |
| Audio TTS (Coqui TTS)           | Local inference (CPU/GPU)       | \$0                            | Runs on pipeline machine; no API fees ever                    |
| Audio TTS (espeak-ng fallback)  | Local binary                    | \$0                            | Installed package; zero cost                                  |
| Slang (Urban Dictionary)        | Free HTTP API                   | \$0                            | Build-time only; free endpoint                                |
| Gap Fill - Tier 1 & 2           | Local template engine / WordNet | \$0                            | Handles ~90-95% of gap words                                  |
| Gap Fill - Tier 3 (AI fallback) | Claude API (edge case only)     | ~\$0.10-0.20                   | Only for words with zero Tatoeba coverage (~50-100 words max) |
| S3 Storage                      | AWS S3                          | ~\$0.50/mo                     | ~50MB per language pair (JSON + MP3 files)                    |
| CloudFront CDN                  | AWS CloudFront                  | ~\$1-3/mo                      | Scales with active user downloads                             |
| TOTAL (one-time build)          | -                               | ~\$0.10-0.20 per language pair | vs. \$30-50 with AI pipeline                                  |
| TOTAL (ongoing monthly)         | -                               | ~\$1.50-3.50/mo                | Pure infrastructure - no API subscriptions                    |

**Cost Efficiency Summary**

The zero-cost pipeline reduces content generation cost from ~\$30-50 per language pair to ~\$0.20 or less - a 150-250x cost reduction. The monthly ongoing cost is pure S3 + CDN infrastructure (~\$2/mo per language pair). At 10,000 MAU, a single Pro subscriber pays for 3+ months of all infrastructure costs.

LexFlow SDD v1.1 · May 2026 · Confidential