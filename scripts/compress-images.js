const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

const processImage = async (inputPath, outputPath) => {
  try {
    await sharp(inputPath)
      .resize(750, null, { // 宽度750px，高度自动调整保持比例
        withoutEnlargement: true // 如果原图小于750px，不放大
      })
      .webp({ quality: 75 }) // 转换为WebP格式，质量75%
      .toFile(outputPath);
    
    console.log(`Successfully processed: ${inputPath}`);
  } catch (error) {
    console.error(`Error processing ${inputPath}:`, error);
  }
};

const processDirectory = async (dirPath) => {
  const files = fs.readdirSync(dirPath);
  
  for (const file of files) {
    const inputPath = path.join(dirPath, file);
    const stat = fs.statSync(inputPath);
    
    if (stat.isDirectory()) {
      // 如果是目录，递归处理
      await processDirectory(inputPath);
    } else if (stat.isFile() && /\.(jpg|jpeg|png)$/i.test(file)) {
      // 只处理图片文件
      const outputPath = inputPath.replace(/\.(jpg|jpeg|png)$/i, '.webp');
      await processImage(inputPath, outputPath);
    }
  }
};

// 处理male和female目录
const main = async () => {
  const baseDir = path.join(__dirname, '../images');
  const maleDir = path.join(baseDir, 'male');
  const femaleDir = path.join(baseDir, 'female');
  
  console.log('Starting image compression...');
  
  if (fs.existsSync(maleDir)) {
    console.log('Processing male directory...');
    await processDirectory(maleDir);
  }
  
  if (fs.existsSync(femaleDir)) {
    console.log('Processing female directory...');
    await processDirectory(femaleDir);
  }
  
  console.log('Image compression completed!');
};

main().catch(console.error); 