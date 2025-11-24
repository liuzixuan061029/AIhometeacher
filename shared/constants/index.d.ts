export declare const SUBJECTS: {
    readonly MATHEMATICS: {
        readonly id: "math";
        readonly name: "数学";
        readonly color: "#3B82F6";
        readonly icon: "calculator";
        readonly topics: readonly ["代数", "几何", "微积分", "统计", "概率论"];
    };
    readonly PHYSICS: {
        readonly id: "physics";
        readonly name: "物理";
        readonly color: "#10B981";
        readonly icon: "atom";
        readonly topics: readonly ["力学", "电磁学", "热力学", "光学", "量子物理"];
    };
    readonly CHEMISTRY: {
        readonly id: "chemistry";
        readonly name: "化学";
        readonly color: "#8B5CF6";
        readonly icon: "flask";
        readonly topics: readonly ["有机化学", "无机化学", "物理化学", "分析化学", "生物化学"];
    };
    readonly BIOLOGY: {
        readonly id: "biology";
        readonly name: "生物";
        readonly color: "#06B6D4";
        readonly icon: "dna";
        readonly topics: readonly ["细胞生物学", "遗传学", "生态学", "进化论", "分子生物学"];
    };
    readonly HISTORY: {
        readonly id: "history";
        readonly name: "历史";
        readonly color: "#F59E0B";
        readonly icon: "book-open";
        readonly topics: readonly ["古代史", "近代史", "现代史", "世界史", "文化史"];
    };
    readonly GEOGRAPHY: {
        readonly id: "geography";
        readonly name: "地理";
        readonly color: "#84CC16";
        readonly icon: "globe";
        readonly topics: readonly ["自然地理", "人文地理", "经济地理", "地图学", "环境地理"];
    };
    readonly LITERATURE: {
        readonly id: "literature";
        readonly name: "文学";
        readonly color: "#EC4899";
        readonly icon: "book";
        readonly topics: readonly ["古典文学", "现代文学", "外国文学", "诗歌", "散文"];
    };
    readonly ENGLISH: {
        readonly id: "english";
        readonly name: "英语";
        readonly color: "#14B8A6";
        readonly icon: "languages";
        readonly topics: readonly ["语法", "词汇", "阅读", "写作", "口语"];
    };
    readonly COMPUTER_SCIENCE: {
        readonly id: "cs";
        readonly name: "计算机科学";
        readonly color: "#6366F1";
        readonly icon: "code";
        readonly topics: readonly ["编程基础", "数据结构", "算法", "数据库", "人工智能"];
    };
};
export declare const LEARNING_STYLES: {
    readonly VISUAL: {
        readonly value: "visual";
        readonly label: "视觉型";
        readonly description: "通过图像、图表和视觉材料学习效果最佳";
    };
    readonly AUDITORY: {
        readonly value: "auditory";
        readonly label: "听觉型";
        readonly description: "通过听讲、讨论和音频材料学习效果最佳";
    };
    readonly KINESTHETIC: {
        readonly value: "kinesthetic";
        readonly label: "动觉型";
        readonly description: "通过实践、操作和身体活动学习效果最佳";
    };
    readonly READING: {
        readonly value: "reading";
        readonly label: "阅读型";
        readonly description: "通过阅读文字材料学习效果最佳";
    };
};
export declare const DIFFICULTY_LEVELS: {
    readonly BEGINNER: {
        readonly value: "beginner";
        readonly label: "初级";
        readonly color: "#10B981";
        readonly description: "适合初学者，基础概念和简单应用";
    };
    readonly INTERMEDIATE: {
        readonly value: "intermediate";
        readonly label: "中级";
        readonly color: "#F59E0B";
        readonly description: "适合有一定基础的学习者，包含复杂概念";
    };
    readonly ADVANCED: {
        readonly value: "advanced";
        readonly label: "高级";
        readonly color: "#EF4444";
        readonly description: "适合有扎实基础的学习者，深入和复杂内容";
    };
};
export declare const AI_PERSONALITIES: {
    readonly FRIENDLY: {
        readonly value: "friendly";
        readonly label: "友好型";
        readonly description: "温和友善，像朋友一样交流学习";
        readonly avatar: "😊";
    };
    readonly STRICT: {
        readonly value: "strict";
        readonly label: "严格型";
        readonly description: "严谨认真，注重学习纪律和准确性";
        readonly avatar: "📚";
    };
    readonly ENCOURAGING: {
        readonly value: "encouraging";
        readonly label: "鼓励型";
        readonly description: "积极鼓励，帮助学生建立学习信心";
        readonly avatar: "💪";
    };
    readonly HUMOROUS: {
        readonly value: "humorous";
        readonly label: "幽默型";
        readonly description: "风趣幽默，用轻松的方式讲解知识";
        readonly avatar: "😄";
    };
    readonly PROFESSIONAL: {
        readonly value: "professional";
        readonly label: "专业型";
        readonly description: "专业严谨，提供深入的学术指导";
        readonly avatar: "👨‍🏫";
    };
};
export declare const QUESTION_TYPES: {
    readonly TEXT: {
        readonly value: "text";
        readonly label: "文字问题";
        readonly icon: "type";
    };
    readonly IMAGE: {
        readonly value: "image";
        readonly label: "图片问题";
        readonly icon: "image";
    };
    readonly VOICE: {
        readonly value: "voice";
        readonly label: "语音问题";
        readonly icon: "mic";
    };
};
export declare const ACTIVITY_TYPES: {
    readonly QA: {
        readonly value: "qa";
        readonly label: "问答练习";
        readonly icon: "message-circle";
        readonly color: "#3B82F6";
    };
    readonly PRACTICE: {
        readonly value: "practice";
        readonly label: "实践练习";
        readonly icon: "edit-3";
        readonly color: "#10B981";
    };
    readonly REVIEW: {
        readonly value: "review";
        readonly label: "复习巩固";
        readonly icon: "refresh-cw";
        readonly color: "#F59E0B";
    };
    readonly BREAK: {
        readonly value: "break";
        readonly label: "休息时间";
        readonly icon: "coffee";
        readonly color: "#8B5CF6";
    };
};
export declare const RESOURCE_TYPES: {
    readonly VIDEO: {
        readonly value: "video";
        readonly label: "视频";
        readonly icon: "video";
        readonly color: "#EF4444";
    };
    readonly ARTICLE: {
        readonly value: "article";
        readonly label: "文章";
        readonly icon: "file-text";
        readonly color: "#3B82F6";
    };
    readonly PRACTICE: {
        readonly value: "practice";
        readonly label: "练习";
        readonly icon: "edit";
        readonly color: "#10B981";
    };
    readonly QUIZ: {
        readonly value: "quiz";
        readonly label: "测验";
        readonly icon: "check-square";
        readonly color: "#F59E0B";
    };
    readonly ANIMATION: {
        readonly value: "animation";
        readonly label: "动画";
        readonly icon: "play-circle";
        readonly color: "#8B5CF6";
    };
};
export declare const RECOMMENDATION_TYPES: {
    readonly SUBJECT: {
        readonly value: "subject";
        readonly label: "学科推荐";
        readonly icon: "book-open";
        readonly color: "#3B82F6";
    };
    readonly CAREER: {
        readonly value: "career";
        readonly label: "职业建议";
        readonly icon: "briefcase";
        readonly color: "#10B981";
    };
    readonly STUDY_METHOD: {
        readonly value: "study_method";
        readonly label: "学习方法";
        readonly icon: "target";
        readonly color: "#F59E0B";
    };
    readonly RESOURCE: {
        readonly value: "resource";
        readonly label: "学习资源";
        readonly icon: "library";
        readonly color: "#8B5CF6";
    };
};
export declare const EMOTIONS: {
    readonly HAPPY: {
        readonly value: "happy";
        readonly label: "开心";
        readonly color: "#10B981";
        readonly icon: "smile";
    };
    readonly SAD: {
        readonly value: "sad";
        readonly label: "难过";
        readonly color: "#3B82F6";
        readonly icon: "frown";
    };
    readonly ANGRY: {
        readonly value: "angry";
        readonly label: "生气";
        readonly color: "#EF4444";
        readonly icon: "angry";
    };
    readonly FEARFUL: {
        readonly value: "fearful";
        readonly label: "害怕";
        readonly color: "#8B5CF6";
        readonly icon: "meh";
    };
    readonly SURPRISED: {
        readonly value: "surprised";
        readonly label: "惊讶";
        readonly color: "#F59E0B";
        readonly icon: "surprise";
    };
    readonly NEUTRAL: {
        readonly value: "neutral";
        readonly label: "平静";
        readonly color: "#6B7280";
        readonly icon: "minus-circle";
    };
};
export declare const WELLNESS_TYPES: {
    readonly BREAK: {
        readonly value: "break";
        readonly label: "休息建议";
        readonly icon: "pause-circle";
        readonly color: "#3B82F6";
    };
    readonly EXERCISE: {
        readonly value: "exercise";
        readonly label: "运动建议";
        readonly icon: "activity";
        readonly color: "#10B981";
    };
    readonly MEDITATION: {
        readonly value: "meditation";
        readonly label: "冥想建议";
        readonly icon: "brain";
        readonly color: "#8B5CF6";
    };
    readonly RESOURCE: {
        readonly value: "resource";
        readonly label: "资源推荐";
        readonly icon: "book-open";
        readonly color: "#F59E0B";
    };
    readonly ADJUSTMENT: {
        readonly value: "adjustment";
        readonly label: "学习调整";
        readonly icon: "settings";
        readonly color: "#EF4444";
    };
};
export declare const PRIORITIES: {
    readonly HIGH: {
        readonly value: "high";
        readonly label: "高优先级";
        readonly color: "#EF4444";
    };
    readonly MEDIUM: {
        readonly value: "medium";
        readonly label: "中优先级";
        readonly color: "#F59E0B";
    };
    readonly LOW: {
        readonly value: "low";
        readonly label: "低优先级";
        readonly color: "#10B981";
    };
};
export declare const PLAN_STATUS: {
    readonly ACTIVE: {
        readonly value: "active";
        readonly label: "进行中";
        readonly color: "#10B981";
    };
    readonly COMPLETED: {
        readonly value: "completed";
        readonly label: "已完成";
        readonly color: "#3B82F6";
    };
    readonly PAUSED: {
        readonly value: "paused";
        readonly label: "已暂停";
        readonly color: "#F59E0B";
    };
    readonly CANCELLED: {
        readonly value: "cancelled";
        readonly label: "已取消";
        readonly color: "#EF4444";
    };
};
export declare const TIME_PREFERENCES: {
    readonly MORNING: {
        readonly value: "morning";
        readonly label: "上午";
        readonly timeRange: "06:00-12:00";
    };
    readonly AFTERNOON: {
        readonly value: "afternoon";
        readonly label: "下午";
        readonly timeRange: "12:00-18:00";
    };
    readonly EVENING: {
        readonly value: "evening";
        readonly label: "晚上";
        readonly timeRange: "18:00-22:00";
    };
    readonly NIGHT: {
        readonly value: "night";
        readonly label: "深夜";
        readonly timeRange: "22:00-06:00";
    };
};
export declare const API_ENDPOINTS: {
    readonly AUTH: {
        readonly LOGIN: "/api/auth/login";
        readonly REGISTER: "/api/auth/register";
        readonly LOGOUT: "/api/auth/logout";
        readonly REFRESH: "/api/auth/refresh";
        readonly VERIFY: "/api/auth/verify";
    };
    readonly USER: {
        readonly PROFILE: "/api/user/profile";
        readonly PREFERENCES: "/api/user/preferences";
        readonly CHARACTER: "/api/user/character";
    };
    readonly QA: {
        readonly ASK: "/api/qa/ask";
        readonly ANALYZE_IMAGE: "/api/qa/analyze-image";
        readonly HISTORY: "/api/qa/history";
        readonly FEEDBACK: "/api/qa/feedback";
    };
    readonly STUDY_PLAN: {
        readonly LIST: "/api/study-plan";
        readonly CREATE: "/api/study-plan";
        readonly UPDATE: "/api/study-plan/:id";
        readonly DELETE: "/api/study-plan/:id";
        readonly PROGRESS: "/api/study-plan/:id/progress";
    };
    readonly ANALYTICS: {
        readonly PROGRESS: "/api/analytics/progress";
        readonly RECOMMENDATIONS: "/api/analytics/recommendations";
        readonly CAREER_ADVICE: "/api/analytics/career-advice";
        readonly EMOTION_ANALYSIS: "/api/analytics/emotion";
    };
    readonly UPLOAD: {
        readonly IMAGE: "/api/upload/image";
        readonly DOCUMENT: "/api/upload/document";
        readonly AUDIO: "/api/upload/audio";
    };
};
export declare const ERROR_MESSAGES: {
    readonly NETWORK_ERROR: "网络连接错误，请检查网络设置";
    readonly UNAUTHORIZED: "未授权访问，请重新登录";
    readonly FORBIDDEN: "权限不足，无法访问该资源";
    readonly NOT_FOUND: "请求的资源不存在";
    readonly VALIDATION_ERROR: "输入数据验证失败";
    readonly SERVER_ERROR: "服务器内部错误，请稍后重试";
    readonly FILE_TOO_LARGE: "文件大小超出限制";
    readonly INVALID_FILE_TYPE: "不支持的文件类型";
    readonly RATE_LIMIT_EXCEEDED: "请求频率过高，请稍后再试";
};
export declare const SUCCESS_MESSAGES: {
    readonly LOGIN_SUCCESS: "登录成功";
    readonly REGISTER_SUCCESS: "注册成功";
    readonly LOGOUT_SUCCESS: "退出成功";
    readonly PROFILE_UPDATED: "个人资料更新成功";
    readonly PREFERENCES_UPDATED: "学习偏好更新成功";
    readonly PLAN_CREATED: "学习计划创建成功";
    readonly PLAN_UPDATED: "学习计划更新成功";
    readonly PLAN_DELETED: "学习计划删除成功";
    readonly QUESTION_SUBMITTED: "问题提交成功";
    readonly FEEDBACK_SUBMITTED: "反馈提交成功";
};
export declare const STORAGE_KEYS: {
    readonly AUTH_TOKEN: "ai_teacher_auth_token";
    readonly REFRESH_TOKEN: "ai_teacher_refresh_token";
    readonly USER_PREFERENCES: "ai_teacher_user_preferences";
    readonly AI_CHARACTER: "ai_teacher_ai_character";
    readonly THEME: "ai_teacher_theme";
    readonly LANGUAGE: "ai_teacher_language";
};
export declare const DEFAULT_CONFIG: {
    readonly SESSION_DURATION: 60;
    readonly BREAK_INTERVAL: 25;
    readonly MAX_FILE_SIZE: number;
    readonly SUPPORTED_IMAGE_TYPES: readonly ["image/jpeg", "image/png", "image/gif", "image/webp"];
    readonly SUPPORTED_DOCUMENT_TYPES: readonly ["application/pdf", "text/plain", "application/msword"];
    readonly MAX_QUESTIONS_PER_DAY: 50;
    readonly AI_TEMPERATURE: 0.7;
    readonly AI_MAX_TOKENS: 2000;
};
//# sourceMappingURL=index.d.ts.map