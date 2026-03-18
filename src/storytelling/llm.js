/**
 * LLM 故事增强模块
 * 可选：接入 Claude API，为耗材故事提供更自然的语言生成
 */

// 默认配置
const DEFAULT_CONFIG = {
  apiKey: process.env.CLAUDE_API_KEY || '',
  model: 'claude-3-sonnet-20240229',
  maxTokens: 1024,
  temperature: 0.7
};

/**
 * 获取故事生成的 Prompt
 * @param {Object} data - 耗材和手术数据
 * @param {string} style - 故事风格
 * @returns {string} Prompt
 */
function getPrompt(data, style = 'standard') {
  const styleDescription = {
    standard: '专业、客观的医疗记录风格',
    humor: '轻松幽默的拟人化故事风格',
    medical: '严谨的医学专业风格',
    concise: '简洁明了的快速阅读风格',
    detailed: '详尽的生命周期记录风格'
  };

  return `你是一名医疗耗材的故事讲述者，请根据以下信息生成一个 ${styleDescription[style] || styleDescription.standard} 的故事：

耗材名称：${data.name}
手术类型：${data.surgeryName}
主刀医生：${data.surgeon}
手术结果：${data.outcome}
科室：${data.department}
患者ID：${data.patientId}

请生成一个自然、流畅的故事文本，长度适中（约 100-200 字）。`
}

/**
 * 调用 Claude API 生成故事
 * @param {Object} data - 耗材和手术数据
 * @param {string} style - 故事风格
 * @returns {Object} 包含故事文本和 API 信息
 */
async function generateStoryWithLLM(data, style = 'standard') {
  const { apiKey, model, maxTokens, temperature } = DEFAULT_CONFIG;

  if (!apiKey) {
    return {
      success: false,
      error: 'CLAUDE_API_KEY 未配置',
      useFallback: true
    };
  }

  const prompt = getPrompt(data, style);

  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
        'content-type': 'application/json',
        'anthropic-dangerous-direct-browser-access': 'true'
      },
      body: JSON.stringify({
        model: model,
        max_tokens: maxTokens,
        temperature: temperature,
        messages: [
          {
            role: 'user',
            content: prompt
          }
        ]
      })
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error?.message || `API 调用失败: ${response.status}`);
    }

    const dataResponse = await response.json();
    const storyText = dataResponse.content[0]?.text?.trim() || '';

    return {
      success: true,
      story: storyText,
      model: model,
      tokensUsed: {
        input: dataResponse.usage?.input_tokens || 0,
        output: dataResponse.usage?.output_tokens || 0
      }
    };
  } catch (error) {
    console.error('LLM 生成故事失败:', error.message);
    return {
      success: false,
      error: error.message,
      useFallback: true
    };
  }
}

/**
 * 生成故事（带降级处理）
 * @param {Object} data - 耗材和手术数据
 * @param {string} style - 故事风格
 * @param {boolean} useLLM - 是否使用 LLM
 * @returns {Object} 故事对象
 */
async function generateStoryWithFallback(data, style = 'standard', useLLM = false) {
  if (useLLM) {
    const llmResult = await generateStoryWithLLM(data, style);
    if (llmResult.success) {
      return {
        narrative: llmResult.story,
        llmInfo: {
          model: llmResult.model,
          tokensUsed: llmResult.tokensUsed
        }
      };
    }
    // LLM 失败，使用降级模板
    console.log('LLM 生成失败，使用模板故事');
  }

  // 使用模板故事
  const { generateStory } = require('../storytelling/templates');
  const templateStory = generateStory(data, style);
  return {
    narrative: templateStory.narrative,
    llmInfo: {
      fallback: true
    }
  };
}

/**
 * 批量生成故事
 * @param {Array} dataList - 耗材数据数组
 * @param {string} style - 故事风格
 * @param {boolean} useLLM - 是否使用 LLM
 * @returns {Array} 故事数组
 */
async function generateStoriesBatch(dataList, style = 'standard', useLLM = false) {
  const results = [];
  for (const data of dataList) {
    const story = await generateStoryWithFallback(data, style, useLLM);
    results.push({
      suppliesId: data.suppliesId,
      name: data.name,
      story: story
    });
  }
  return results;
}

/**
 * 检查 API 密钥是否配置
 * @returns {boolean} 是否配置
 */
function isApiKeyConfigured() {
  return !!DEFAULT_CONFIG.apiKey;
}

/**
 * 配置 API 密钥
 * @param {string} apiKey - API 密钥
 */
function setApiKey(apiKey) {
  DEFAULT_CONFIG.apiKey = apiKey;
}

module.exports = {
  generateStoryWithLLM,
  generateStoryWithFallback,
  generateStoriesBatch,
  isApiKeyConfigured,
  setApiKey,
  getPrompt
};
