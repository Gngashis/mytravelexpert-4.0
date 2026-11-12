import React, { Component, ErrorInfo, ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
  fallback?: ReactNode | ((error: Error, reset: () => void) => ReactNode);
  onError?: (error: Error, errorInfo: ErrorInfo) => void;
  compact?: boolean;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  public state: ErrorBoundaryState = {
    hasError: false,
    error: null,
  };

  public static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    if (this.props.onError) {
      this.props.onError(error, errorInfo);
    } else {
      console.warn('ErrorBoundary captured rendering failure:', error.message, errorInfo.componentStack);
    }
  }

  private handleReset = () => {
    this.setState({ hasError: false, error: null });
  };

  public render() {
    if (this.state.hasError) {
      if (typeof this.props.fallback === 'function') {
        return this.props.fallback(this.state.error || new Error('Unknown error'), this.handleReset);
      }
      if (this.props.fallback) {
        return this.props.fallback;
      }

      if (this.props.compact) {
        return (
          <div className="w-full p-6 my-4 rounded-2xl border border-[#0F2922]/15 bg-[#F4F1EA] text-center font-sans">
            <p className="text-xs font-mono uppercase tracking-wider text-[#0F2922]/70 mb-2">
              Visual Component Offline
            </p>
            <p className="text-sm text-[#0F2922] font-serif mb-4">
              This interactive view is temporarily unavailable on your current device graphics profile.
            </p>
            <button
              onClick={this.handleReset}
              className="px-4 py-1.5 text-xs font-mono uppercase tracking-wider bg-[#0F2922] text-[#FBF9F4] rounded-lg hover:bg-[#0D7A6F] transition-colors"
            >
              Retry Display
            </button>
          </div>
        );
      }

      return (
        <div className="min-h-[60vh] flex flex-col items-center justify-center p-6 text-center bg-[#FBF9F4]">
          <div className="max-w-md w-full p-8 rounded-3xl border border-[#0F2922]/15 bg-[#FFFDF7] shadow-xl">
            <span className="inline-block px-3 py-1 mb-4 rounded-full bg-[#0D7A6F]/10 text-[#0D7A6F] font-mono text-xs tracking-wider uppercase font-semibold">
              Himalayan Experience Guard
            </span>
            <h2 className="text-2xl font-serif font-bold text-[#0F2922] mb-3">
              Unable to Render This View
            </h2>
            <p className="text-sm text-[#0F2922]/70 mb-6 leading-relaxed">
              We encountered a display issue while preparing this Himalayan journey. Your connection and booking details remain secure.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <button
                onClick={this.handleReset}
                className="px-5 py-2.5 bg-[#0D7A6F] text-[#FFFDF7] font-mono text-xs uppercase tracking-wider font-semibold rounded-xl hover:bg-[#0A635A] transition-colors shadow-sm"
              >
                Reload Component
              </button>
              <a
                href="/"
                className="px-5 py-2.5 bg-transparent border border-[#0F2922]/20 text-[#0F2922] font-mono text-xs uppercase tracking-wider font-semibold rounded-xl hover:bg-[#0F2922]/5 transition-colors"
              >
                Return Home
              </a>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
