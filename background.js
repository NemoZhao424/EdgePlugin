// 监听插件安装事件，创建右键菜单
chrome.runtime.onInstalled.addListener(() => {
  // 创建主菜单项
  chrome.contextMenus.create({
    id: 'goldenQuoteMain',
    title: '生成金句图片',
    contexts: ['selection']
  });

  // 创建子菜单 - 简洁白
  chrome.contextMenus.create({
    id: 'goldenQuote-simple',
    parentId: 'goldenQuoteMain',
    title: '简洁白风格',
    contexts: ['selection']
  });

  // 创建子菜单 - 经典黑
  chrome.contextMenus.create({
    id: 'goldenQuote-dark',
    parentId: 'goldenQuoteMain',
    title: '经典黑风格',
    contexts: ['selection']
  });

  // 创建子菜单 - 暖色温馨
  chrome.contextMenus.create({
    id: 'goldenQuote-warm',
    parentId: 'goldenQuoteMain',
    title: '暖色温馨风格',
    contexts: ['selection']
  });

  // 创建子菜单 - 清新绿意
  chrome.contextMenus.create({
    id: 'goldenQuote-green',
    parentId: 'goldenQuoteMain',
    title: '清新绿意风格',
    contexts: ['selection']
  });
});

// 监听右键菜单点击事件
chrome.contextMenus.onClicked.addListener((info, tab) => {
  // 获取选中的文字
  const selectedText = info.selectionText;
  if (!selectedText) {
    return;
  }

  // 从菜单ID中提取风格名称
  const styleMatch = info.menuItemId.match(/goldenQuote-(.+)/);
  const style = styleMatch ? styleMatch[1] : 'simple';

  // 将选中的文字和风格保存到storage，供popup使用
  chrome.storage.local.set({
    pendingText: selectedText,
    pendingStyle: style
  }, () => {
    // 打开popup窗口
    chrome.action.openPopup();
  });
});
