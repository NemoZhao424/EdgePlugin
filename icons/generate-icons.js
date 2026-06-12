const fs = require('fs');

const createIcon = (size) => {
  const png = Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAYAAABzenr0AAAAGXRFWHRTb2Z0d2FyZQBBZG9iZSBJbWFnZVJlYWR5ccllPAAAADlJREFUeNrs0DERACAMBMAHLxDC/wJABAwMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyP+AE7AB+gH7kAAAAASUVORK5CYII=',
    'base64'
  );
  return png;
};

const sizes = [16, 32, 48, 128];

sizes.forEach(size => {
  const png = createIcon(size);
  fs.writeFileSync(`icon${size}.png`, png);
});

console.log('Icons generated successfully!');
