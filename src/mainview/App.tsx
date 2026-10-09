import { HarnessUsagePanel } from "@/components/HarnessUsagePanel";
import { JuyaDailyPanel } from "@/components/JuyaDailyPanel";
import { UsagePanel } from "@/components/UsagePanel";
import { Workspace } from "@/components/Workspace";

const App = () => {
	return (
		<main className="dashboard">
			<UsagePanel showRefresh />
			<Workspace />
			<div className="right-rail">
				<HarnessUsagePanel />
				<JuyaDailyPanel />
			</div>
		</main>
	);
};

/** 应用根组件，仅负责组织页面的三栏布局。 */
export default App;
