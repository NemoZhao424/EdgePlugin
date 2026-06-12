// 预设风格配置
const styleConfigs = {
  simple: {
    bgColor: '#FFFFFF',
    textColor: '#333333',
    fontSize: 24,
    padding: 40,
    lineHeight: 1.8
  },
  dark: {
    bgColor: '#2C2C2C',
    textColor: '#FFFFFF',
    fontSize: 24,
    padding: 40,
    lineHeight: 1.8
  },
  warm: {
    bgColor: '#FFF8E7',
    textColor: '#8B4513',
    fontSize: 24,
    padding: 40,
    lineHeight: 1.8
  },
  green: {
    bgColor: '#E8F5E9',
    textColor: '#2E7D32',
    fontSize: 24,
    padding: 40,
    lineHeight: 1.8
  }
};

// 全局状态
let currentStyle = 'simple';
let currentAlign = 'center';
let customBgImage = null;
let userSettings = {};

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', () => {
  // 加载保存的设置
  loadSettings();

  // 检查是否有从右键菜单传入的待处理文字
  checkPendingContent();

  // 绑定事件监听器
  bindEvents();
});

// 从storage加载用户设置
function loadSettings() {
  chrome.storage.local.get(['userSettings'], (result) => {
    if (result.userSettings) {
      userSettings = result.userSettings;
      applySettings();
    }
  });
}

// 应用已保存的设置到UI
function applySettings() {
  if (userSettings.fontSize) {
    document.getElementById('font-size').value = userSettings.fontSize;
    document.getElementById('font-size-value').textContent = userSettings.fontSize;
  }
  if (userSettings.textColor) {
    document.getElementById('text-color').value = userSettings.textColor;
    document.getElementById('text-color-display').textContent = userSettings.textColor;
  }
  if (userSettings.align) {
    document.querySelectorAll('.align-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.align === userSettings.align);
    });
    currentAlign = userSettings.align;
  }
  if (userSettings.enableBorder !== undefined) {
    document.getElementById('enable-border').checked = userSettings.enableBorder;
  }
  if (userSettings.watermarkText) {
    document.getElementById('watermark-text').value = userSettings.watermarkText;
  }
}

// 保存当前设置
function saveSettings() {
  userSettings = {
    fontSize: parseInt(document.getElementById('font-size').value),
    textColor: document.getElementById('text-color').value,
    align: currentAlign,
    enableBorder: document.getElementById('enable-border').checked,
    watermarkText: document.getElementById('watermark-text').value
  };
  chrome.storage.local.set({ userSettings });
}

// 检查右键菜单传入的内容
function checkPendingContent() {
  chrome.storage.local.get(['pendingText', 'pendingStyle'], (result) => {
    if (result.pendingText) {
      document.getElementById('text-input').value = result.pendingText;
      // 清除pending数据
      chrome.storage.local.remove(['pendingText', 'pendingStyle']);
      // 自动生成图片
      setTimeout(() => {
        if (result.pendingStyle) {
          selectStyle(result.pendingStyle);
        }
        generateImage();
      }, 100);
    }
  });
}

// 选中指定风格
function selectStyle(styleName) {
  document.querySelectorAll('.style-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.style === styleName);
  });
  currentStyle = styleName;
}

// 绑定所有事件
function bindEvents() {
  // 风格选择按钮
  document.querySelectorAll('.style-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.style-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentStyle = btn.dataset.style;
    });
  });

  // 对齐按钮
  document.querySelectorAll('.align-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.align-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentAlign = btn.dataset.align;
      saveSettings();
    });
  });

  // 字体大小滑块
  document.getElementById('font-size').addEventListener('input', (e) => {
    document.getElementById('font-size-value').textContent = e.target.value;
    saveSettings();
  });

  // 文字颜色选择
  document.getElementById('text-color').addEventListener('input', (e) => {
    document.getElementById('text-color-display').textContent = e.target.value;
    saveSettings();
  });

  // 边框开关
  document.getElementById('enable-border').addEventListener('change', saveSettings);

  // 水印文字变化
  document.getElementById('watermark-text').addEventListener('input', saveSettings);

  // 背景图片选择
  document.getElementById('bg-image').addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const img = new Image();
        img.onload = () => {
          customBgImage = img;
          alert('背景图已加载！');
        };
        img.src = event.target.result;
      };
      reader.readAsDataURL(file);
    }
  });

  // 清除背景图
  document.getElementById('clear-bg').addEventListener('click', () => {
    customBgImage = null;
    document.getElementById('bg-image').value = '';
    alert('背景图已清除');
  });

  // 高级设置折叠
  document.getElementById('advanced-toggle').addEventListener('click', () => {
    const content = document.getElementById('advanced-content');
    const icon = document.querySelector('.toggle-icon');
    content.classList.toggle('show');
    icon.style.transform = content.classList.contains('show') ? 'rotate(180deg)' : '';
  });

  // 生成图片按钮
  document.getElementById('generate-btn').addEventListener('click', generateImage);

  // 下载图片按钮
  document.getElementById('download-btn').addEventListener('click', downloadImage);
}

