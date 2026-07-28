import React from "react";
import { createRoot } from "react-dom/client";
import App from "./scenes/popup.jsx";
import ErrorBoundary from "./components/ErrorBoundary.jsx";
import * as Sentry from "@sentry/browser";

import { getChromeStorage } from "./utils";

Sentry.init({
  dsn: "https://11e7e81067272e6c50f0d6595e4ff077@o4505545038888960.ingest.sentry.io/4505941359132672",
  integrations: [new Sentry.BrowserTracing(), new Sentry.Replay()],
  tracesSampleRate: 0.25,
  replaysSessionSampleRate: 0,
  replaysOnErrorSampleRate: 1.0,
});

const showFallback = () => {
  const container = document.createElement("div");
  container.className = "tailwind";
  const errorDiv = document.createElement("div");
  errorDiv.innerText = "L'extension Extraction a rencontré une erreur. L'erreur a été envoyée à l'équipe technique.";
  errorDiv.className =
    "rounded-md bg-red-600 px-3.5 py-2.5 text-white shadow-sm hover:bg-red-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600 bottom-3 right-4 fixed z-50";

  container.appendChild(errorDiv);
  document.body.appendChild(container);
};

const init = async () => {
  const license = await getChromeStorage("dwt");
  if (!license) return;

  const inputAnalyse = document.querySelector("#analyseCodeAjout");
  if (!inputAnalyse) return;

  const hostname = window.location.hostname;

  // const filesScanned = document.querySelectorAll(
  //   `[style="background-image:url(${hostname}/images/icoimage-blanc.png);"]`
  // );
  // if (filesScanned.length <= 0) return;

  const apikey = await getChromeStorage("apikey");
  Sentry.configureScope((scope) => {
    scope.setTag("browser", navigator.userAgent);
    scope.setTag("url", window.location.href);
    scope.setTag("apikey", apikey);
    scope.setTag("license", license);
  });

  // Mount into a self-owned container attached directly to <body> rather than
  // into #analyseCodeAjout's parent. The host page's jQuery autocomplete keeps
  // inserting and removing .analyseBox siblings inside that parent (driven by
  // the Enter keydowns dispatched from services/insertData.js). When it moved
  // or removed a node next to our React subtree, React's commit-phase
  // insertBefore ran against a reference node that was no longer a child of the
  // parent and threw an unrecoverable DOMException (NotFoundError) that took
  // down the whole extension UI. Keeping our root outside the host's live
  // region isolates React's reconciliation from those mutations. Tailwind
  // styles still apply because the stylesheet is injected into the document by
  // the manifest's content_scripts.css entry.
  const app = document.createElement("div");
  app.id = "querco-extraction-root";
  document.body.appendChild(app);

  const root = createRoot(app);
  root.render(
    <ErrorBoundary onError={(error) => Sentry.captureException(error)}>
      <App apikey={apikey} hostname={hostname} />
    </ErrorBoundary>
  );
};

// init() is async, so a synchronous try/catch around it can never observe a
// rejected promise. Attach the fallback via .catch so setup failures surface
// gracefully instead of becoming unhandled rejections.
init().catch((error) => {
  Sentry.captureException(error);
  console.error(error);
  showFallback();
});
