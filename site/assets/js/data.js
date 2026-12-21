// 在这里更新作品、技能和联系方式。
// 图片为设计氛围素材，不代表真实工程项目成果；替换为自有图片时修改 media。
export const media = {
  hero: "./assets/images/hero-coast.webp",
  fallbackHero: "https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261021_093821_db49f268-cd69-4ac0-b92b-e0b8a7062322.png",
  caseVisual: "./assets/images/about-terrace.webp",
  bento: "./assets/images/intro-generated-stairs.webp",
  contact: "./assets/images/contact-sunset.webp",
  ability: "./assets/images/intro-generated-water.webp",
  fallbackCaseVisual: "https://images.unsplash.com/photo-1518837695005-2083093ee35b?auto=format&fit=crop&w=1800&q=82",
  fallbackBento: "https://images.unsplash.com/photo-1500534623283-312aade485b7?auto=format&fit=crop&w=1800&q=82",
  fallbackAbility: "https://images.unsplash.com/photo-1500534623283-312aade485b7?auto=format&fit=crop&w=1800&q=82",
  fallbackContact: "https://images.unsplash.com/photo-1470252649378-9c29740c9fa8?auto=format&fit=crop&w=1600&q=82"
};
export const projects = [
  {
    title: "微波组件尺寸测量机器人",
    type: "EMBODIED AI / INDUSTRIAL VISION",
    category: "机器视觉",
    summary: "把工程图纸、现场成像和机器人测量串成一条自动化检测链路。",
    description: "面向微波组件尺寸测量，连接 PDF 工程图、工业相机、机器人、PLC 与上位机，完成图纸检测点解析、现场工件定位、跨模态几何配准和自动化采集。",
    tags: ["Python / OpenCV", "YOLO / OCR", "Homography / RANSAC", "Robot / PLC"],
    status: "工程实践",
    visual: "vision",
    href: "./projects/industrial-vision/"
  },
  {
    title: "Orbis · 故事创作工作台",
    type: "INDEPENDENT PRODUCT / CREATIVE TOOLS",
    category: "独立软件",
    summary: "把小说大纲、人物关系和世界观放在一起，方便写作时随手查阅。",
    note: "比如写到两个人物重逢时，作者需要找到他们初次见面的章节，核对当时发生了什么，再接着写。",
    description: "面向小说作者的大纲与世界观管理软件，围绕故事结构、人物关系与创作流程，持续探索 AI 与结构化创作的结合。",
    tags: ["Web Application", "AI Writing", "Product Design"],
    status: "持续开发",
    visual: "orbis"
  },
  {
    title: "AI 直播助手",
    type: "AI APPLICATION / LIVE WORKFLOW",
    category: "独立软件",
    summary: "让直播位、商品知识、AI 话术与语音播报在手机端形成完整工作流。",
    note: "围绕直播位、商品事实、话术审核和播报计划，搭建从内容生成到手机口播的可追踪流程。",
    description: "面向手机直播者的 AI 语音助手，连接直播位、商品知识、LLM/TTS 任务、音频缓存和弹幕问答，让内容生成与口播执行形成可追踪的工作流。",
    tags: ["FastAPI", "LLM / TTS", "uni-app / Vue"],
    status: "持续开发",
    visual: "playorder"
  },
  {
    title: "AI 智慧体育动作评测",
    type: "AI SPORTS / COMPUTER VISION",
    category: "AI 智慧体育",
    summary: "围绕体测动作识别、规则判定与边缘推理，构建从关键点到结果反馈的算法链路。",
    description: "面向仰卧起坐、引体向上、立定跳远和 30 米绕杆跑等项目，使用 YOLO 检测与 YOLO-Pose 关键点提取，结合时序状态机、几何约束和边缘设备优化完成自动化评测。",
    experience: [
      "针对仰卧起坐、引体向上、立定跳远等体测项目，研发对应的目标检测算法。",
      "采用 YOLOv8/v5 作为核心检测器，通过 YOLO-Pose 实时提取人体 18 个核心关键点，并针对特定场景叠加目标检测分支。",
      "设计基于关键点时序轨迹的状态机算法，通过几何约束实现动作周期的精准分割与合规性判定，确保计数准确并自动识别违规动作。",
      "针对多目标干扰、运动模糊及肢体遮挡，对 YOLO 关键点输出进行卡尔曼滤波平滑处理，结合时间序列特征增强，使动作识别准确率在极端情况下仍能稳定在 90% 以上。",
      "针对 RK3588 硬件特性对 YOLO 模型进行 INT8 量化，通过优化 CPU 预处理和 NPU 多进程推理的并行流水线，将单帧全流程时延缩短 2 ms。",
      "针对 30 米绕杆跑中的细长目标漏检问题，引入 P2 增强检测头并优化多尺度特征融合，实测 mAP50-95 提升 11.9%。",
      "完成模型在 BM1684x 边缘计算设备上的部署与量化，通过 TPU 加速实现实时推理，实测准确率 90% 以上。"
    ],
    outcomes: [
      {value: "90%+", label: "极端场景识别准确率"},
      {value: "11.9%", label: "mAP50-95 提升"},
      {value: "2 ms", label: "单帧全流程时延缩短"}
    ],
    tags: ["YOLO-Pose / 18 点关键点", "状态机 / 卡尔曼滤波", "RK3588 / BM1684x", "INT8 / NPU"],
    status: "工程实践",
    visual: "sports",
    cover: "./assets/images/project-vision.webp"
  }
];
export const employment = {
  company: "四川优森科技有限公司",
  period: "2025年02月 - 2026年01月"
};
export const expertise = [
  {
    title:"视觉感知与算法",
    description:"从目标检测、姿态估计到图像处理，关注模型在真实场景中的稳定表现。",
    tags:["Python","C++","PyTorch","OpenCV","YOLO","YOLO-Pose","DETR","CNN / RNN","Transformer","图像分类 / 分割"]
  },
  {
    title:"模型部署与加速",
    description:"熟悉模型导出、量化和边缘设备部署，把算法交付到可运行的端侧环境。",
    tags:["ONNX","RKNN","NCNN","BModel","Docker"]
  },
  {
    title:"图像处理与模型优化",
    description:"通过特征增强、滤波、轻量化和结构优化，平衡精度、速度与部署成本。",
    tags:["P2 检测头","卡尔曼滤波","Anchor 聚类","注意力机制","模型蒸馏"]
  },
  {
    title:"工程协作与 AI 应用",
    description:"用服务接口、日志工具和版本管理支撑算法迭代，探索 Agent 与独立软件。",
    tags:["FastAPI","Git","Linux","Python","Agent / LLM"]
  },
  {
    title:"AI 智慧体育",
    description:"围绕动作识别、体测规则与边缘推理，构建从人体关键点到动作结果反馈的完整算法链路。",
    tags:["YOLO-Pose","18 点关键点","状态机","卡尔曼滤波","RK3588 / BM1684x"]
  }
];
export const contactDetails = {
  wechat: "Superiority007",
  qqEmail: "1171238275@qq.com"
};
