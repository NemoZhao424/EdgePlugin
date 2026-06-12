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

let currentStyle = 'simple';

document.addEventListener('DOMContentLoaded', () => {
  const styleButtons = document.querySelectorAll('.style-btn');
  const generateBtn = document.getElementById('generate-btn');
  const downloadBtn = document.getElementById('download-btn');
  const textInput = document.getElementById('text-input');

  styleButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      styleButtons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentStyle = btn.dataset.style;
    });
  });

  generateBtn.addEventListener('click', () => {
    const text = textInput.value.trim();
    if (!text) {
      alert('请先输入文字内容');
      return;
    }
    generateImage(text);
  });

  downloadBtn.addEventListener('click', () => {
    downloadImage();
  });
});

function generateImage(text) {
  const config = styleConfigs[currentStyle];
  const canvas = document.getElementById('output-canvas');
  const ctx = canvas.getContext('2d');

  const canvasWidth = 400;
  const maxWidth = canvasWidth - config.padding * 2;

  ctx.font = `${config.fontSize}px Microsoft YaHei, PingFang SC, sans-serif`;
  ctx.fillStyle = config.textColor;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';

  const words = text.split('\n');
  let totalHeight = config.padding;

  words.forEach(word => {
    const lines = wrapText(ctx, word, maxWidth);
    totalHeight += lines.length * config.fontSize * config.lineHeight;
  });

  totalHeight += config.padding;

  canvas.width = canvasWidth;
  canvas.height = totalHeight;

  ctx.fillStyle = config.bgColor;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = config.textColor;
  ctx.font = `${config.fontSize}px Microsoft YaHei, PingFang SC, sans-serif`;
  ctx.textAlign = 'center';

  let y = config.padding;
  words.forEach(word => {
    const lines = wrapText(ctx, word, maxWidth);
    lines.forEach(line => {
      ctx.fillText(line, canvasWidth / 2, y);
      y += config.fontSize * config.lineHeight;
    });
  });

  document.getElementById('preview-section').style.display = 'block';
  document.getElementById('preview-section').scrollIntoView({ behavior: 'smooth' });
}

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

function downloadImage() {
  const canvas = document.getElementById('output-canvas');
  const link = document.createElement('a');
  link.download = `金句_${new Date().toLocaleString('zh-CN').replace(/[/:]/g, '-')}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}
