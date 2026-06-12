// 当前设置状态
const settings = {
  text: '',
  style: 'simple',
  fontSize: 24,
  textColor: '#333333',
  fontFamily: 'default',
  textAlign: 'center',
  bgImage: null,
  enableBorder: true,
  watermark: '',
  enableGradient: false,
  gradientColor1: '#667eea',
  gradientColor2: '#764ba2',
  aspectRatio: 'vertical', // vertical, square, horizontal
  savedStyles: [],
  history: [],
  batchImages: [] // 批量生成的图片缓存
};

// 预设风格配置
const stylePresets = {
  simple: { bg: '#ffffff', text: '#333333' },
  dark: { bg: '#1a1a1a', text: '#ffffff' },
  warm: { bg: '#fdf6e3', text: '#5c4033' },
  green: { bg: '#e8f5e9', text: '#2e7d32' }
};

// 渐变预设
const gradientPresets = {
  sunset: { color1: '#f093fb', color2: '#f5576c' },
  ocean: { color1: '#4facfe', color2: '#00f2fe' },
  forest: { color1: '#11998e', color2: '#38ef7d' },
  fire: { color1: '#f12711', color2: '#f5af19' }
};

// 图片尺寸配置
const aspectConfig = {
  vertical: { width: 400, height: 600 },
  square: { width: 500, height: 500 },
  horizontal: { width: 600, height: 400 }
};

// 初始化
document.addEventListener('DOMContentLoaded', () => {
  loadSettings();
  initEventListeners();
});

// 加载保存的设置
function loadSettings() {
  chrome.storage.local.get(['savedStyles', 'history', 'lastSettings'], (result) => {
    if (result.savedStyles) {
      settings.savedStyles = result.savedStyles;
    }
    if (result.history) {
      settings.history = result.history;
      renderHistory();
    }
    if (result.lastSettings) {
      Object.assign(settings, result.lastSettings);
      updateUI();
    }
  });
}

// 保存设置
function saveSettings() {
  chrome.storage.local.set({
    savedStyles: settings.savedStyles,
    history: settings.history,
    lastSettings: {
      style: settings.style,
      fontSize: settings.fontSize,
      textColor: settings.textColor,
      fontFamily: settings.fontFamily,
      textAlign: settings.textAlign,
      enableBorder: settings.enableBorder,
      watermark: settings.watermark,
      enableGradient: settings.enableGradient,
      gradientColor1: settings.gradientColor1,
      gradientColor2: settings.gradientColor2,
      aspectRatio: settings.aspectRatio
    }
  });
}

// 更新UI
function updateUI() {
  document.getElementById('font-size').value = settings.fontSize;
  document.getElementById('font-size-value').textContent = settings.fontSize;
  document.getElementById('text-color').value = settings.textColor;
  document.getElementById('text-color-display').textContent = settings.textColor;
  document.getElementById('font-family').value = settings.fontFamily;
  document.getElementById('watermark-text').value = settings.watermark;
  document.getElementById('enable-border').checked = settings.enableBorder;
  document.getElementById('enable-gradient').checked = settings.enableGradient;
  document.getElementById('gradient-color1').value = settings.gradientColor1;
  document.getElementById('gradient-color2').value = settings.gradientColor2;
  
  // 更新尺寸选择
  document.querySelectorAll('.aspect-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.aspect === settings.aspectRatio);
  });
  const aspectLabels = { vertical: '竖版', square: '方形', horizontal: '横版' };
  document.querySelector('.aspect-label').textContent = aspectLabels[settings.aspectRatio];
  
  // 更新风格选择
  document.querySelectorAll('.style-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.style === settings.style);
  });
  
  // 更新对齐选择
  document.querySelectorAll('.align-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.align === settings.textAlign);
  });
  
  // 显示/隐藏渐变选项
  document.getElementById('gradient-options').style.display = 
    settings.enableGradient ? 'flex' : 'none';
}

