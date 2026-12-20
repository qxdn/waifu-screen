import type { CharacterEvents } from "../../../types";
import { createPatEvents } from "../shared";

/** 阿罗娜的欢迎语、摸头和点击反馈。 */
export const events: CharacterEvents = {
  ...createPatEvents("嘿嘿，老师的手好暖和呀！"),
  onWelcome({ say }) {
    say("老师，今天也请多关照！");
  },
  onTap(area, { say }) {
    switch (area) {
      case "face":
        say("唔……老师，脸颊有点痒！");
        break;
      case "body":
        say([
          "老师，今天想先做什么呢？",
          "要一起吃草莓蛋糕吗？",
          "老师，别忘了休息哦！",
        ]);
        break;
    }
  },
};
