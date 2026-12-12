# Draw Buddy product vision

> Historical mobile-canvas draft. For current web planning, see the [corresponding web document](product/vision.md). The scope and recommendations below record earlier exploration.

**Discovery draft for review.** The requested product is a modern drawing app for iOS and Android. The audience, positioning and release scope below are proposals.

Draw Buddy helps beginners make something they want to keep, whether they start with an empty page, a coloring activity or a guided drawing. The proposed first audience is children ages 6–12, with caregivers as the people who manage sharing and purchases. Older beginners and casual sketchers are a secondary audience. The first-session goal is to make a mark, learn one technique or finish a small activity and return to it later on the same device.

| Persona | Primary jobs | Design implication |
| --- | --- | --- |
| Early reader, 6–8 | Pick a picture, color or follow a few steps, recover from mistakes | Picture-led choices, spoken instructions, visible undo, forgiving touch controls |
| Growing artist, 9–12 | Sketch independently, practice techniques, show a finished piece | Blank canvas, adjustable tools, reference images and caregiver-controlled export |
| Caregiver | Hand over a shared device, understand privacy, save or share artwork | Account-free start, local gallery and an adult area for external actions |
| Casual beginner | Make quick sketches with a finger or pen and resume later | Fast startup, optional guidance, legible controls and editable saves |

## Experience principles

- Put blank canvas, guided drawing and coloring within easy reach. Preserve the child's work when they leave any of these activities.
- Give learners control over pacing. Show a finished example, demonstrate one change at a time and let children skip, repeat or make their own version.
- Make creative tools usable with a finger. Treat a supported stylus as an enhancement.
- Keep the core experience available offline on first launch after installation. Keep artwork on the device unless an authorized user exports it.
- Use encouraging, plain language and offer visual and spoken cues. Celebrate practice and expression without accuracy scores or public rankings.

Evaluate the first release through moderated, caregiver-consented sessions and device benchmarks. Observe time to first mark, independent recovery with undo, completion and resumption of a short lesson, and caregiver understanding of where drawings are stored and how export works. Candidate thresholds and protocols are in the [testing strategy](testing-strategy.md). Production telemetry requires a separate decision.

## Relationship to existing discovery

The workspace's [guided drawing proposal](../openspec/changes/add-guided-drawing-core/proposal.md) describes a paper-based coach with photo feedback, web and cloud services. The [skill growth proposal](../openspec/changes/add-skill-growth/proposal.md) builds on that workflow. Their focus on children, encouragement and guided practice informs the digital-canvas proposal. The product direction and disposition of both changes are open under D01–D03 and D15 in the [decision register](product-decisions.md).
