const path = require('path');
const fs = require('fs');

const clearImage = filePath => {
  if (!filePath) {
    return;
  }

  const imagesDirectory = path.resolve(__dirname, '..', 'images');
  const filename = path.basename(path.normalize(filePath));
  if (!filename || filename === '.' || filename === '..' || filename === path.sep) {
    return;
  }

  fs.unlink(path.join(imagesDirectory, filename), error => {
    if (error && error.code !== 'ENOENT') {
      console.error('Could not remove post image.', error);
    }
  });
};

exports.clearImage = clearImage;