<p align="center">
  <img
    src="https://raw.githubusercontent.com/qubrics/website-feedback-widget/main/.github/assets/widget-demo-clean.gif"
    alt="Qubrics Feedback Widget demo showing category selection, the message form and confirmation"
    width="760"
  />
</p>

# Qubrics Feedback Widget

Add a feedback form to your website or app. Send the submission to your own webhook or deliver it by email to an inbox your agent can read.

Qubrics is building Marketing APIs for AI as a gateway with three parts.

- **Gateway** will route requests to partner APIs at the partner's list price, starting with enrichment and email validation.
- **Hosted** covers services Qubrics runs, starting with agent mailboxes.
- **Connectors** let you connect your team's accounts once, starting with Gmail, Outlook and SMTP for sending.

All three are designed around one API key, one prepaid wallet and the same SDKs, CLI and MCP tools. Email is live today; more categories ship on the roadmap.

## Route feedback to an agent

Send each submission to a Qubrics agent mailbox, another inbox or your own webhook. Once it arrives, your agent can triage it.

For example, an agent that reads your feedback email can group reports about a broken export and update the issue your team is already tracking.

Connect your own agent workflow to handle triage and issue creation. The widget collects feedback and sends it to the endpoint you configure.

## Features

- Drop-in custom element: `<qubrics-feedback>`.
- Works with package installs or a CDN bundle after release.
- Sends JSON to your endpoint, a compatible webhook or a server relay that sends through Qubrics.
- Supports logged-in user context and metadata without exposing secrets.
- Configurable position, brand colour, font family, label, heading, minimum message length, and powered-by link.
- System font by default, with optional Google Font support if your site already uses one.
- Accessible modal behaviour, labelled controls, keyboard support, visible focus states, dark mode, and reduced-motion support.
- Shadow DOM styles to avoid clashing with host apps.
- SSR-safe import for modern app frameworks.

## Install

```bash
pnpm add @qubrics/feedback-widget
```

```js
import "@qubrics/feedback-widget";
```

```html
<qubrics-feedback endpoint="/api/feedback" position="bottom-right"></qubrics-feedback>
```

For a CDN build after release:

```html
<script src="https://unpkg.com/@qubrics/feedback-widget/dist/qubrics-feedback.iife.js" defer></script>
<qubrics-feedback endpoint="/api/feedback" position="bottom-right"></qubrics-feedback>
```

Load one widget bundle per page. The Qubrics bundle supports both embed names.

## Quick start

Add the widget:

```html
<qubrics-feedback
  endpoint="/api/feedback"
  position="middle-right"
  brand-colour="oklch(0.556 0.19 264)"
></qubrics-feedback>
```

Open it from your own button:

```html
<button data-qubrics-feedback-button>Send feedback</button>
```

Pass signed-in user context without exposing secrets:

```html
<script>
  window.qubricsFeedback = {
    config: {
      endpoint: "/api/feedback",
      position: "middle-right",
      user: {
        id: "user_123",
        email: "customer@example.com",
        name: "Customer Name"
      },
      metadata: {
        account_id: "acct_123"
      }
    }
  };
</script>
<script src="https://unpkg.com/@qubrics/feedback-widget/dist/qubrics-feedback.iife.js" defer></script>
```

## Deliver feedback with Qubrics

Keep your Qubrics API key on the server. Configure the widget to send feedback to a server route that validates the submission and sends the email.

Send to a Qubrics agent mailbox for scoped credentials, mailbox APIs, webhooks and real-time mailbox events. You can also send to an inbox your team already uses.

Example relay:

