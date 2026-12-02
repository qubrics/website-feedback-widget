# Changelog

All notable changes to this project will be documented here.

## 0.2.1

- Release the widget through npm Trusted Publishing.

## 0.2.0

- The widget uses the `@qubrics/feedback-widget` package name and displays Qubrics attribution.
- Use `<qubrics-feedback>`, `window.qubricsFeedback`, `data-qubrics-feedback-button` and `qubrics-feedback:*` events. Existing Sendmux embed names and bundle filenames remain supported.

## 0.1.4 - 2026-11-18

- Corrected the package's GitHub links to `qubrics/website-feedback-widget`.

## 0.1.3 - 2026-05-26

- Widened the feedback panel so category descriptions have room to read clearly.
- Removed desktop truncation from category helper text.
- Fixed absent HTML attributes overwriting JavaScript config values such as `endpoint` and `fontFamily`.
- Covered JavaScript-opened endpoint configuration and host font-family application in tests.

## 0.1.2 - 2026-05-26

- Added a centred modal position for in-app feedback flows.
- Added configurable minimum message length validation with accessible inline errors.
- Redesigned the widget flow with category, compose, success, and error screens.
- Replaced tight step screenshots with a complete all-screens README preview.

## 0.1.1 - 2026-05-26

- Fixed hidden status messages so success and error rows do not appear before submission.
- Refreshed README previews with widget-only category and message-step screenshots.

## 0.1.0 - 2026-05-25

- Initial Sendmux Feedback Widget package.
- Added custom element embed, global helper API, webhook delivery, and secure relay documentation.
- Added accessible modal form, responsive fixed positioning, dark mode, and powered-by branding.
