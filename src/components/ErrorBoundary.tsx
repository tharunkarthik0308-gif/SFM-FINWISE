import { Component, type ErrorInfo, type ReactNode } from "react";

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = {
    hasError: false,
    message: ""
  };

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error.message || "Unexpected rendering error"
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("UI ErrorBoundary caught an error:", error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="auth-shell">
          <div className="panel auth-card" style={{ maxWidth: 460 }}>
            <div className="auth-card-eyebrow">RUNTIME RECOVERY</div>
            <h2 className="auth-title">Something went wrong</h2>
            <p className="auth-sub">
              {this.state.message || "An unexpected interface error occurred. Your backend data remains intact."}
            </p>
            <button
              type="button"
              className="button button-primary"
              onClick={() => window.location.reload()}
            >
              Reload workspace
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
