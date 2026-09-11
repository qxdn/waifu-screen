import { HarnessUsagePanel } from "@/components/HarnessUsagePanel";
import { UsagePanel } from "@/components/UsagePanel";
import { Workspace } from "@/components/Workspace";

const App = () => {
	return (
		<main className="dashboard">
			<UsagePanel showRefresh />
			<Workspace />
			<HarnessUsagePanel />
		</main>
	);
};

/** 应用根组件，仅负责组织页面的三栏布局。 */
export default App;
