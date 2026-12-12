// @ts-expect-error 共享代码没有浏览器环境
void document.title;
// @ts-expect-error 共享代码没有 Bun 环境
void Bun.version;
// @ts-expect-error 共享代码没有 Node 环境
void process.pid;
