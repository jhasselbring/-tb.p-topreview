#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

function usage() {
  console.log('Usage: topreview <directory> [--fps <int>]');
  process.exit(1);
}

let dir;
let fps = 32;
for (let i = 2; i < process.argv.length; ++i) {
  if (process.argv[i] === '--fps') {
    const val = process.argv[i + 1];
    if (!val || isNaN(Number(val))) {
      console.error('Error: --fps requires an integer value');
      process.exit(1);
    }
    fps = Number(val);
    ++i;
  } else if (!dir) {
    dir = process.argv[i];
  }
}
if (!dir) usage();

const absDir = path.resolve(process.cwd(), dir);
if (!fs.existsSync(absDir) || !fs.statSync(absDir).isDirectory()) {
  console.error('Error: Directory does not exist:', absDir);
  process.exit(1);
}

const files = fs.readdirSync(absDir).filter(f => f.toLowerCase().endsWith('.mp4'));
if (files.length === 0) {
  console.log('No mp4 files found in', absDir);
  process.exit(0);
}

function makePreview(inputPath, outputPath) {
  return new Promise((resolve, reject) => {
    const ffmpeg = spawn('ffmpeg', [
      '-y',
      '-hwaccel', 'cuda',
      '-i', inputPath,
      '-vf', 'scale=-2:1080',
      '-r', String(fps),
      '-b:v', '2M',
      '-c:v', 'h264_nvenc',
      outputPath
    ], { stdio: 'inherit' });

    ffmpeg.on('close', code => {
      if (code === 0) resolve();
      else reject(new Error('ffmpeg exited with code ' + code));
    });
  });
}

(async () => {
  for (const file of files) {
    if (file.toLowerCase().endsWith('-preview.mp4')) {
      console.log('Skipping (already preview):', file);
      continue;
    }
    const inputPath = path.join(absDir, file);
    const ext = path.extname(file);
    const base = path.basename(file, ext);
    const outputPath = path.join(absDir, base + '-preview' + ext);
    if (fs.existsSync(outputPath)) {
      console.log('Skipping (already exists):', outputPath);
      continue;
    }
    console.log('Creating preview for:', file);
    try {
      await makePreview(inputPath, outputPath);
      console.log('Done:', outputPath);
    } catch (err) {
      console.error('Failed for', file, ':', err.message);
    }
  }
})(); 