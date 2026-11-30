# Veto: submission write-up

Draft for the #BuildHybridAI submission form. Section names follow the usual form fields; copy
each into its box.

- **Live app:** https://veto-hybrid-ai.web.app
- **Code:** https://github.com/successaje/veto (Apache 2.0)
- **Video:** https://youtu.be/HU_t1qLiORg
- **Devpost:** https://devpost.com/software/veto-ihx1fr

## Tagline

Pick a place that works for everyone. Nobody has to explain why.

## Platform

Web (Chrome): Gemini Nano in Chrome through Firebase AI Logic hybrid inference.

## Value proposition

Groups can decide where to go without anyone disclosing health, money, sobriety or access needs.
The private part runs on each person's own device, so the promise holds by design, not by policy.

## The dinner nobody wants to explain

Priya is fourteen weeks pregnant and hasn't told anyone yet. Dev is eight months sober. Sam is broke
until Friday. Lena's knee can't manage stairs.

Their group chat is picking dinner. Someone suggests the sushi place with the rooftop bar, and
everyone replies "sounds good". Now four people have the same choice: say something private to the
whole group, or go along and spend the evening working around it. Most people go along. Some stop
coming.

Veto is for that moment. Each person writes what matters in a private note, in their own words.
Gemini Nano reads it on their own device. The group never sees the note, the reasons, or who ruled
anything out. It only gets the answer: **a place that works for everyone, and nobody had to explain
why.**

## Veto in one minute

- **The problem:** group plans make people choose between their privacy and being included.
  Pregnancy, recovery, disability, money, faith and allergies are common, and rarely things anyone
  wants to announce in a group chat.
- **The idea:** split the decision so each part runs where it belongs. The cloud knows the world, so
  it works from the public plan. Your device knows you, so it reads your note and decides privately.
  The group only learns anonymous counts.
- **Why it has to be hybrid:** a cloud-only version would have to upload everyone's notes. A
  device-only version can't find places. Veto uses Firebase AI Logic's three inference modes on
  purpose, one for each kind of data.
- **Built and live:** a complete web app for Chrome at https://veto-hybrid-ai.web.app. Five AI calls,
  a gate that refuses any private answer that didn't come from the device, Firestore rules that make
  votes anonymous and impossible to peek at, and a log of everything that left each device.
- **Measured, not assumed:** on a MacBook Air (M3, 8 GB) in Chrome, the private reading never missed
  a hard limit across three eval runs (recall 1.000, precision 0.93–1.00).

## How Veto meets the judging criteria

- **Technological implementation:** every AI call has a deliberately chosen inference mode
  (`PREFER_ON_DEVICE`, `ONLY_ON_DEVICE`, `ONLY_IN_CLOUD`). The private calls are gated and verified
  by `inferenceSource`, because the SDK otherwise falls back to the cloud silently. Code checks each
  reading against the note's own words. Security rules are tested against the emulator in CI.
- **Design:** a complete flow, from plan to room to private note to vote to result, with loading,
  error, offline and empty states. People see exactly what their device understood and can correct
  it. Demo data is labelled as demo data.
- **Potential impact:** any group with someone who has a reason they'd rather not say. That is most
  groups. The same pattern fits trips, team lunches, family events and dating, anywhere a shared
  choice meets a private constraint.
- **Quality of the idea:** privacy is the product, not a setting. The architecture is the promise:
  the note can't leak because it never leaves the device, and the group can't work out who vetoed
  what because the counts stay hidden until everyone has voted.

## What it does

1. The host describes the plan in a sentence ("Dinner Friday 7pm in Riverside for 4"). The room
   details are filled in by Gemini Nano on the device when it can, by Gemini in the cloud when it
   can't. They are public to the room anyway.
