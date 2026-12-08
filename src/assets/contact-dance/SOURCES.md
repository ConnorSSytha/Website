# Contact dance

The dancers in the contact section perform a routine from a [TikTok video by @notorlandolucas](https://www.tiktok.com/@notorlandolucas/video/7638000769379208468), where two dancers perform it side by side. The video itself is not part of the site.

`tracks.json` holds what Dance Vision measured from that video in the project “for web”: MediaPipe Pose Landmarker Heavy, run on every frame at 30 fps. It covers the dancer on the left from 1.0 to 15.0 seconds into the video, once the dancer has settled into place. Each frame lists the nose, shoulders, elbows, wrists and hips in video pixels (576 × 1024). The five frames where Dance Vision lost the dancer are `null`. The video stops at the dancers’ shins, so `src/components/choreography.js` places the feet on the floor and bends the knees as the hips move.

The beat comes from the video’s music. Its kick drum fits a steady 84.97 BPM, one beat every 0.7061 seconds, to within 8 ms. `beat.first` is where the dancer’s head and shoulders first dip on that beat, 0.21 seconds into the recording. The title’s letters land on the same beat.