```js
export async function POST(request) {
  const feedback = await request.json();

  if (!isValidFeedback(feedback)) {
    return Response.json({ ok: false }, { status: 400 });
  }

  const response = await fetch("https://smtp.qubrics.com/api/v1/emails/send", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.QUBRICS_API_KEY ?? process.env.SENDMUX_API_KEY}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      from: { email: process.env.FEEDBACK_FROM_EMAIL, name: "Product feedback" },
      to: { email: process.env.FEEDBACK_TO_EMAIL },
      subject: `Product feedback: ${feedback.feedback_type}`,
      text_body: [
        feedback.message,
        "",
        `URL: ${feedback.url}`,
        `Title: ${feedback.title}`,
        `Submitted: ${feedback.timestamp}`,
        `User: ${JSON.stringify(feedback.user ?? {})}`,
        `Metadata: ${JSON.stringify(feedback.metadata ?? {})}`
      ].join("\n"),
      html_body: `<p>${escapeHtml(feedback.message)}</p>`
    })
  });

  if (!response.ok) {
    return Response.json({ ok: false }, { status: 502 });
  }

  return Response.json({ ok: true });
}

function isValidFeedback(feedback) {
  return (
    feedback &&
    ["issue", "idea", "praise", "feedback"].includes(feedback.feedback_type) &&
    typeof feedback.message === "string" &&
    feedback.message.trim().length > 0 &&
    feedback.message.length <= 2000
  );
}

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, (char) => {
    return {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;"
    }[char];
  });
}
```

Environment variables:

```bash
QUBRICS_API_KEY=your_qubrics_api_key
FEEDBACK_FROM_EMAIL=feedback@yourdomain.example
FEEDBACK_TO_EMAIL=feedback-agent@yourdomain.example
```

Create the API key in your Qubrics team. Set `FEEDBACK_TO_EMAIL` to your agent mailbox or the email address your team uses for feedback.

The relay also accepts `SENDMUX_API_KEY` for existing deployments.

## Send feedback to a webhook

Set `endpoint` to a webhook that accepts JSON. For a different origin, configure the webhook to allow requests from your site.

```html
<qubrics-feedback endpoint="https://example.com/webhooks/feedback"></qubrics-feedback>
```

Payload:

```json
{
  "feedback_type": "issue",
  "message": "The export button failed.",
  "url": "https://app.example.com/settings",
  "title": "Settings",
  "timestamp": "2026-05-25T06:38:00.000Z",
  "user": {},
  "metadata": {}
}
```

`feedback_type` is one of `issue`, `idea`, `praise`, or `feedback`.

## Options

| Option | Attribute | Default |
| --- | --- | --- |
| `endpoint` | `endpoint` | `""` |
| `position` | `position` | `bottom-right` |
| `brandColor` | `brand-color` / `brand-colour` | `oklch(0.556 0.19 264)` |
| `fontFamily` | `font-family` | system font |
| `poweredBy` | `powered-by` | `true` |
| `buttonLabel` | `button-label` | `Feedback` |
| `title` | `heading` | `Send feedback` |
| `minMessageLength` | `min-message-length` | `1` |

Canonical JavaScript positions: `center`, `top-left`, `top-center`, `top-right`, `middle-left`, `middle-right`, `bottom-left`, `bottom-center`, `bottom-right`.

HTML attributes also accept compatibility aliases and normalise them at runtime: `centre`, `middle`, `middle-centre`, `top-centre`, `top-middle`, `left-middle`, `right-middle`, `bottom-centre`, `bottom-middle`. Use `brandColor` in JavaScript config; `brand-colour` and legacy JavaScript `brandColour` are accepted only as compatibility aliases.

To use a Google Font, load it in your page and set `font-family`:

```html
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Nunito:wght@400;700&display=swap">
<qubrics-feedback font-family="'Nunito', system-ui, sans-serif"></qubrics-feedback>
```

Disable the powered-by link:

```html
<qubrics-feedback powered-by="false"></qubrics-feedback>
```

## Events

Listen on the element or an ancestor for `qubrics-feedback:open`, `qubrics-feedback:close`, `qubrics-feedback:category`, `qubrics-feedback:submit`, `qubrics-feedback:success` and `qubrics-feedback:error`.

