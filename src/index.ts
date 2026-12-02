import { qubricsTagName, SendmuxFeedbackElement, tagName } from "./sendmux-feedback";
import type { SendmuxFeedbackConfig, SendmuxFeedbackGlobal } from "./types";

// The registry requires a different constructor for each tag.
export class QubricsFeedbackElement extends SendmuxFeedbackElement {}

export { qubricsTagName, SendmuxFeedbackElement, tagName };
export type {
  FeedbackType,
  JsonObject,
  SendmuxFeedbackConfig as QubricsFeedbackConfig,
  SendmuxFeedbackGlobal as QubricsFeedbackGlobal,
  SendmuxFeedbackPayload as QubricsFeedbackPayload,
  SendmuxFeedbackPosition as QubricsFeedbackPosition,
  SendmuxFeedbackConfig,
  SendmuxFeedbackGlobal,
  SendmuxFeedbackPayload,
  SendmuxFeedbackPosition
} from "./types";

declare global {
  interface Window {
    qubricsFeedback?: Partial<SendmuxFeedbackGlobal>;
    sendmuxFeedback?: Partial<SendmuxFeedbackGlobal>;
  }

  interface HTMLElementTagNameMap {
    "qubrics-feedback": QubricsFeedbackElement;
    "sendmux-feedback": SendmuxFeedbackElement;
  }
}

const existingQubrics = typeof window !== "undefined" ? window.qubricsFeedback : undefined;
const existingSendmux = typeof window !== "undefined" ? window.sendmuxFeedback : undefined;
const apiInstalled =
  existingQubrics?.open && existingSendmux?.open && existingQubrics.config === existingSendmux.config;
const globalConfig: SendmuxFeedbackConfig =
  (apiInstalled && existingQubrics.config) || { ...existingSendmux?.config, ...existingQubrics?.config };
const qubricsTrigger = "data-qubrics-feedback-button";
const sendmuxTrigger = "data-sendmux-feedback-button";

function getWidgets() {
  if (typeof document === "undefined") return [];
  if (typeof window === "undefined" || !("customElements" in window)) return [];
  return Array.from(document.querySelectorAll<SendmuxFeedbackElement>(`${qubricsTagName}, ${tagName}`));
}

function openFeedback(preferredTag: typeof qubricsTagName | typeof tagName, config?: SendmuxFeedbackConfig) {
  if (typeof document === "undefined") return null;
  if (typeof window === "undefined" || !("customElements" in window)) return null;

  defineQubricsFeedback();

  let widget = document.querySelector(preferredTag) ?? getWidgets()[0];

  if (!widget) {
    widget = document.createElement(preferredTag);
    document.body.appendChild(widget);
  }

  if (config) widget.configure(config);
  widget.open();
  return widget;
}

export function defineQubricsFeedback() {
  if (typeof window === "undefined") return;
  if (!("customElements" in window)) return;
  if (!customElements.get(qubricsTagName)) {
    customElements.define(qubricsTagName, QubricsFeedbackElement);
  }
  if (!customElements.get(tagName)) {
    customElements.define(tagName, SendmuxFeedbackElement);
  }
}

export function configureQubricsFeedback(config: SendmuxFeedbackConfig) {
  Object.assign(globalConfig, config);
  getWidgets().forEach((widget) => widget.configure(config));
}

export function openQubricsFeedback(config?: SendmuxFeedbackConfig) {
  return openFeedback(qubricsTagName, config);
}

export function openSendmuxFeedback(config?: SendmuxFeedbackConfig) {
  return openFeedback(tagName, config);
}

export function closeQubricsFeedback() {
  getWidgets().forEach((widget) => widget.close());
}

export {
  defineQubricsFeedback as defineSendmuxFeedback,
  configureQubricsFeedback as configureSendmuxFeedback,
  closeQubricsFeedback as closeSendmuxFeedback
};

function installGlobalApi() {
  if (typeof window === "undefined") return;
  if (typeof document === "undefined") return;

  if (apiInstalled) return;

  const api: SendmuxFeedbackGlobal = {
    config: globalConfig,
    configure: configureQubricsFeedback,
    open: openQubricsFeedback,
    close: closeQubricsFeedback
  };

  window.qubricsFeedback = { ...existingQubrics, ...api };
  window.sendmuxFeedback = { ...existingSendmux, ...api, open: openSendmuxFeedback };
  defineQubricsFeedback();

  document.addEventListener("click", (event) => {
    const target = event.target;
    if (!(target instanceof Element)) return;

    const trigger = target.closest(`[${qubricsTrigger}], [${sendmuxTrigger}]`);
    if (!trigger) return;

    event.preventDefault();
    const open = trigger.hasAttribute(qubricsTrigger) ? openQubricsFeedback : openSendmuxFeedback;
    open();
  });
}

installGlobalApi();
