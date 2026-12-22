import { createStudentEvents } from "../shared";

/** 普拉娜的欢迎语、摸头和点击反馈。 */
export const events = createStudentEvents({
  welcome: "老师，欢迎回来。",
  head: "……可以再摸一会儿。",
  face: "老师，我在听。",
  halo: "老师……请不要碰光环。",
  body: [
    "今天的工作，也请让我一起完成。",
    "老师，需要我帮忙吗？",
    "休息片刻，也在计划之内。",
  ],
});
