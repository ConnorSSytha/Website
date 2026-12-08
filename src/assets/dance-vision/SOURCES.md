# Dance Vision motion study

VOA News filmed the dancers in *Hiplet: When Ballet Meets Hip-Hop* (2019). Wikimedia Commons identifies the footage as public domain in the United States. [Original video and license](https://commons.wikimedia.org/wiki/File:Hiplet-_When_Ballet_Meets_Hip-Hop.webm)

The portfolio clip is a silent crop of approximately 0.5–5.5 seconds of that report. DanceVision uses this excerpt in its `crossing` test, where one dancer passes in front of another. The portfolio uses the recorded SAM 2.1 dancer masks and MediaPipe Heavy joint estimates from that test. [DanceVision benchmark](https://github.com/ConnorSSytha/Dancevision-1.0/blob/main/scripts/benchmark_trackers.py)

`hiplet-study.webp` contains 27 isolated, blue-tinted exposures of one dancer. `hiplet-tracks.json` contains their timestamps, image-space joint coordinates for the exposures, and both dancers’ joint coordinates in the cropped video. The player draws three exposures from the same take and shows both measured tracks in footage view. Low-confidence or missing joints appear as gaps. The portfolio plays back these recorded results. The full application analyzes the dancer’s own videos locally.
