"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DEFAULT_CONFIG = exports.STORAGE_KEYS = exports.SUCCESS_MESSAGES = exports.ERROR_MESSAGES = exports.API_ENDPOINTS = exports.TIME_PREFERENCES = exports.PLAN_STATUS = exports.PRIORITIES = exports.WELLNESS_TYPES = exports.EMOTIONS = exports.RECOMMENDATION_TYPES = exports.RESOURCE_TYPES = exports.ACTIVITY_TYPES = exports.QUESTION_TYPES = exports.AI_PERSONALITIES = exports.DIFFICULTY_LEVELS = exports.LEARNING_STYLES = exports.SUBJECTS = void 0;
exports.SUBJECTS = {
    MATHEMATICS: {
        id: 'math',
        name: '数学',
        color: '#3B82F6',
        icon: 'calculator',
        topics: ['代数', '几何', '微积分', '统计', '概率论']
    },
    PHYSICS: {
        id: 'physics',
        name: '物理',
        color: '#10B981',
        icon: 'atom',
        topics: ['力学', '电磁学', '热力学', '光学', '量子物理']
    },
    CHEMISTRY: {
        id: 'chemistry',
        name: '化学',
        color: '#8B5CF6',
        icon: 'flask',
        topics: ['有机化学', '无机化学', '物理化学', '分析化学', '生物化学']
    },
    BIOLOGY: {
        id: 'biology',
        name: '生物',
        color: '#06B6D4',
        icon: 'dna',
        topics: ['细胞生物学', '遗传学', '生态学', '进化论', '分子生物学']
    },
    HISTORY: {
        id: 'history',
        name: '历史',
        color: '#F59E0B',
        icon: 'book-open',
        topics: ['古代史', '近代史', '现代史', '世界史', '文化史']
    },
    GEOGRAPHY: {
        id: 'geography',
        name: '地理',
        color: '#84CC16',
        icon: 'globe',
        topics: ['自然地理', '人文地理', '经济地理', '地图学', '环境地理']
    },
    LITERATURE: {
        id: 'literature',
        name: '文学',
        color: '#EC4899',
        icon: 'book',
        topics: ['古典文学', '现代文学', '外国文学', '诗歌', '散文']
    },
    ENGLISH: {
        id: 'english',
        name: '英语',
        color: '#14B8A6',
        icon: 'languages',
        topics: ['语法', '词汇', '阅读', '写作', '口语']
    },
    COMPUTER_SCIENCE: {
        id: 'cs',
        name: '计算机科学',
        color: '#6366F1',
        icon: 'code',
        topics: ['编程基础', '数据结构', '算法', '数据库', '人工智能']
    }
};
exports.LEARNING_STYLES = {
    VISUAL: {
        value: 'visual',
        label: '视觉型',
        description: '通过图像、图表和视觉材料学习效果最佳'
    },
    AUDITORY: {
        value: 'auditory',
        label: '听觉型',
        description: '通过听讲、讨论和音频材料学习效果最佳'
    },
    KINESTHETIC: {
        value: 'kinesthetic',
        label: '动觉型',
        description: '通过实践、操作和身体活动学习效果最佳'
    },
    READING: {
        value: 'reading',
        label: '阅读型',
        description: '通过阅读文字材料学习效果最佳'
    }
};
exports.DIFFICULTY_LEVELS = {
    BEGINNER: {
        value: 'beginner',
        label: '初级',
        color: '#10B981',
        description: '适合初学者，基础概念和简单应用'
    },
    INTERMEDIATE: {
        value: 'intermediate',
        label: '中级',
        color: '#F59E0B',
        description: '适合有一定基础的学习者，包含复杂概念'
    },
    ADVANCED: {
        value: 'advanced',
        label: '高级',
        color: '#EF4444',
        description: '适合有扎实基础的学习者，深入和复杂内容'
    }
};
exports.AI_PERSONALITIES = {
    FRIENDLY: {
        value: 'friendly',
        label: '友好型',
        description: '温和友善，像朋友一样交流学习',
        avatar: '😊'
    },
    STRICT: {
        value: 'strict',
        label: '严格型',
        description: '严谨认真，注重学习纪律和准确性',
        avatar: '📚'
    },
    ENCOURAGING: {
        value: 'encouraging',
        label: '鼓励型',
        description: '积极鼓励，帮助学生建立学习信心',
        avatar: '💪'
    },
    HUMOROUS: {
        value: 'humorous',
        label: '幽默型',
        description: '风趣幽默，用轻松的方式讲解知识',
        avatar: '😄'
    },
    PROFESSIONAL: {
        value: 'professional',
        label: '专业型',
        description: '专业严谨，提供深入的学术指导',
        avatar: '👨‍🏫'
    }
};
exports.QUESTION_TYPES = {
    TEXT: {
        value: 'text',
        label: '文字问题',
        icon: 'type'
    },
    IMAGE: {
        value: 'image',
        label: '图片问题',
        icon: 'image'
    },
    VOICE: {
        value: 'voice',
        label: '语音问题',
        icon: 'mic'
    }
};
exports.ACTIVITY_TYPES = {
    QA: {
        value: 'qa',
        label: '问答练习',
        icon: 'message-circle',
        color: '#3B82F6'
    },
    PRACTICE: {
        value: 'practice',
        label: '实践练习',
        icon: 'edit-3',
        color: '#10B981'
    },
    REVIEW: {
        value: 'review',
        label: '复习巩固',
        icon: 'refresh-cw',
        color: '#F59E0B'
    },
    BREAK: {
        value: 'break',
        label: '休息时间',
        icon: 'coffee',
        color: '#8B5CF6'
    }
};
exports.RESOURCE_TYPES = {
    VIDEO: {
        value: 'video',
        label: '视频',
        icon: 'video',
        color: '#EF4444'
    },
    ARTICLE: {
        value: 'article',
        label: '文章',
        icon: 'file-text',
        color: '#3B82F6'
    },
    PRACTICE: {
        value: 'practice',
        label: '练习',
        icon: 'edit',
        color: '#10B981'
    },
    QUIZ: {
        value: 'quiz',
        label: '测验',
        icon: 'check-square',
        color: '#F59E0B'
    },
    ANIMATION: {
        value: 'animation',
        label: '动画',
        icon: 'play-circle',
        color: '#8B5CF6'
    }
};
exports.RECOMMENDATION_TYPES = {
    SUBJECT: {
        value: 'subject',
        label: '学科推荐',
        icon: 'book-open',
        color: '#3B82F6'
    },
    CAREER: {
        value: 'career',
        label: '职业建议',
        icon: 'briefcase',
        color: '#10B981'
    },
    STUDY_METHOD: {
        value: 'study_method',
        label: '学习方法',
        icon: 'target',
        color: '#F59E0B'
    },
    RESOURCE: {
        value: 'resource',
        label: '学习资源',
        icon: 'library',
        color: '#8B5CF6'
    }
};
exports.EMOTIONS = {
    HAPPY: {
        value: 'happy',
        label: '开心',
        color: '#10B981',
        icon: 'smile'
    },
    SAD: {
        value: 'sad',
        label: '难过',
        color: '#3B82F6',
        icon: 'frown'
    },
    ANGRY: {
        value: 'angry',
        label: '生气',
        color: '#EF4444',
        icon: 'angry'
    },
    FEARFUL: {
        value: 'fearful',
        label: '害怕',
        color: '#8B5CF6',
        icon: 'meh'
    },
    SURPRISED: {
        value: 'surprised',
        label: '惊讶',
        color: '#F59E0B',
        icon: 'surprise'
    },
    NEUTRAL: {
        value: 'neutral',
        label: '平静',
        color: '#6B7280',
        icon: 'minus-circle'
    }
};
exports.WELLNESS_TYPES = {
    BREAK: {
        value: 'break',
        label: '休息建议',
        icon: 'pause-circle',
        color: '#3B82F6'
    },
    EXERCISE: {
        value: 'exercise',
        label: '运动建议',
        icon: 'activity',
        color: '#10B981'
    },
    MEDITATION: {
        value: 'meditation',
        label: '冥想建议',
        icon: 'brain',
        color: '#8B5CF6'
    },
    RESOURCE: {
        value: 'resource',
        label: '资源推荐',
        icon: 'book-open',
        color: '#F59E0B'
    },
    ADJUSTMENT: {
        value: 'adjustment',
        label: '学习调整',
        icon: 'settings',
        color: '#EF4444'
    }
};
exports.PRIORITIES = {
    HIGH: {
        value: 'high',
        label: '高优先级',
        color: '#EF4444'
    },
    MEDIUM: {
        value: 'medium',
        label: '中优先级',
        color: '#F59E0B'
    },
    LOW: {
        value: 'low',
        label: '低优先级',
        color: '#10B981'
    }
};
exports.PLAN_STATUS = {
    ACTIVE: {
        value: 'active',
        label: '进行中',
        color: '#10B981'
    },
    COMPLETED: {
        value: 'completed',
        label: '已完成',
        color: '#3B82F6'
    },
    PAUSED: {
        value: 'paused',
        label: '已暂停',
        color: '#F59E0B'
    },
    CANCELLED: {
        value: 'cancelled',
        label: '已取消',
        color: '#EF4444'
    }
};
exports.TIME_PREFERENCES = {
    MORNING: {
        value: 'morning',
        label: '上午',
        timeRange: '06:00-12:00'
    },
    AFTERNOON: {
        value: 'afternoon',
        label: '下午',
        timeRange: '12:00-18:00'
    },
    EVENING: {
        value: 'evening',
        label: '晚上',
        timeRange: '18:00-22:00'
    },
    NIGHT: {
        value: 'night',
        label: '深夜',
        timeRange: '22:00-06:00'
    }
};
exports.API_ENDPOINTS = {
    AUTH: {
        LOGIN: '/api/auth/login',
        REGISTER: '/api/auth/register',
        LOGOUT: '/api/auth/logout',
        REFRESH: '/api/auth/refresh',
        VERIFY: '/api/auth/verify'
    },
    USER: {
        PROFILE: '/api/user/profile',
        PREFERENCES: '/api/user/preferences',
        CHARACTER: '/api/user/character'
    },
    QA: {
        ASK: '/api/qa/ask',
        ANALYZE_IMAGE: '/api/qa/analyze-image',
        HISTORY: '/api/qa/history',
        FEEDBACK: '/api/qa/feedback'
    },
    STUDY_PLAN: {
        LIST: '/api/study-plan',
        CREATE: '/api/study-plan',
        UPDATE: '/api/study-plan/:id',
        DELETE: '/api/study-plan/:id',
        PROGRESS: '/api/study-plan/:id/progress'
    },
    ANALYTICS: {
        PROGRESS: '/api/analytics/progress',
        RECOMMENDATIONS: '/api/analytics/recommendations',
        CAREER_ADVICE: '/api/analytics/career-advice',
        EMOTION_ANALYSIS: '/api/analytics/emotion'
    },
    UPLOAD: {
        IMAGE: '/api/upload/image',
        DOCUMENT: '/api/upload/document',
        AUDIO: '/api/upload/audio'
    }
};
exports.ERROR_MESSAGES = {
    NETWORK_ERROR: '网络连接错误，请检查网络设置',
    UNAUTHORIZED: '未授权访问，请重新登录',
    FORBIDDEN: '权限不足，无法访问该资源',
    NOT_FOUND: '请求的资源不存在',
    VALIDATION_ERROR: '输入数据验证失败',
    SERVER_ERROR: '服务器内部错误，请稍后重试',
    FILE_TOO_LARGE: '文件大小超出限制',
    INVALID_FILE_TYPE: '不支持的文件类型',
    RATE_LIMIT_EXCEEDED: '请求频率过高，请稍后再试'
};
exports.SUCCESS_MESSAGES = {
    LOGIN_SUCCESS: '登录成功',
    REGISTER_SUCCESS: '注册成功',
    LOGOUT_SUCCESS: '退出成功',
    PROFILE_UPDATED: '个人资料更新成功',
    PREFERENCES_UPDATED: '学习偏好更新成功',
    PLAN_CREATED: '学习计划创建成功',
    PLAN_UPDATED: '学习计划更新成功',
    PLAN_DELETED: '学习计划删除成功',
    QUESTION_SUBMITTED: '问题提交成功',
    FEEDBACK_SUBMITTED: '反馈提交成功'
};
exports.STORAGE_KEYS = {
    AUTH_TOKEN: 'ai_teacher_auth_token',
    REFRESH_TOKEN: 'ai_teacher_refresh_token',
    USER_PREFERENCES: 'ai_teacher_user_preferences',
    AI_CHARACTER: 'ai_teacher_ai_character',
    THEME: 'ai_teacher_theme',
    LANGUAGE: 'ai_teacher_language'
};
exports.DEFAULT_CONFIG = {
    SESSION_DURATION: 60,
    BREAK_INTERVAL: 25,
    MAX_FILE_SIZE: 10 * 1024 * 1024,
    SUPPORTED_IMAGE_TYPES: ['image/jpeg', 'image/png', 'image/gif', 'image/webp'],
    SUPPORTED_DOCUMENT_TYPES: ['application/pdf', 'text/plain', 'application/msword'],
    MAX_QUESTIONS_PER_DAY: 50,
    AI_TEMPERATURE: 0.7,
    AI_MAX_TOKENS: 2000
};
//# sourceMappingURL=index.js.map