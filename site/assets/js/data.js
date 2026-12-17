// 在这里更新作品、技能和联系方式。
// 图片为设计氛围素材，不代表真实工程项目成果；替换为自有图片时修改 media。
export const media = {
  hero: "./assets/images/hero-coast.webp",
  fallbackHero: "https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261021_093821_db49f268-cd69-4ac0-b92b-e0b8a7062322.png",
  bento: "./assets/images/about-terrace.webp",
  contact: "./assets/images/contact-sunset.webp",
  fallbackBento: "https://images.unsplash.com/photo-1500534623283-312aade485b7?auto=format&fit=crop&w=1800&q=82",
  fallbackContact: "https://images.unsplash.com/photo-1470252649378-9c29740c9fa8?auto=format&fit=crop&w=1600&q=82"
};
export const projects = [
  {
    title: "工业视觉检测与自动化系统",
    type: "INDUSTRIAL VISION / ENGINEERING",
    category: "机器视觉",
    summary: "根据图纸定位待检点，联动相机、机械臂和上位机采集图像。",
    description: "连接工程图纸、工业相机、机械臂、PLC 与上位机，探索从目标定位、识别分割、坐标映射到自动化采集的完整检测闭环。",
    tags: ["Python / OpenCV", "YOLO / OCR", "Robot / PLC"],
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
    title: "PlayOrder · 业务 SaaS 探索",
    type: "SAAS / BUSINESS WORKFLOW",
    category: "独立软件",
    summary: "梳理单店陪玩业务的接单与服务流程，让店员能跟进每一笔订单。",
    note: "比如店员交接时，接手的人需要知道每笔订单由谁跟进、服务到了哪一步、接下来还要做什么。",
    description: "围绕单店陪玩业务的接单、订单处理与服务流程，尝试将复杂业务规则转化为更易管理的软件系统。",
    tags: ["SaaS", "Workflow", "Product"],
    status: "产品探索",
    visual: "playorder"
  },
  {
    title: "跨模态几何匹配研究",
    type: "COMPUTER VISION / APPLIED RESEARCH",
    category: "机器视觉",
    summary: "借助孔位和轮廓，在现场相机拍到的工件上找到图纸中的对应位置。",
    note: "拖动滑块，观察金色图纸轮廓怎样与银灰色工件对齐。示意中只改变位置和角度，使用的是示例轮廓。",
    description: "研究 PDF 工程图和真实相机图像间的几何配准，比较轮廓、孔槽结构、特征描述子与深度匹配模型的可靠性。",
    tags: ["Homography", "LightGlue / UPAL", "RANSAC"],
    status: "持续研究",
    visual: "matching"
  }
];
export const expertise = [
  {
    title:"视觉感知与算法",
    description:"目标检测与分割、OCR、缺陷分析、局部清晰度评价和图像处理。",
    tags:["OpenCV","YOLO","PaddleOCR","Anomalib","Tenengrad"]
  },
  {
    title:"几何与空间测量",
    description:"相机标定、图纸到图像映射、结构匹配与激光轮廓测量。",
    tags:["Homography","RANSAC","LightGlue","LoFTR","3D Profiling"]
  },
  {
    title:"工业系统与边缘 AI",
    description:"相机、机器人、PLC 和上位机协同，关注部署效率与系统稳定性。",
    tags:["LabVIEW","Modbus TCP","Jetson Orin","TensorRT","ONNX"]
  },
  {
    title:"软件工程与 AI 应用",
    description:"从后端服务到前端产品，探索 LLM、Agent 与可复用的业务能力。",
    tags:["FastAPI","PostgreSQL","React","TypeScript","Ollama / LLM"]
  }
];
export const contactDetails = {
  wechat: "Superiority007",
  qqEmail: "1171238275@qq.com"
};
