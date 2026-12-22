import { Component, Suspense, type ReactNode } from "react";
import { LoadStatus } from "@/components/LoadStatus";

/** 单个卡片或表单加载失败时，其余组件和角色仍可操作。 */
export class WidgetBoundary extends Component<{
  children: ReactNode;
  errorMessage?: string;
}> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (this.state.failed) {
      return (
        <LoadStatus
          state="error"
          message={this.props.errorMessage}
          onRetry={() => this.setState({ failed: false })}
        />
      );
    }

    return (
      <Suspense fallback={<LoadStatus state="loading" />}>
        {this.props.children}
      </Suspense>
    );
  }
}
