import type { ReactBasicProps, ReactOnlyChildrenProps } from '@ui/types';
import type { ErrorInfo } from 'react';
import { Component } from 'react';

type ErrorBoundaryProps = ReactOnlyChildrenProps;
type ErrorBoundaryState = { hasError: boolean; error: Error | undefined };

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ReactBasicProps) {
    super(props);

    this.state = { hasError: false, error: undefined };
  }

  static getDerivedStateFromError(error: Error) {
    console.error(error);

    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error(error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return <h1>{this.state.error?.message || 'An error has occurred.'}</h1>;
    }

    return this.props.children;
  }
}
