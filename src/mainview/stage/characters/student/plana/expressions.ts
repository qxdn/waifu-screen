import type { SpineExpression } from "../../../renderers/spine/types";

/** 普拉娜的表情名称、画面描述和 Spine 播放配置。 */
export const expressions = {
  default: { clip: "00", description: "平静地注视老师" },
  neutral: { clip: "01", description: "平静地看向前方，眉毛微动" },
  puzzled: { clip: "02", description: "微微张嘴，露出疑惑的神情" },
  smile: { clip: "03", description: "嘴角微微上扬" },
  uneasy: { clip: "04", description: "眉头微皱，额边冒汗" },
  protesting: { clip: "05", description: "皱眉张嘴抗议，光环变成锯齿形" },
  teary: { clip: "06", description: "眼眶泛泪，神情低落" },
  surprised: { clip: "07", description: "突然睁大眼睛，脸颊冒汗" },
  wideEyed: { clip: "08", description: "睁大眼睛，略显意外" },
  excited: { clip: "09", description: "眼中闪着星光，光环亮起" },
  angry: { clip: "10", description: "皱眉大声生气，光环变成锯齿形" },
  annoyed: { clip: "11", description: "冷眼看向前方，略显不悦" },
  nervous: { clip: "12", description: "表情尴尬，脸颊冒汗" },
  dizzy: {
    clip: "13",
    description: "眼睛变成圈圈，晕头转向",
    autoBlink: false,
  },
  flustered: {
    clip: "14",
    description: "紧闭双眼，脸颊泛红",
    autoBlink: false,
  },
  happy: { clip: "15", description: "开心地微笑" },
  laughing: { clip: "16", description: "闭上眼睛，开心地笑", autoBlink: false },
  love: {
    clip: "17",
    description: "害羞地闭眼微笑，光环变成爱心",
    autoBlink: false,
  },
  shy: { clip: "18", description: "脸红，露出浅浅的微笑" },
  stern: { clip: "19", description: "脸上笼罩阴影，神情严肃" },
  darkSmile: { clip: "20", description: "脸上笼罩阴影，露出微笑" },
  closed: { clip: "99", description: "安静地闭上眼睛", autoBlink: false },
} satisfies Record<string, SpineExpression>;