// 初始化事件监听器
function initEventListeners() {
  // 尺寸选择
  document.querySelectorAll('.aspect-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      settings.aspectRatio = btn.dataset.aspect;
      updateUI();
    });
  });

  // 风格选择
  document.querySelectorAll('.style-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      settings.style = btn.dataset.style;
      if (settings.style !== 'custom') {
        const preset = stylePresets[settings.style];
        settings.textColor = preset.text;
        document.getElementById('text-color').value = preset.text;
        document.getElementById('text-color-display').textContent = preset.text;
      }
      updateUI();
    });
  });

  // 渐变开关
  document.getElementById('enable-gradient').addEventListener('change', (e) => {
    settings.enableGradient = e.target.checked;
    document.getElementById('gradient-options').style.display = 
      settings.enableGradient ? 'flex' : 'none';
  });

  // 渐变预设
  document.querySelectorAll('.preset-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const preset = gradientPresets[btn.dataset.preset];
      settings.gradientColor1 = preset.color1;
      settings.gradientColor2 = preset.color2;
      document.getElementById('gradient-color1').value = preset.color1;
      document.getElementById('gradient-color2').value = preset.color2;
    });
  });

  // 字体大小滑块
  document.getElementById('font-size').addEventListener('input', (e) => {
    settings.fontSize = parseInt(e.target.value);
    document.getElementById('font-size-value').textContent = settings.fontSize;
  });

  // 文字颜色选择
  document.getElementById('text-color').addEventListener('input', (e) => {
    settings.textColor = e.target.value;
    document.getElementById('text-color-display').textContent = e.target.value;
    settings.style = 'custom';
    document.querySelectorAll('.style-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.style === 'custom');
    });
  });

  // 字体选择
  document.getElementById('font-family').addEventListener('change', (e) => {
    settings.fontFamily = e.target.value;
  });

  // 对齐方式
  document.querySelectorAll('.align-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      settings.textAlign = btn.dataset.align;
      document.querySelectorAll('.align-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
    });
  });

  // 背景图片上传
  document.getElementById('bg-image').addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        settings.bgImage = event.target.result;
      };
      reader.readAsDataURL(file);
    }
  });

  // 清除背景图
  document.getElementById('clear-bg').addEventListener('click', () => {
    settings.bgImage = null;
    document.getElementById('bg-image').value = '';
  });

  // 边框开关
  document.getElementById('enable-border').addEventListener('change', (e) => {
    settings.enableBorder = e.target.checked;
  });

  // 水印输入
  document.getElementById('watermark-text').addEventListener('input', (e) => {
    settings.watermark = e.target.value;
  });

  // 保存风格按钮
  document.getElementById('save-style-btn').addEventListener('click', () => {
    const styleName = document.getElementById('style-name').value.trim();
    if (!styleName) {
      alert('请输入风格名称');
      return;
    }
    const newStyle = {
      name: styleName,
      textColor: settings.textColor,
      bgColor: stylePresets[settings.style]?.bg || '#ffffff',
      fontSize: settings.fontSize,
      fontFamily: settings.fontFamily,
      textAlign: settings.textAlign,
      enableBorder: settings.enableBorder,
      enableGradient: settings.enableGradient,
      gradientColor1: settings.gradientColor1,
      gradientColor2: settings.gradientColor2
    };
    settings.savedStyles.push(newStyle);
    saveSettings();
    alert(`风格「${styleName}」已保存`);
    document.getElementById('style-name').value = '';
  });

  // 加载风格按钮
  document.getElementById('load-style-btn').addEventListener('click', () => {
    if (settings.savedStyles.length === 0) {
      alert('暂无保存的风格');
      return;
    }
    const styleNames = settings.savedStyles.map(s => s.name).join('\n');
    const selected = prompt(`请输入要加载的风格名称：\n${styleNames}`);
    if (selected) {
      const style = settings.savedStyles.find(s => s.name === selected);
      if (style) {
        settings.textColor = style.textColor;
        settings.fontSize = style.fontSize;
        settings.fontFamily = style.fontFamily;
        settings.textAlign = style.textAlign;
        settings.enableBorder = style.enableBorder;
        settings.enableGradient = style.enableGradient;
        settings.gradientColor1 = style.gradientColor1;
        settings.gradientColor2 = style.gradientColor2;
        updateUI();
        alert(`已加载风格「${selected}」`);
      } else {
        alert('未找到该风格');
      }
    }
  });

  // 高级设置折叠
  document.getElementById('advanced-toggle').addEventListener('click', toggleSection('advanced-content'));
  document.getElementById('history-toggle').addEventListener('click', toggleSection('history-content'));
  document.getElementById('batch-toggle').addEventListener('click', toggleSection('batch-content'));

  // 生成按钮
  document.getElementById('generate-btn').addEventListener('click', generateImage);

  // 下载按钮
  document.getElementById('download-btn').addEventListener('click', downloadImage);

  // 分享按钮
  document.getElementById('share-wechat').addEventListener('click', () => shareImage('wechat'));
  document.getElementById('share-weibo').addEventListener('click', () => shareImage('weibo'));
  document.getElementById('share-qq').addEventListener('click', () => shareImage('qq'));

  // 清空历史
  document.getElementById('clear-history-btn').addEventListener('click', () => {
    if (confirm('确定清空所有历史记录？')) {
      settings.history = [];
      saveSettings();
      renderHistory();
    }
  });

  // 批量生成
  document.getElementById('batch-generate-btn').addEventListener('click', batchGenerate);
  
  // 下载全部图片
  document.getElementById('download-all-btn').addEventListener('click', downloadAllImages);
}

