# The learning story

Draft for a project page. **Parts in [brackets] need the team to fill them in.**

**Name:** DIY
**Pitch:** Open up real machines, see what each part does, then build your own from scrap. No lab needed.
**Team:** [every contributing member and what they did]

## The learner
A student of about 12 to 16 who is curious about how machines work, at a school with no workshop, lab or kits.

## The task
Explain what the main parts of a real machine do, and put them in a sensible building order.

## The barrier
You learn how a machine works by opening one. That takes a machine you may take apart, tools, space and someone who knows it. Without those, students are left with a flat labelled diagram that doesn't move and can't be taken apart. Interactive 3D often adds barriers of its own: it needs a mouse, good eyesight, a fast device and a fast connection.

## What DIY changes
- **Open the machine.** 73 machines in 14 worlds can be explored part by part, from a bicycle, a toilet and a phone to a wheelchair, a hand pump and a Braille display. Bodies turn to glass so the inside shows.
- **Watch it work.** Each one runs in a place that explains it: the tractor ploughs a field, the submarine floods its tanks and sinks.
- **Put it back together.** Build mode uses the real assembly order and gives hints.
- **See what you learned.** TEST ME asks the same 4 questions before and after.
- **Make one.** Every machine has a scrap-build guide with tools, steps and safety notes.

## Before and after: one example
*A worked example made by the developers, not a result from a student.*

| | Task: "Two sliding legs with springs and oil inside. Turning the bars steers." Which part is it? |
| --- | --- |
| **Before** | Sam has only seen a motorcycle from outside, and picks "I'm not sure yet". Nothing is marked wrong. |
| **During** | Sam opens the motorcycle, picks "Fork and handlebars" from PARTS LIST and sees it light up on the model, then fits it in BUILD. |
| **After** | The same question comes back with the options in a new order. Sam picks "Fork and handlebars", and the game explains why. |

## Access choices, and how they were tested
| Choice | Tested |
| --- | --- |
| Keyboard path through the whole lesson | Yes: an automated run using only Tab, Enter and Esc opened a machine, took both checks and completed all 9 motorcycle build steps |
| Low-data pages | Yes: 73 pages, each 7 KB or less, with no scripts |
| Easy-read letters and calm motion | Switched on and looked at on desktop and small-screen sizes |
| Read aloud | DEVICE voice: the device's own, works offline. STUDIO voice (optional): the same natural ElevenLabs voice ("Liam") on every device, sent through a Voiceflow agent that repeats each line word for word. 372 of about 1,190 fixed lines (all of Ziji's own lines, and the parts of the first machines) are recorded once and ship with the game, so they play at once and cost nothing. Other lines are fetched live (about 1.5 s, uses Voiceflow credits) and then kept on the device. The trial credits ran out while recording, so for now those other lines use the device voice. Not yet listened to on real devices |
| Screen readers | Labels and live announcements are in place. **Not yet tested with a real screen reader** |
| Students | **Not yet tested with students.** We make no claim about better results |

## Limits
- English only.
- The 3D version needs a device with WebGL 2 and downloads several megabytes; the low-data pages are the fallback.
- The check covers 4 parts per machine. It is a quick self-check, not a grade.
- Models are simplified to teach the idea and are not engineering drawings.
- Scrap builds use real tools: younger learners need an adult.

## What was made when
Taken from this repository's history. Event window in the rules: October 17 to November 20, 2026.

| When | What |
| --- | --- |
| Before the event | [anything that existed before October 17, for example models or earlier prototypes] |
| November 11 to 13, 2026 (inside the window) | First version: a Next.js sandbox with machine teardowns, including the prosthetic arm |
| November 29, 2026 (after it) | Design tokens, shared components and honesty fixes |
| December 12, 2026 (after it) | The current game replaces that site |
| December 20, 2026 (after it) | Bot Forge and eight machines; PS1 look, worlds in the circle, new people, see-through bodies; TEST ME, EASY ACCESS, keyboard lists and low-data pages |

## Challenges
- One 3D scene had to serve students who can't use a mouse or load 3D at all. The answer was to keep every word in one file and use it for the game, the check and the plain pages.
- [a challenge the team wants to add]

## What we learned
[in the team's own words]

## Credits
- **Libraries:** three.js, Vite, Colyseus SDK, Rapier and the others in `package.json`
- **Fonts:** Press Start 2P and VT323, through Fontsource
- **3D models:** the car, robot arm, printer, prosthetic hand and bioreactor are model files; the commit history mentions a Hero Arm model, the EEZYbotARM Mk2, GrabCAD files and Meshy exports [confirm which are still used, and the source and licence of each, before submitting]. All other machines, people and scenery are built in code.
- **Game base:** the `core/` folder comes from a Meshy game template [confirm its licence]
- **AI assistance:** Claude (Anthropic) wrote much of the code, models, text and this draft, directed and reviewed by the team
- **Data:** no student records. The game has no accounts and keeps progress only in the browser
