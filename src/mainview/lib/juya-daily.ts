import type { JuyaDailyIssue, JuyaDailyItem } from "../../shared/juya-daily-types";

/** 橘鸦 AI 早报的公开 RSS 地址。 */
export const JUYA_DAILY_RSS_URL = "https://daily.juya.uk/rss.xml";

const normalizeText = (value: string | null | undefined) =>
	(value ?? "").replace(/\s+/g, " ").trim();

const getChildText = (parent: Element, localName: string) => {
	const child = Array.from(parent.children).find((element) => element.localName === localName);
	return normalizeText(child?.textContent);
};

const parseOverviewItems = (content: string): JuyaDailyItem[] => {
	const document = new DOMParser().parseFromString(content, "text/html");
	const headings = Array.from(document.querySelectorAll("h2"));
	const overview = headings.find((heading) => normalizeText(heading.textContent) === "概览");
	const newsHeading = overview
		? Array.from(document.querySelectorAll("h3")).find(
				(heading) => overview.compareDocumentPosition(heading) & Node.DOCUMENT_POSITION_FOLLOWING && normalizeText(heading.textContent) === "要闻",
			)
		: undefined;
	const list = newsHeading?.nextElementSibling?.tagName === "UL"
		? newsHeading.nextElementSibling
		: undefined;

	if (!list) return [];

	return Array.from(list.children)
		.filter((entry) => entry.tagName === "LI")
		.map((entry, index) => {
		const link = entry.querySelector("a");
		const code = entry.querySelector("code");
		const title = normalizeText(link?.textContent ?? entry.textContent)
			.replace(/\s*↗\s*$/, "")
			.replace(/\s*#\d+\s*$/, "");
		const number = Number.parseInt(normalizeText(code?.textContent).replace("#", ""), 10);
		return {
			index: Number.isFinite(number) ? number : index + 1,
			title,
			summary: "",
			url: link?.getAttribute("href") ?? undefined,
		};
		});
};

const addSummaries = (content: string, items: JuyaDailyItem[]) => {
	const document = new DOMParser().parseFromString(content, "text/html");
	const start = Array.from(document.querySelectorAll("h2")).find(
		(heading) => normalizeText(heading.textContent) === "要闻",
	);
	if (!start) return items;

	const summaryHeadings: HTMLHeadingElement[] = [];
	let current: Element | null = start.nextElementSibling;
	while (current && current.tagName !== "H2") {
		if (current.tagName === "H3") summaryHeadings.push(current as HTMLHeadingElement);
		current = current.nextElementSibling;
	}

	return items.map((item, index) => {
		const heading = summaryHeadings[index];
		const summary = heading?.nextElementSibling?.tagName === "BLOCKQUOTE"
			? normalizeText(heading.nextElementSibling.textContent)
			: "";
		return { ...item, summary };
	});
};

/** 将橘鸦 RSS 最新一期转换为安全的纯文本摘要数据。 */
export function parseJuyaDailyRss(xml: string): JuyaDailyIssue {
	const document = new DOMParser().parseFromString(xml, "application/xml");
	if (document.querySelector("parsererror")) throw new Error("橘鸦 AI 早报 RSS 格式无效");

	const item = document.getElementsByTagName("item")[0];
	if (!item) throw new Error("橘鸦 AI 早报暂无内容");

	const title = getChildText(item, "title");
	const issueUrl = getChildText(item, "link");
	const publishedAt = getChildText(item, "pubDate");
	const contentNode = Array.from(item.children).find((element) => element.localName === "encoded");
	const content = contentNode?.textContent ?? "";
	const items = addSummaries(content, parseOverviewItems(content));

	if (!title || !issueUrl || items.length === 0) {
		throw new Error("橘鸦 AI 早报缺少可展示的要闻");
	}

	return { date: title, publishedAt, issueUrl, items };
}

/** 获取最新一期 RSS，并交给纯解析函数处理。 */
export async function getJuyaDaily(): Promise<JuyaDailyIssue> {
	const response = await fetch(JUYA_DAILY_RSS_URL, { cache: "no-store" });
	if (!response.ok) throw new Error(`日报请求失败（${response.status}）`);
	return parseJuyaDailyRss(await response.text());
}
