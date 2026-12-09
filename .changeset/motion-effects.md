---
"newbrush": minor
"@newbrush/tokens": minor
"@newbrush/js": minor
---

Motion and effects. Entrance animations `nb-animate-fade|slide-up|slide-down|slide-start|slide-end|scale|pop`,
scroll-driven `nb-reveal` (content stays visible where scroll timelines are unsupported), view-transition styles
(`.nb-vt`, `.nb-vt-slide`, opt-in `newbrush/view-transitions.css` for cross-document navigation) and effects
`nb-glass`, `nb-mesh`, `nb-glow`, `nb-noise` and `nb-elevation-0…5`. With reduced motion nothing moves: entrances
become a short cross-fade. New tokens `--nb-motion-easing-spring` (`linear()`) and `--nb-motion-duration-spring`.
`transition(update, { slide })` in @newbrush/js runs an update in a view transition, or directly without the API or
with reduced motion. Also available on their own as `newbrush/motion.css` and `newbrush/effects.css`.
