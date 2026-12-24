# Media sources — AVICENNA-QA-01

All five selected clips were inspected on their Pexels media pages. Each page displayed **Free** under License and provided a download route. The renderer downloads the MP4 files from the Pexels CDN host already allowlisted in `prepare_manifest.py`. Keep this source register with the project.

| Scene | Pexels creator | Media page | Direct CDN file | Page-reported format |
|---|---|---|---|---|
| 1 — candlelit old books | Attila Pergel | https://www.pexels.com/video/old-books-and-burning-candle-10425839/ | https://videos.pexels.com/video-files/10425839/10425839-hd_2560_1440_25fps.mp4 | 3840×2160, 11s, 25fps |
| 2 — sleeping person | Max Vakhtbovych | https://www.pexels.com/video/person-sleeping-on-a-bed-7394161/ | https://videos.pexels.com/video-files/7394161/7394161-uhd_2560_1440_30fps.mp4 | 3840×2160, 15s, 59.94fps |
| 3 — glowing brain animation | deconjpa | https://www.pexels.com/video/a-brain-with-a-pink-glow-in-the-dark-background-18388881/ | https://videos.pexels.com/video-files/18388881/18388881-uhd_1920_1440_60fps.mp4 | 1920×1440, 14s, 60fps |
| 4 — macro green leaf | ArtHouse Studio | https://www.pexels.com/video/macro-shot-of-a-green-leaf-7663498/ | https://videos.pexels.com/video-files/7663498/7663498-hd_1080_1920_25fps.mp4 | 1080×1920, 14s, 25fps |
| 5 — closing a book | Fernanda Nascimento | https://www.pexels.com/video/close-up-shot-of-a-person-closing-a-book-3893400/ | https://videos.pexels.com/video-files/3893400/3893400-hd_1920_802_30fps.mp4 | 1920×802, 12s, 30fps |

## Usage notes
- These are stock cutaways, not historical footage and not portraits of Avicenna.
- Scene 2 is a literal sleep visual; the dream-world effect still needs to be created in editing or motion graphics.
- Scene 3 is a modern brain visualization, not an image of Avicenna's own scientific knowledge.
- Scene 5 is very wide (960:401); crop carefully to keep the hand and book visible in the vertical 9:16 composition.
- The Pexels page displayed a Free license at inspection time. Retain the source page and creator attribution in the project archive, and re-check the license page before public release.
- The renderer's downloader accepts only the allowlisted Pexels CDN host and limits each file to 100 MB. Actual CDN availability and successful download still need to be tested by a workflow run.
- No footage has been downloaded or rendered by this commit.


### Scene 3 source correction
The brain animation was replaced because the dialogue asks how to assess a medicine's effect. The selected laboratory clip is:
- Creator: Artem Podrez
- Pexels page: https://www.pexels.com/video/a-scientist-looking-at-test-tubes-in-a-lab-8533503/
- License shown on page: Free
- Page-reported format: 2160×3840, 9:16, 9 seconds, 30fps
- Direct CDN file: https://videos.pexels.com/video-files/8533503/8533503-uhd_1440_2560_30fps.mp4
