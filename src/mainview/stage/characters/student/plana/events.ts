import type { CharacterEvents } from "../../../types";
import { createPatEvents } from "../shared";

/** 普拉娜的欢迎语、摸头和点击反馈。 */
export const events: CharacterEvents<"halo"> = {
  ...createPatEvents("……可以再摸一会儿。"),
  onWelcome({ say }) {
    say("老师，欢迎回来。");
  },
  onTap(area, { say }) {
    switch (area) {
      case "halo":
        say("老师……请不要碰光环。");
        break;
      case "face":
        say("老师，我在听。");
        break;
      case "body":
        say([
          "今天的工作，也请让我一起完成。",
          "老师，需要我帮忙吗？",
          "休息片刻，也在计划之内。",
        ]);
        break;
    }
  },
};
