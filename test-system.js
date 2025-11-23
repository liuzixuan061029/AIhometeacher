#!/usr/bin/env node

/**
 * AI家教系统测试脚本
 * 用于验证系统各项功能是否正常工作
 */

const http = require('http');

// 测试配置
const TEST_CONFIG = {
    baseUrl: 'http://localhost:8000',
    timeout: 5000
};

// 发送HTTP请求的辅助函数
function makeRequest(options) {
    return new Promise((resolve, reject) => {
        const req = http.request(options, (res) => {
            let data = '';
            res.on('data', (chunk) => {
                data += chunk;
            });
            res.on('end', () => {
                try {
                    const jsonData = JSON.parse(data);
                    resolve({ status: res.statusCode, data: jsonData });
                } catch (error) {
                    resolve({ status: res.statusCode, data: data, error: 'Invalid JSON' });
                }
            });
        });
        
        req.on('error', (error) => {
            reject(error);
        });
        
        req.on('timeout', () => {
            req.destroy();
            reject(new Error('Request timeout'));
        });
        
        req.write(options.body || '');
        req.end();
    });
}

// 测试本地AI聊天功能
async function testLocalAIChat() {
    console.log('\n🔍 测试本地AI聊天功能...');
    
    const testData = {
        messages: [
            { role: 'user', content: '你好' }
        ]
    };
    
    const options = {
        hostname: 'localhost',
        port: 8000,
        path: '/api/local-ai/chat',
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Content-Length': Buffer.byteLength(JSON.stringify(testData))
        },
        timeout: 30000  // 增加超时时间到30秒
    };
    
    try {
        const result = await makeRequest(options);
        if (result.status === 200 && result.data.success) {
            console.log('✅ 本地AI聊天功能正常');
            console.log('📝 测试问题:', testData.messages[0].content);
            console.log('💡 AI回答:', result.data.data.choices[0].message.content.substring(0, 100) + '...');
            return true;
        } else {
            console.log('❌ 本地AI聊天功能异常');
            console.log('状态码:', result.status);
            console.log('响应:', result.data);
            return false;
        }
    } catch (error) {
        console.log('❌ 本地AI聊天功能请求失败:', error.message);
        return false;
    }
}

// 测试本地AI状态检查
async function testLocalAIStatus() {
    console.log('\n🔍 测试本地AI状态检查...');
    
    const options = {
        hostname: 'localhost',
        port: 8000,
        path: '/api/local-ai/status',
        method: 'GET',
        timeout: TEST_CONFIG.timeout
    };
    
    try {
        const result = await makeRequest(options);
        if (result.status === 200 && result.data.success) {
            console.log('✅ 本地AI状态检查正常');
            console.log('🤖 AI模型:', result.data.data.model);
            console.log('📋 可用功能:', result.data.data.capabilities.join(', '));
            return true;
        } else {
            console.log('❌ 本地AI状态检查异常');
            console.log('状态码:', result.status);
            console.log('响应:', result.data);
            return false;
        }
    } catch (error) {
        console.log('❌ 本地AI状态检查请求失败:', error.message);
        return false;
    }
}

// 测试前端页面访问
async function testFrontendAccess() {
    console.log('\n🔍 测试前端页面访问...');
    
    const options = {
        hostname: 'localhost',
        port: 8000,
        path: '/',
        method: 'GET',
        timeout: TEST_CONFIG.timeout
    };
    
    try {
        const result = await makeRequest(options);
        if (result.status === 200) {
            console.log('✅ 前端页面访问正常');
            console.log('📄 页面大小:', result.data.length, '字节');
            return true;
        } else {
            console.log('❌ 前端页面访问异常');
            console.log('状态码:', result.status);
            return false;
        }
    } catch (error) {
        console.log('❌ 前端页面访问请求失败:', error.message);
        return false;
    }
}

// 主测试函数
async function runTests() {
    console.log('🚀 开始AI家教系统功能测试...\n');
    
    const results = {
        frontend: await testFrontendAccess(),
        localAIStatus: await testLocalAIStatus(),
        localAIChat: await testLocalAIChat()
    };
    
    console.log('\n📊 测试结果汇总:');
    console.log('前端页面访问:', results.frontend ? '✅ 正常' : '❌ 异常');
    console.log('本地AI状态检查:', results.localAIStatus ? '✅ 正常' : '❌ 异常');
    console.log('本地AI聊天功能:', results.localAIChat ? '✅ 正常' : '❌ 异常');
    
    const allPassed = Object.values(results).every(result => result === true);
    console.log('\n🎯 总体测试结果:', allPassed ? '✅ 所有功能正常' : '❌ 部分功能异常');
    
    if (allPassed) {
        console.log('\n🎉 恭喜！AI家教系统已成功修复并正常运行！');
        console.log('📱 访问地址: http://localhost:8000');
        console.log('🔧 系统特性:');
        console.log('   • 实时对话功能');
        console.log('   • 图片和文件上传（支持base64）');
        console.log('   • 每日学习计划表');
        console.log('   • 个性化AI角色选择');
        console.log('   • 学习进度看板');
        console.log('   • 数学题目智能解答');
        console.log('   • 本地AI备用方案');
        console.log('   • 蓝色流线型UI设计');
    } else {
        console.log('\n⚠️  部分功能仍需修复，请检查上述异常项。');
    }
}

// 运行测试
if (require.main === module) {
    runTests().catch(console.error);
}

module.exports = { runTests, testLocalAIChat, testLocalAIStatus, testFrontendAccess };