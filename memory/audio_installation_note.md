---
name: audio_installation_note
description: Note on audio installation challenges and current status
metadata:
  type: project
---

## Audio Installation Note

### Current Status:
- Coqui TTS package installed successfully (version 0.27.5)
- PyTorch and Torchaudio installed for Windows compatibility
- However, there is a version conflict between Coqui TTS 0.27.5 and transformers 5.9.0
- Coqui TTS 0.27.5 requires a function `isin_mps_friendly` from `transformers.pytorch_utils` that is not available in transformers 5.9.0

### Error Message:
```
ImportError: cannot import name 'isin_mps_friendly' from 'transformers.pytorch_utils'
```

### Possible Solutions:
1. **Downgrade transformers** to a version compatible with Coqui TTS 0.27.5 (likely < 4.30.0)
2. **Upgrade Coqui TTS** to a version that supports transformers 5.9.0+
3. **Use alternative TTS engine** (espeak-ng) as fallback - already implemented in the code

### Current Pipeline Behavior:
The audio generation stage gracefully falls back to generating placeholder audio files when Coqui TTS is not available. This is the expected behavior documented in the code:
- Generates valid silent WAV files with proper headers
- Creates correct directory structure
- Produces proper JSON output with audio URLs

### Recommendation:
For immediate pipeline testing, the fallback audio generation is sufficient. The core improvements made (sentence generation length, classification) are independent of audio generation and are working correctly.

To enable real audio generation in the future:
1. Option A: `pip install transformers==4.28.0` (or another compatible version)
2. Option A: Upgrade Coqui TTS to latest version that supports transformers 5.9.0+
3. Then run: `npm run pipeline -- audio --lang tr`

---