Existing embeds can keep using `<sendmux-feedback>`, `window.sendmuxFeedback`, `data-sendmux-feedback-button` and `sendmux-feedback:*`. Both event names fire for each action, so subscribe to one prefix per listener. The package also includes the legacy `dist/sendmux-feedback.js` and `dist/sendmux-feedback.iife.js` paths alongside `dist/qubrics-feedback.js` and `dist/qubrics-feedback.iife.js`. Pinned `@sendmux/feedback-widget` installs and CDN URLs continue to resolve.

## AI agent playbook

Use this prompt for an AI agent adding the widget to an app:

```text
Add Qubrics Feedback Widget using a secure server relay.

Rules:
- Install `@qubrics/feedback-widget` and import it once in the browser entrypoint.
- Add `<qubrics-feedback endpoint="/api/feedback" position="middle-right"></qubrics-feedback>`.
- Pass only non-secret user context through `window.qubricsFeedback.config.user`.
- Add useful metadata such as account, workspace, route, or feature flag state.
- Create `POST /api/feedback` server-side.
- Validate the payload, cap message length, and rate-limit the endpoint.
- Store `QUBRICS_API_KEY`, `FEEDBACK_FROM_EMAIL`, and `FEEDBACK_TO_EMAIL` as server-only environment variables.
- The browser must never receive or render the Qubrics API key.
- The relay sends feedback through `POST https://smtp.qubrics.com/api/v1/emails/send`.
- Route feedback to a Qubrics mailbox if an email-reading agent will triage it later.
- Return generic success or failure JSON to the widget.
- Do not claim email triage or GitHub issue creation exists unless that backend workflow has been built.
```

## Security checklist

- Keep Qubrics API keys on the server.
- Validate `feedback_type`, `message`, URL fields, and maximum message length before sending.
- Rate-limit by signed-in user, team, or IP address.
- Keep CORS same-origin unless you intentionally support another origin.
- Escape HTML before putting user content into `html_body`.
- Return generic errors to the browser and log details server-side.
- If your site has a strict Content Security Policy, self-host the bundle and allow only your feedback endpoint in `connect-src`.

## Accessibility and compatibility

- Uses a native dialog with a non-modal fallback for older browser environments.
- Supports keyboard open, submit, Escape close, and visible focus states.
- Uses labelled controls, `role="alert"` for errors, and `role="status"` for success.
- Respects `prefers-reduced-motion` and light/dark colour schemes.
- Uses safe-area-aware fixed positioning for mobile devices.
- Uses CSS fallbacks before newer colour and viewport features.
- Uses Shadow DOM to keep widget styles isolated from host pages.

## Development

```bash
bun install
bun run dev
bun run typecheck
bun run test
bun run build
bun run test:e2e
```

## Release

Releases are tag-driven through GitHub Actions.

1. Update `package.json` version and `CHANGELOG.md`.
2. Run `bun run typecheck`, `bun run test`, `bun run build`, `bun run test:e2e`, and `npm pack --dry-run`.
3. Commit manually with `chore: release vX.Y.Z`.
4. Create and push a matching tag after the maintainer approves publication.
5. CI verifies the tag, builds the package, publishes to npm, and creates the GitHub Release.

The release workflow uses npm Trusted Publishing with `qubrics/website-feedback-widget` and `publish.yml`. For the first release under a new package name, record the maintainer's exact approval for the package name and version on the release issue before the npm package owner [stages or approves the first version](https://docs.npmjs.com/staged-publishing/). The package owner then sets up Trusted Publishing. When you push the matching tag, the workflow verifies the build and creates the GitHub release if the npm version already exists.

<p align="center">
  <picture>
    <source
      media="(prefers-color-scheme: dark)"
      srcset="https://raw.githubusercontent.com/qubrics/website-feedback-widget/main/.github/assets/logo-dark.svg"
    />
    <source
      media="(prefers-color-scheme: light)"
      srcset="https://raw.githubusercontent.com/qubrics/website-feedback-widget/main/.github/assets/logo-light.svg"
    />
    <img
      width="320"
      alt="Qubrics"
      src="https://raw.githubusercontent.com/qubrics/website-feedback-widget/main/.github/assets/logo-light.svg"
    />
  </picture>
</p>
