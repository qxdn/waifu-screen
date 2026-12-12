# 03 · 插件、通信和后端契约

[返回总计划](implementation.md) · [前端组件](frontend.md)

## 先用时钟验证插件机制

内置组件统一叫 Widget，避免与 Tauri 原生插件混淆。首版每种最多一个实例，保留实例 ID 以支持后续扩展。以下为接口草案，不是已经实现的代码。

```ts
type WidgetInstance = { id: string; type: string; settings: unknown }
type LayoutV1 = { version: 1; left: WidgetInstance[]; right: WidgetInstance[] }
type WidgetDefinition = {
  type: string
  title: string
  defaultSide: 'left' | 'right'
  Component: React.ComponentType<{ instance: WidgetInstance }>
}
```

注册表只在应用组装处创建一次。数组顺序就是显示顺序，不另存 order。实例 ID 作 key。设置经所属插件校验后使用。新增时钟只改 clock 目录、注册表和测试，不改 DesktopScreen、服务端或协议。移除组件时布局移除实例，隐藏组件不等于卸载。

**验收例子** 打开左栏管理 → 添加时钟 → 移到右栏顶部 → 重启 → 顺序仍在 → 移除 → 检查定时器为零。未知类型保留原配置，提供移除入口。重复 ID、重复添加、越界移动都有单元测试。

## 进程间通信

```text
React Widget → 指标订阅接口 → platform/sidecar.ts
                            ↓ stdin / stdout
server/main.ts → ipc/router.ts → metrics/sampler.ts → providers
                               → layout/store.ts
```

- shared/protocol.ts 定义消息、版本和运行时校验，shared/layout.ts 与 shared/metrics.ts 定义数据。计划采用 Zod 推导类型，避免两端重复声明。只共享跨进程内容，React 组件和释放函数不参与序列化。
- platform/desktop.ts 组装真实服务，platform/preview.ts 提供相同接口的固定数据。前端组件不自行判断运行环境。
- server/main.ts 只组装服务和生命周期。ipc/stdio.ts 管理字节流和换行。ipc/router.ts 只做校验与分发。拒绝未知方法，不反射调用、不执行来自插件的命令。

### A3 协议样例

```jsonl
{"kind":"request","id":"1","method":"hello","params":{"version":1}}
{"kind":"result","id":"1","data":{"version":1}}
{"kind":"request","id":"2","method":"metrics.subscribe","params":{"topic":"cpu"}}
{"kind":"result","id":"2","data":{"subscriptionId":"sub1"}}
{"kind":"event","subscriptionId":"sub1","topic":"cpu","data":{"at":1797072000000,"usagePct":26}}
{"kind":"request","id":"3","method":"metrics.unsubscribe","params":{"subscriptionId":"sub1"}}
{"kind":"result","id":"3","data":null}
{"kind":"error","id":"4","code":"UNAVAILABLE","message":"GPU unavailable"}
```

最小阶段只实现 hello 与 ping，订阅示例先用测试源验证。开发时核实 Tauri shell 输出事件是否已经按行切分，按实际接口解析。原始流测试覆盖拆包、粘包、中文跨块、非法 JSON 和超限行。日志只走 stderr。

- 状态为 starting、ready、offline。握手前不发业务请求。请求默认 5 秒超时并移除等待项，忽略迟到结果。协议不兼容给出版本错误，不循环拉起。
- 意外退出立即结束待处理请求并标记数据过期，按 1、2、4 秒最多自动重试三次，之后允许手动重试。恢复后只重订阅当前活跃项，丢弃旧连接事件。写操作不盲目重放。
- 正常关闭先停止重启与新请求，再释放订阅、完成在途保存、请求退出。子进程监听 stdin 关闭，必要时限时终止。测试 React StrictMode 重挂载、窗口刷新和异常关闭无重复进程。

### A2b 本机主题偏好

- 由前端 theme/preference.ts 独占 localStorage 键 `waifu-screen.theme.v1`，只读写 plana 或 arona。缺失、非法值和读取失败均回退 plana。写入失败时保留本次切换并提示未保存。
- 主题与布局独立。管理面板取消的是插件草稿，已即时生效的主题保留。重置插件布局不会重置主题。首版无需 IPC 同步主题，也不在 layout.json 中重复保存。
- 切换主题不得重新挂载角色、清空图表序列、重启采样或重启进程。测试同一页面连续切换后，视频节点、播放位置和订阅数保持正常。

### C3 布局保存

- layout.load 返回布局与修订号，layout.save 接受布局和预期修订号。后端只写固定应用数据目录的 layout.json，调用者不能传任意路径。首次启动返回默认布局，区分缺失、损坏、权限不足与未来版本。
- 编辑面板使用草稿，取消不写入，点击完成时一次提交。后端校验版本、唯一性和容量，串行保存。先写同目录临时文件，再替换并保留有效备份。失败保留草稿和上次有效布局，给出重试入口。未来版本禁止静默覆盖。
- 测试正常往返、配置损坏、磁盘写入失败和过期修订。预览模式内存存储不算持久化验收。

### D1 真实指标

| 数据源 | 初始周期 | 语义与异常 |
| --- | --- | --- |
| CPU | 2 秒 | 总占用率 0–100，首次差值不足时等待 |
| 内存 | 2 秒 | 总量和可用量以字节传输，显示层统一换算 |
| 网络 | 1 秒 | 收发字节差除以实际经过秒数，切网卡、计数回绕或唤醒时重设基线 |
| 磁盘 | 30 秒 | 按卷返回总量和可用量，单卷失败局部降级 |
| GPU | 3 秒 | 先检测驱动和采集能力，区分利用率与温度，缺失数据不填零 |

优先做 CPU 一条完整链路，验证候选依赖在 Bun 编译产物中可用后再扩展。服务端按数据源共享采样，首个订阅开始，最后一个取消即停止。同源请求不重叠，慢采集不拖住其他源。前端只保留有限历史。为新指标增加 provider、协议校验、fixture、展示组件和测试，禁止组件自行轮询系统。

## CR 检查清单

- [ ] 变更是否只覆盖一个可验证行为？新增依赖是否有具体使用点？
- [ ] Widget 是否绕过平台层？Rust 是否混入指标采集、角色规则或布局业务？
- [ ] 每个监听器、订阅、定时器与子进程是否有清理路径？重复挂载结果是否一致？
- [ ] 类型检查之外是否验证输入、错误和恢复路径？模拟数据能否误入正式采集链路？
- [ ] 明确列出实际跑过的单测、浏览器、安装包和真机检查。未执行项保留未勾选。
