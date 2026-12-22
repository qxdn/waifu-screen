import { createStudentEvents } from "../shared";

/** 阿罗娜的欢迎语、摸头和点击反馈。 */
export const events = createStudentEvents({
  welcome: "老师，今天也请多关照！",
  head: "嘿嘿，老师的手好暖和呀！",
  face: "唔……老师，脸颊有点痒！",
  halo: "哇，老师碰到我的光环啦！",
  body: [
    "老师，今天想先做什么呢？",
    "要一起吃草莓蛋糕吗？",
    "老师，别忘了休息哦！",
  ],
});
