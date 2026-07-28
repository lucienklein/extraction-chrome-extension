import React from "react";

// Wraps the extension UI so a rendering/reconciliation failure degrades to a
// small notice instead of throwing an unhandled exception that takes down the
// whole content script. Errors are forwarded to Sentry via the onError prop.
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    if (this.props.onError) this.props.onError(error, info);
    console.error(error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="tailwind">
          <div className="rounded-md bg-red-600 px-3.5 py-2.5 text-white shadow-sm bottom-3 right-4 fixed z-50">
            L'extension Extraction a rencontré une erreur. L'erreur a été envoyée à l'équipe technique.
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
