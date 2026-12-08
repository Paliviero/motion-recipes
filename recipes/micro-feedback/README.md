# Micro-feedback

Four small CSS animations from Paul Stephen's portfolio, mostly from the contact form:

1. **Status dot:** an availability light that breathes, with a ring pulsing outward.
2. **Field error:** drops 4px into place under its field.
3. **Step change:** the next step of a form arrives from the right; going back, it arrives from the left.
4. **Sent:** a circle draws, then a tick.

**Prompt:** [`prompt.md`](./prompt.md) · **Code:** [`src/micro-feedback.css`](./src/micro-feedback.css)

## What it does

All four are CSS keyframes you trigger by inserting an element with the class. No JavaScript animation code; the demo's script only runs the example form.

## Use it

```html
<span class="status-dot" aria-hidden="true"></span> Available for remote work

<input id="email" aria-describedby="email-err" aria-invalid="true">
<p id="email-err"><span class="form-error" role="alert">Enter an email address.</span></p>

<div class="flow-step" data-dir="back">…</div>

<div class="form-sent" role="status" tabindex="-1">
  <svg class="form-sent__check" viewBox="0 0 56 56" aria-hidden="true">
    <circle cx="28" cy="28" r="22" …/><path d="M19 28.5l6 6 12-13" …/>
  </svg>
  <h2>Message sent</h2>
</div>
```

If you use your own check icon, recompute the dash lengths (`path.getTotalLength()`).

## Accessibility

- The animations sit on top of proper semantics: errors use `role="alert"`, `aria-describedby` and `aria-invalid`; the new step's heading receives focus; the sent panel is a focused `role="status"`.
- The status dot is decorative; the text beside it carries the meaning.
- **Reduced motion:** the dot is still, errors and the sent panel appear without movement, the tick is already drawn, and step changes keep a 200ms fade.

## Performance

- Transform, opacity, box-shadow and stroke-dashoffset only. The status dot's infinite animation is two tiny layers; still, use one per page, not one per list item.

## Credits

Code by Paul Stephen, from his portfolio's contact form and header. Original work.
