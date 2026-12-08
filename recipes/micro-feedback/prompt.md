# Prompt: micro-feedback

```text
Write four small CSS animations for status and form feedback. CSS only (keyframes); the markup and form logic are separate. Easing: cubic-bezier(0.23,1,0.32,1) for arrivals, cubic-bezier(0.16,1,0.3,1) for drawing.

1. Status dot (".status-dot", 8px circle, green #4ade80). It breathes: its glow (box-shadow) grows from 8px to 14px and back over 2.4s ease-in-out, infinite. An ::after copy pulses outward: scale 1 → 3 while opacity 0.7 → 0, 2.4s, infinite. Give it a 1px dark-green rim at 25% so it stays visible on light backgrounds. It is decorative (aria-hidden) next to a text label.

2. Field error (".form-error"): fades in and moves from translateY(-4px) to 0 over 240ms. The error element is linked to its field with aria-describedby, announced with role="alert", and the field gets aria-invalid="true" and focus.

3. Step change (".flow-step"): a new step of a multi-step form enters from translateX(28px) with opacity 0 over 520ms; with data-dir="back" it enters from -28px instead, so direction matches navigation. After a step change, move focus to the new step's heading (tabindex -1) so screen readers announce it; do not do this on first load.

4. Success (".form-sent"): the panel fades/drops in over 400ms. Inside, an SVG check: the circle (r 22, so stroke-dasharray/offset ≈ 140) draws over 700ms after 100ms, then the tick path (≈ 32) draws over 450ms after 500ms, using stroke-dashoffset → 0 with animation-fill-mode forwards. The panel has role="status" and receives focus.

Reduced motion: no status animation; errors and the success panel appear without movement; the check is shown fully drawn (stroke-dashoffset 0); step changes keep a 200ms opacity fade without movement, because the change itself is information.
```

## Why this prompt works

- Each animation is tied to an accessibility requirement (alert, describedby, focus, status), so the generated form is usable without sight, not just pretty.
- It states the stroke-dash lengths and how they were derived; the usual AI output picks a dash length that leaves a gap or overshoots.
- Reduced motion keeps a short fade for step changes rather than removing all feedback, which would make the change easy to miss.