2. Everyone writes a private note. Gemini Nano in Chrome reads it on the device and shows a
   plain-language read-back ("Your device will rule out places serving mostly raw fish and soft
   cheese, and bars") that the person can correct.
3. The host starts the vote. Options are found in the cloud from the room's public details only.
4. Each device checks every option against its owner's note and shows them, privately, what works
   and why. Only anonymous counts are sent: "can't do it" for some options, a score for the rest.
5. When everyone has voted, the group sees the place that works for everyone, a short explanation,
   and how many options were ruled out. Nobody learns who ruled out what, or why.

Every device also keeps a log of exactly what left it ("What left this device").

## How we built it: the hybrid split

Five AI calls, each with an inference mode chosen for what it handles:

| Call               | Firebase AI Logic mode                                 | What it sees                   | Why there                                                  |
| ------------------ | ------------------------------------------------------ | ------------------------------ | ---------------------------------------------------------- |
| Room helper        | `PREFER_ON_DEVICE`                                     | The host's public plan         | Free and instant on device; works in any browser via cloud |
| Find options       | `ONLY_IN_CLOUD` + Google Maps grounding                | The room's public details only | Needs world knowledge and real places                      |
| Understand my note | `ONLY_ON_DEVICE`, gated                                | The private note               | Must never leave the device                                |
| Private fit check  | Code for hard rules, `ONLY_ON_DEVICE` for soft scoring | The note and the options       | Must never leave the device                                |
| Explain the pick   | `PREFER_ON_DEVICE`                                     | Public facts about the winner  | Nothing private in it                                      |

"The model reads; code decides." The on-device model turns a note into a structured profile in a
shared vocabulary (foods, access, noise, budget, drinking). The cloud describes options in the same
vocabulary. Plain, unit-tested code compares the two, so vetoes are predictable and identical on
every platform.

Firebase underneath:

- **Firebase AI Logic** (Gemini Developer API) for all five calls, hybrid on the web with Chrome's
  built-in Gemini Nano.
- **Firestore** holds the room, the public options, a content-free ballot per member, and the
  tally. Security rules enforce one ballot per member, bounded increments, and a tally nobody can
  read until everyone has voted, so nobody can diff counts after each vote to work out who vetoed
  what. 11 rules tests run against the emulator in CI.
- **Anonymous Authentication**, **App Check** (reCAPTCHA Enterprise), **Remote Config** (models,
  where options come from, prompt overrides without a release) and **Hosting**.

The web app is TypeScript and Vite with no framework: a static landing page with no Firebase and
almost no JavaScript, and the app at `/app`.

## Challenges we ran into

- **`ONLY_ON_DEVICE` isn't a guarantee.** In browsers without Chrome's Prompt API, the Firebase JS
  SDK (13.x) quietly sends the request to the cloud. For a feature that promises "never leaves your
  device", every private call goes through a gate first and checks `inferenceSource` after; an
  answer that didn't come from the device is discarded and logged as blocked.
- **Gemini Nano invented constraints.** The first real run on a laptop gave recall 1.000 but
  precision 0.693: it added step-free, quiet and no-bars rules to notes that never mentioned them.
  In a group, invented vetoes pile up until nothing works for anyone. Four mostly-empty worked
  examples fixed most of it, but the model then copied from them ("avoid peanuts" for a sober note).
  The fix that held: code checks each reading against the note's own words. A rule stays only if
  the note gives a reason for it, and a few unambiguous phrases (sober, wheelchair, pregnant,
  coeliac) always set their rules.
- **8 GB of memory.** With the 4 GB model loaded, some answers never came back. Every on-device
  call now has a 30-second deadline and a way forward (fill in the form by hand) instead of a
  spinner.
- **Grounding needs billing.** Grounding with Google Maps (and Search) returned 429 on a project
  without billing. Maps grounding is built, with a source link for every place as the terms
  require, but switched off. Rooms get a clearly labelled demo list, and fall back to it if Maps
  ever fails.
- **A secret in the bundle.** An App Check debug token was inlined into the production build by
  Vite. We caught it before the first deploy; the build now fails if it sees one.

## Accomplishments we're proud of

- The privacy promise is enforced in three places, not just stated: the on-device gate, Firestore
  security rules, and a log the user can read.
- Measured on real hardware. On-device in Chrome on a MacBook Air (M3, 8 GB), across three eval
  runs: hard-constraint recall 1.000, precision 0.93–1.00, exact veto sets 7–8 of 9, about 6 s per
  note.
- A person always sees and can correct what their device understood.

## What we learned

- Small on-device models are good readers and bad at leaving fields empty. Few-shot examples help,
  checking against the source text helps more, and a human read-back is still needed.
- Choosing the inference mode per call, by what the data is, makes the architecture simple to
  explain: the cloud knows the world, your device knows you.

## What's next

- Android (Gemini Nano) and iOS (Apple Foundation Models) clients. The vocabulary, matcher cases
  and eval set are shared and ready for them.
- Turn on Maps grounding (billing, a budget alert, and expiry for stored results).
- A larger eval set with notes held back from tuning.
- Enforce App Check.

## Built during the submission period

Everything in the repository was written from scratch between November 17 and November 30, 2026:
the web app, the landing page, the security rules and their tests, the eval set and the docs. It
uses open-source libraries (Firebase JS SDK, Vite, TypeScript, Vitest, Fontsource fonts) under their
licenses; no other pre-existing code. The commit history shows the work in pull requests.

## Built with

Firebase AI Logic, Gemini Nano (Chrome built-in AI), Gemini 3.5 Flash-Lite in the cloud (3.8 Flash
for the Maps search), Cloud Firestore, Firebase Authentication, App Check with reCAPTCHA Enterprise, Remote Config, Firebase
Hosting, TypeScript, Vite.

## Testing instructions for judges

- Open https://veto-hybrid-ai.web.app/app. To play a group, use two or more Chrome profiles (or two
  people): one creates a room and shares the link, the others join.
- **On-device features** need desktop Chrome with built-in AI. Check `chrome://on-device-internals`;
  Chrome needs 22 GB free disk to start the one-time model download (about 4 GB). Start it from
  **Your note → Download private AI**.
- **Without on-device AI** (Safari, Firefox, mobile, or an unsupported machine), the private steps
  are never sent to the cloud instead: people vote by hand, which works in any browser. The room
  helper and the explanation use the cloud.
- **What left this device** shows every AI call and database write from that browser.
- The eval runs at https://veto-hybrid-ai.web.app/eval (synthetic notes only).
