import { Component, type ReactNode } from 'react';
import { ErrorState } from './ErrorState';

interface State {
  hasError: boolean;
}

export class ErrorBoundary extends Component<{ children: ReactNode }, State> {
  public override state: State = { hasError: false };

  public static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  public override componentDidCatch(): void {
    // Aucun détail technique exposé dans le DOM.
  }

  public override render(): ReactNode {
    if (this.state.hasError) {
      return (
        <div className="mx-auto max-w-xl px-4 py-16">
          <ErrorState
            message="L'application a rencontré un problème d'affichage."
            onRetry={() => {
              window.location.reload();
            }}
          />
        </div>
      );
    }
    return this.props.children;
  }
}
