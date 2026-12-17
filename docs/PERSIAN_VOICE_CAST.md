# Attari Behesht — Approved Persian Voice Cast

This is the canonical voice reference for all Attari Behesht reels. Do not replace these voices with an unreviewed narrator or a Pashto/Afghan-accented voice.

## Approved two-voice cast

| Role | Voice | Locale | Voice ID | Use |
|---|---|---|---|---|
| Male narrator | Farid | Persian (Iran) | `fa-IR-FaridNeural` | Historical context, factual narration, transitions |
| Female narrator | Dilara | Persian (Iran) | `fa-IR-DilaraNeural` | Explanations, complementary narration, dialogue |

## Voice source and implementation

- Speech engine/client: Edge TTS (`edge-tts` Python package; community client).
- Voice service/provider: Microsoft Azure Neural voices, Persian (Iran).
- Dependency pin: `requirements-voice.txt`.
- Shared generator: `voiceover.py`.
- Reproducible sample workflow: `.github/workflows/voice-sample.yml`.
- Existing production use: `scripts/create_razi_assets.py` alternates Farid and Dilara scene by scene.
- Jorjani production uses the same two IDs in `scripts/create_jorjani_assets.py`.

## Generation defaults

- Rate: `-3%` to `-4%` depending on project timing.
- Volume: `+0%`.
- Generate separate scene-aligned files when using two narrators.
- Keep the voice ID in the attribution/production metadata for every reel.

## Quality-control rules

1. Use only `fa-IR-FaridNeural` and `fa-IR-DilaraNeural` unless the user explicitly approves a change.
2. Listen to the generated samples before final delivery; a configured ID alone is not proof of acceptable pronunciation or performance.
3. Check Iranian Persian pronunciation, natural pauses, clipping, loudness consistency, and scene synchronization.
4. Never label an unlistened generated sample as approved.
5. Rendering this audio does not authorize publishing the reel.

## Official voice catalogue

Microsoft documents the Persian (Iran) neural voice options in its Azure AI Speech language and voice support catalogue:
https://learn.microsoft.com/azure/ai-services/speech-service/language-support
