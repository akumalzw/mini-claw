/**
 * 搜索技能 - 使用 DuckDuckGo (无需 API Key)
 */
export class SearchSkill {
  async execute(query) {
    try {
      const url = `https://api.duckduckgo.com/?q=${encodeURIComponent(query)}&format=json&no_html=1`;
      const response = await fetch(url);
      const data = await response.json();
      
      const results = [];
      
      if (data.Heading) {
        results.push(`**${data.Heading}**`);
      }
      if (data.Abstract) {
        results.push(data.Abstract);
      }
      if (data.AbstractURL) {
        results.push(`来源：${data.AbstractURL}`);
      }
      
      if (data.RelatedTopics?.length > 0) {
        results.push('\n相关主题:');
        data.RelatedTopics.slice(0, 3).forEach(topic => {
          if (topic.Text && topic.FirstURL) {
            results.push(`- ${topic.Text.substring(0, 100)}...`);
            results.push(`  ${topic.FirstURL}`);
          }
        });
      }
      
      return results.join('\n\n') || '未找到相关信息';
    } catch (err) {
      return `搜索失败：${err.message}`;
    }
  }
}
