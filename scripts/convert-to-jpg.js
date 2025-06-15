const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

const processImage = async (inputPath, outputPath) => {
  try {
    await sharp(inputPath)
      .resize(750, null, { // 保持750px宽度
        withoutEnlargement: true
      })
      .jpeg({ 
        quality: 75, // 75%质量
        progressive: true // 使用渐进式加载
      })
      .toFile(outputPath);
    
    console.log(`Successfully converted: ${inputPath} -> ${outputPath}`);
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
    } else if (stat.isFile() && /\.webp$/i.test(file)) {
      // 只处理webp文件
      const outputPath = inputPath.replace(/\.webp$/i, '.jpg');
      await processImage(inputPath, outputPath);
    }
  }
};

// 处理male和female目录
const main = async () => {
  const baseDir = path.join(__dirname, '../images');
  const maleDir = path.join(baseDir, 'male');
  const femaleDir = path.join(baseDir, 'female');
  
  console.log('Starting WebP to JPG conversion...');
  
  if (fs.existsSync(maleDir)) {
    console.log('Processing male directory...');
    await processDirectory(maleDir);
  }
  
  if (fs.existsSync(femaleDir)) {
    console.log('Processing female directory...');
    await processDirectory(femaleDir);
  }
  
  console.log('Conversion completed!');
};

main().catch(console.error); 