// 折叠/展开区域
function toggleSection(contentId) {
  return () => {
    const content = document.getElementById(contentId);
    const icon = event.currentTarget.querySelector('.toggle-icon');
    if (content.style.display === 'none') {
      content.style.display = 'block';
      icon.classList.add('rotated');
    } else {
      content.style.display = 'none';
      icon.classList.remove('rotated');
    }
  };
}

// 生成图片
function generateImage(isBatch = false) {
  const text = document.getElementById('text-input').value.trim();
  if (!text) {
    alert('请输入文字内容');
    return;
  }
  
  settings.text = text;
  saveSettings();
  
  const config = aspectConfig[settings.aspectRatio];
  const canvas = document.getElementById('output-canvas');
  const ctx = canvas.getContext('2d');
  
  // 设置画布尺寸
  canvas.width = config.width;
  canvas.height = config.height;
  
  // 获取背景色
  const bgColor = stylePresets[settings.style]?.bg || '#ffffff';
  
  // 绘制背景
  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  
  // 绘制内容
  if (settings.bgImage) {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      ctx.globalAlpha = 0.3;
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      ctx.globalAlpha = 1;
      drawContent(ctx, canvas, text);
      finalizeGeneration(text, isBatch);
    };
    img.src = settings.bgImage;
  } else {
    drawContent(ctx, canvas, text);
    finalizeGeneration(text, isBatch);
  }
}

// 完成图片生成
function finalizeGeneration(text, isBatch) {
  const canvas = document.getElementById('output-canvas');
  const imageData = canvas.toDataURL('image/png');
  
  // 添加到历史记录
  addToHistory(text, imageData);
  
  // 如果是批量生成，保存到缓存
  if (isBatch) {
    settings.batchImages.push({
      text: text,
      image: imageData
    });
  }
  
  // 显示预览区
  document.getElementById('preview-section').style.display = 'block';
}

// 绘制内容
function drawContent(ctx, canvas, text) {
  // 设置边框和阴影
  if (settings.enableBorder) {
    ctx.shadowColor = 'rgba(0, 0, 0, 0.15)';
    ctx.shadowBlur = 20;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 10;
  }
  
  // 获取字体样式
  let fontStyle = '';
  let fontFamily = 'Microsoft YaHei, PingFang SC, sans-serif';
  switch (settings.fontFamily) {
    case 'serif':
      fontFamily = 'SimSun, Songti SC, serif';
      break;
    case 'kai':
      fontFamily = 'KaiTi, STKaiti, serif';
      break;
    case 'bold':
      fontStyle = 'bold ';
      break;
    case 'italic':
      fontStyle = 'italic ';
      break;
  }
  
  ctx.font = `${fontStyle}${settings.fontSize}px ${fontFamily}`;
  ctx.textAlign = settings.textAlign;
  ctx.textBaseline = 'middle';
  
  // 设置文字颜色或渐变
  if (settings.enableGradient) {
    const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    gradient.addColorStop(0, settings.gradientColor1);
    gradient.addColorStop(1, settings.gradientColor2);
    ctx.fillStyle = gradient;
  } else {
    ctx.fillStyle = settings.textColor;
  }
  
  // 自动换行
  const lines = wrapText(ctx, text, canvas.width * 0.8);
  const lineHeight = settings.fontSize * 1.5;
  const startY = (canvas.height - (lines.length - 1) * lineHeight) / 2;
  
  lines.forEach((line, index) => {
    let x = canvas.width / 2;
    if (settings.textAlign === 'left') x = canvas.width * 0.1;
    if (settings.textAlign === 'right') x = canvas.width * 0.9;
    ctx.fillText(line, x, startY + index * lineHeight);
  });
  
  // 绘制水印
  if (settings.watermark) {
    ctx.font = '12px Microsoft YaHei';
    ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
    ctx.textAlign = 'right';
    ctx.fillText(settings.watermark, canvas.width - 20, canvas.height - 20);
  }
  
  // 绘制边框
  if (settings.enableBorder) {
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.1)';
    ctx.lineWidth = 1;
    ctx.strokeRect(10, 10, canvas.width - 20, canvas.height - 20);
  }
}

// 文字换行
function wrapText(ctx, text, maxWidth) {
  const words = text.split('');
  const lines = [];
  let currentLine = '';
  
  words.forEach(word => {
    const testLine = currentLine + word;
    const metrics = ctx.measureText(testLine);
    if (metrics.width > maxWidth && currentLine) {
      lines.push(currentLine);
      currentLine = word;
    } else {
      currentLine = testLine;
    }
  });
  
  if (currentLine) {
    lines.push(currentLine);
  }
  
  return lines;
}

