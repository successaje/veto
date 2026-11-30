# Demo video

Under 3:00, public on YouTube, English captions ([`demo-captions.srt`](demo-captions.srt)). Judges
may score from the video alone, so every claim is shown on screen, not just said.

Everything here exists in the live build at https://veto-hybrid-ai.web.app and was run in Chrome
157 on a MacBook Air (M3, 8 GB). Four Chrome profiles play four friends on one Mac.

## The four friends

Each note was read on-device in real Chrome before this script was written. Paste them exactly.

| Profile | Private note                                                                                                    | What the device should read                     |
| ------- | --------------------------------------------------------------------------------------------------------------- | ----------------------------------------------- |
| Priya   | I'm 14 weeks pregnant and haven't told anyone yet. No raw fish or soft cheese, and nowhere that's mostly a bar. | rules out raw fish and soft cheese, and bars    |
| Dev     | Eight months sober. Restaurants that serve drinks are fine, just not places where drinking is the main thing.   | rules out bars and places built around drinking |
| Sam     | Money's tight until Friday. About $20 a head, max.                                                              | rules out anything over $20 a person            |
| Lena    | My knee is bad, so no stairs. If nobody knows whether a place has steps, I'd rather skip it.                    | rules out places without clear step-free access |

With these notes, 7 of the 10 options are ruled out and **Green Bowl** wins (Taco Lucha and Pho
Corner also work). If a reading comes out different, fix it in the editor under "What your device
understood" and keep going: the person checking what their device read is part of the design.

## Before recording

1. Quit everything you don't need (this Mac has 8 GB; the model uses about 4 GB), then restart
   Chrome. Close other tabs.
2. Create Chrome profiles Priya, Dev, Sam and Lena. In each, open
   https://veto-hybrid-ai.web.app/app/note and wait for "Private AI is ready" in the header. The
   model is shared across profiles, so it downloads only once.
3. Off camera, paste Dev's, Sam's and Lena's notes and press **Read my note on this device** in
   their profiles. Priya's note is written on camera.
4. Set every window to the same size and Chrome zoom to 125%, so text is readable at 1080p.
5. Open the Firebase console in Priya's profile at Firestore → `rooms` (signed in as the project
   owner), ready for the proof shot.
6. Do one full run off camera first. Then delete Priya's note (**Delete my note**) and start fresh.

Record with Cmd+Shift+5 (selected window), narrate over it afterwards, and record every shot twice.

## Shots

| Time | Profile        | Screen and action                                                                                                                                                                                         | Narration (also the captions)                                                                                                                                                |
| ---- | -------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 0:00 | Priya          | Landing page at `/`. Let the example play: four notes, options struck out, "Works for everyone: Green Bowl."                                                                                              | Four friends are picking dinner. One is pregnant and hasn't told anyone. One is sober. One is broke until Friday. One can't do stairs.                                       |
| 0:12 |                | Same page, hold on the headline.                                                                                                                                                                          | Nobody should have to explain any of that to the group. Veto picks a place that works for everyone, and nobody has to say why.                                               |
| 0:22 | Priya          | `/app`. Type "Dinner Friday 7pm in Riverside for 4, somewhere relaxed" and press **Set up the room**. Room details fill in with the **On this device** tag (lock icon). **Create room and get the link**. | Priya describes the plan. Chrome's built-in Gemini Nano fills in the room details, right here on the laptop.                                                                 |
| 0:37 | Priya          | **Your note**. Paste Priya's note, press **Read my note on this device**. Hold on the read-back and the **On this device** tag. Scroll the editor briefly.                                                | Her private note is read by the model on her device. It is never uploaded. She sees exactly what her device understood, and can change it.                                   |
| 0:57 | Dev, Sam, Lena | Each opens the invite link, types a name, **Join the room** (quick cuts).                                                                                                                                 | Everyone joins from the link. Each of them already has a private note on their own device.                                                                                   |
| 1:07 | Priya          | Room page: **Find options and start the vote**. The list appears; scroll to "These are demo places, made up for trying Veto."                                                                             | The host starts the vote. Options come from the cloud, using only the room's public details. Today that's a demo list; live Google Maps search is built and switched off.    |
| 1:22 | Priya          | **Decide privately on this device**. Options get struck through with private reasons: "Not for you: centres on raw fish". "5 of 10 work for you." and "Only you can see this."                            | Now each device checks every option against its owner's note. Priya sees why places don't work. Nobody else ever will.                                                       |
| 1:40 | Priya          | **Send my anonymous vote**. Then Dev, Sam and Lena: **Decide privately**, **Send** (quick cuts).                                                                                                          | What's sent is anonymous counts. Not the note, not the reasons, not who ruled what out.                                                                                      |
| 1:55 | Priya          | Results: "Works for everyone: Green Bowl", the explanation with its tag, "7 options didn't work for someone. Nobody had to explain."                                                                      | Green Bowl works for all four. Seven places were ruled out, and nobody had to say why.                                                                                       |
| 2:10 | Priya          | Firebase console: `rooms/<id>/tally/main` (only numbers), then `ballots/<uid>` (only a timestamp).                                                                                                        | Here's everything the server has: counters and a timestamp per vote. Security rules keep the counts hidden until everyone has voted, so nobody can work out who vetoed what. |
| 2:25 | Priya          | **What left this device**: the timeline with on-device and cloud entries.                                                                                                                                 | And every device keeps a log of exactly what left it. Priya's note never appears, because it never left.                                                                     |
| 2:35 | Priya          | Turn Wi-Fi off. **Your note**: change one word, press **Read my note on this device**. It still works.                                                                                                    | The private part doesn't need the internet at all.                                                                                                                           |
| 2:45 | Priya          | README on GitHub: the evaluation table.                                                                                                                                                                   | We measured it on real hardware: the private reading never missed a hard limit across three eval runs.                                                                       |
| 2:53 |                | Landing page, Veto wordmark.                                                                                                                                                                              | The cloud knows the world. Your device knows you.                                                                                                                            |

## If something goes wrong on camera

- **The Wi-Fi-off shot (2:35) is untested.** Rehearse it before recording; if the note won't read
  offline, cut the shot and trim its narration rather than claim it.

- **"Your device took too long"**: the Mac is short on memory. Quit an app, press the button again.
- **A reading is off**: fix it in the editor and save. Keep the shot if it looks natural; it shows
  the person staying in control.
- **The vote won't start**: check the connection; the host's button can be pressed again.