// 生成图片
function generateImage() {
  const text = document.getElementById('text-input').value.trim();
  if (!text) {
    alert('请先输入文字内容');
    return;
  }

  const preset = styleConfigs[currentStyle];
  const fontSize = parseInt(document.getElementById('font-size').value);
  const textColor = document.getElementById('text-color').value;
  const enableBorder = document.getElementById('enable-border').checked;
  const watermarkText = document.getElementById('watermark-text').value.trim();

  const canvas = document.getElementById('output-canvas');
  const ctx = canvas.getContext('2d');

  const canvasWidth = 400;
  const padding = preset.padding;
  const maxWidth = canvasWidth - padding * 2;

  // 设置字体测量文字宽度
  ctx.font = `${fontSize}px Microsoft YaHei, PingFang SC, sans-serif`;

  // 计算行高
  const lineHeight = fontSize * preset.lineHeight;

  // 计算水印占用的高度
  const watermarkHeight = watermarkText ? fontSize * 0.8 : 0;
  const watermarkMargin = watermarkText ? 15 : 0;

  // 换行处理
  const words = text.split('\n');
  let totalHeight = padding;

  words.forEach(word => {
    const lines = wrapText(ctx, word, maxWidth);
    totalHeight += lines.length * lineHeight;
  });

  totalHeight += padding + watermarkHeight + watermarkMargin;

  // 设置画布尺寸
  canvas.width = canvasWidth;
  canvas.height = totalHeight;

  // 绘制背景
  drawBackground(ctx, canvas, preset.bgColor);

  // 绘制自定义背景图
  if (customBgImage) {
    drawCustomBackground(ctx, canvas);
  }

  // 绘制文字
  drawText(ctx, words, textColor, fontSize, padding, lineHeight, maxWidth, canvasWidth);

  // 绘制边框和阴影
  if (enableBorder) {
    drawBorderAndShadow(ctx, canvas);
  }

  // 绘制水印
  if (watermarkText) {
    drawWatermark(ctx, canvas, watermarkText, fontSize, totalHeight);
  }

  // 显示预览
  const previewSection = document.getElementById('preview-section');
  previewSection.style.display = 'block';
  previewSection.scrollIntoView({ behavior: 'smooth' });
}

// 绘制背景
function drawBackground(ctx, canvas, bgColor) {
  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
}

// 绘制自定义背景图
function drawCustomBackground(ctx, canvas) {
  ctx.save();
  ctx.globalAlpha = 0.6; // 半透明效果
  // 计算图片缩放比例以覆盖整个画布
  const scale = Math.max(
    canvas.width / customBgImage.width,
    canvas.height / customBgImage.height
  );
  const x = (canvas.width - customBgImage.width * scale) / 2;
  const y = (canvas.height - customBgImage.height * scale) / 2;
  ctx.drawImage(customBgImage, x, y, customBgImage.width * scale, customBgImage.height * scale);
  ctx.restore();
}

// 绘制文字
function drawText(ctx, words, textColor, fontSize, padding, lineHeight, maxWidth, canvasWidth) {
  ctx.fillStyle = textColor;
  ctx.font = `${fontSize}px Microsoft YaHei, PingFang SC, sans-serif`;
  ctx.textBaseline = 'top';

  // 根据对齐方式设置textAlign
  if (currentAlign === 'center') {
    ctx.textAlign = 'center';
  } else if (currentAlign === 'left') {
    ctx.textAlign = 'left';
  } else {
    ctx.textAlign = 'right';
  }

  let y = padding;

  words.forEach(word => {
    const lines = wrapText(ctx, word, maxWidth);
    lines.forEach(line => {
      let x;
      if (currentAlign === 'center') {
        x = canvasWidth / 2;
      } else if (currentAlign === 'left') {
        x = padding;
      } else {
        x = canvasWidth - padding;
      }
      ctx.fillText(line, x, y);
      y += lineHeight;
    });
  });
}

// 绘制边框和阴影
function drawBorderAndShadow(ctx, canvas) {
  // 阴影效果
  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.3)';
  ctx.shadowBlur = 15;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 4;
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.1)';
  ctx.lineWidth = 2;
  ctx.strokeRect(1, 1, canvas.width - 2, canvas.height - 2);
  ctx.restore();
}

// 绘制水印
function drawWatermark(ctx, canvas, watermarkText, fontSize, totalHeight) {
  ctx.save();
  ctx.font = `${fontSize * 0.6}px Microsoft YaHei, PingFang SC, sans-serif`;
  ctx.fillStyle = 'rgba(128, 128, 128, 0.6)';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'bottom';
  ctx.fillText(watermarkText, canvas.width / 2, totalHeight - 12);
  ctx.restore();
}

// 文字换行处理
function wrapText(ctx, text, maxWidth) {
  const lines = [];
  let currentLine = '';
  const chars = text.split('');

  for (let i = 0; i < chars.length; i++) {
    const testLine = currentLine + chars[i];
    const metrics = ctx.measureText(testLine);

    if (metrics.width > maxWidth && currentLine) {
      lines.push(currentLine);
      currentLine = chars[i];
    } else {
      currentLine = testLine;
    }
  }

  if (currentLine) {
    lines.push(currentLine);
  }

  return lines;
}

// 下载图片
function downloadImage() {
  const canvas = document.getElementById('output-canvas');
  const format = document.getElementById('export-format').value;

  // 根据格式确定MIME类型和文件扩展名
  const formatMap = {
    png: { mime: 'image/png', ext: 'png' },
    jpeg: { mime: 'image/jpeg', ext: 'jpg' },
    webp: { mime: 'image/webp', ext: 'webp' }
  };

  const { mime, ext } = formatMap[format];
  const quality = format === 'png' ? undefined : 0.92;

  const dataUrl = canvas.toDataURL(mime, quality);
  const link = document.createElement('a');
  link.download = `金句_${new Date().toLocaleString('zh-CN').replace(/[/:]/g, '-')}.${ext}`;
  link.href = dataUrl;
  link.click();
}