// 下载图片
function downloadImage() {
  const canvas = document.getElementById('output-canvas');
  const format = document.getElementById('export-format').value;
  let mimeType = 'image/png';
  let extension = 'png';
  
  switch (format) {
    case 'jpeg':
      mimeType = 'image/jpeg';
      extension = 'jpg';
      break;
    case 'webp':
      mimeType = 'image/webp';
      extension = 'webp';
      break;
  }
  
  const dataUrl = canvas.toDataURL(mimeType, 0.9);
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = `金句_${Date.now()}.${extension}`;
  link.click();
}

// 分享图片
function shareImage(platform) {
  const canvas = document.getElementById('output-canvas');
  const dataUrl = canvas.toDataURL('image/png');
  
  // 将图片保存到本地存储以便分享
  chrome.storage.local.set({ 'shareImage': dataUrl }, () => {
    let url = '';
    switch (platform) {
      case 'wechat':
        alert('图片已准备好，请保存后分享到微信');
        downloadImage();
        return;
      case 'weibo':
        url = 'https://service.weibo.com/share/share.php';
        break;
      case 'qq':
        alert('图片已准备好，请保存后分享到QQ');
        downloadImage();
        return;
    }
    
    if (url) {
      window.open(url, '_blank');
    }
  });
}

// 添加到历史记录
function addToHistory(text, imageData) {
  const record = {
    id: Date.now(),
    text: text.substring(0, 50) + (text.length > 50 ? '...' : ''),
    fullText: text,
    image: imageData,
    date: new Date().toLocaleString('zh-CN')
  };
  
  settings.history.unshift(record);
  if (settings.history.length > 20) {
    settings.history = settings.history.slice(0, 20);
  }
  
  saveSettings();
  renderHistory();
}

// 渲染历史记录
function renderHistory() {
  const container = document.getElementById('history-list');
  
  if (settings.history.length === 0) {
    container.innerHTML = '<p style="text-align: center; color: #999; font-size: 12px;">暂无历史记录</p>';
    return;
  }
  
  container.innerHTML = settings.history.map(record => `
    <div class="history-list-item" data-id="${record.id}">
      <img src="${record.image}" alt="${record.text}">
      <div>
        <div class="history-text">${record.text}</div>
        <div class="history-date">${record.date}</div>
      </div>
    </div>
  `).join('');
  
  // 添加点击事件
  container.querySelectorAll('.history-list-item').forEach(item => {
    item.addEventListener('click', () => {
      const record = settings.history.find(r => r.id === parseInt(item.dataset.id));
      if (record) {
        document.getElementById('text-input').value = record.fullText;
        settings.text = record.fullText;
      }
    });
  });
}

// 批量生成
function batchGenerate() {
  const batchText = document.getElementById('batch-input').value.trim();
  if (!batchText) {
    alert('请输入批量金句内容');
    return;
  }
  
  const lines = batchText.split('\n').filter(line => line.trim());
  if (lines.length === 0) {
    alert('请输入有效的金句内容');
    return;
  }
  
  // 清空之前的批量图片缓存
  settings.batchImages = [];
  
  const progressDiv = document.getElementById('batch-progress');
  const downloadAllBtn = document.getElementById('download-all-btn');
  
  // 隐藏下载全部按钮
  downloadAllBtn.style.display = 'none';
  
  progressDiv.innerHTML = `正在生成... (0/${lines.length})`;
  
  let completed = 0;
  
  lines.forEach((text, index) => {
    setTimeout(() => {
      document.getElementById('text-input').value = text.trim();
      generateImage(true); // 传入 isBatch 参数
      
      completed++;
      progressDiv.innerHTML = `正在生成... (${completed}/${lines.length})`;
      
      if (completed === lines.length) {
        progressDiv.innerHTML = `✅ 已完成！共生成 ${lines.length} 张图片`;
        // 显示下载全部按钮
        downloadAllBtn.style.display = 'block';
      }
    }, index * 600); // 增加延迟确保每张图都能正确生成
  });
}

// 下载全部批量生成的图片
function downloadAllImages() {
  if (settings.batchImages.length === 0) {
    alert('暂无批量生成的图片');
    return;
  }
  
  // 依次下载每张图片
  settings.batchImages.forEach((item, index) => {
    setTimeout(() => {
      const link = document.createElement('a');
      link.href = item.image;
      const fileName = `金句_${index + 1}_${Date.now()}.png`;
      link.download = fileName;
      link.click();
    }, index * 200);
  });
  
  alert(`已开始下载 ${settings.batchImages.length} 张图片，请检查浏览器下载目录`);
}
