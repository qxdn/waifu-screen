import { BrowserWindow, Display, Screen, Updater } from "electrobun/main";
import { rpc } from "./rpc";

const DEV_SERVER_PORT = 5173;
const DEV_SERVER_URL = `http://localhost:${DEV_SERVER_PORT}`;

/**
 * 获取要展示的显示器位置
 * @param index 显示器
 * @returns
 */
function getDisplay(index: number = 0):Display {
	// 获取全部显示器
	const displays = Screen.getAllDisplays()
	if (Math.abs(index) >= displays.length) {
		throw new Error("无效的显示屏")
	}
	return displays[index]
}

// Check if Vite dev server is running for HMR
async function getMainViewUrl(): Promise<string> {
	const channel = await Updater.localInfo.channel();
	if (channel === "dev") {
		try {
			await fetch(DEV_SERVER_URL, { method: "HEAD" });
			console.log(`HMR enabled: Using Vite dev server at ${DEV_SERVER_URL}`);
			return DEV_SERVER_URL;
		} catch {
			console.log(
				"Vite dev server not running. Run 'hutch run dev:hmr' for HMR support.",
			);
		}
	}
	return "views://mainview/index.html";
}

// Create the main application window
const url = await getMainViewUrl();
// TODO: 后续从命令里面获取
const display = getDisplay(1)


const mainWindow = new BrowserWindow({
	title: "WAIFU屏",
	url,
	rpc,
	frame: {
		...display.bounds
	},
	// 隐藏title，生产时需要
	//titleBarStyle: "hidden"
});


mainWindow.setFullScreen(true)

void mainWindow;

console.log("React Tailwind Vite app started!");
