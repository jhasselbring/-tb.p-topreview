# topreview

Create preview versions of mp4 files in a directory using ffmpeg.

## Usage

```sh
npx topreview <directory>
```

- Scans the directory for .mp4 files
- Creates a preview for each: 1080p, 5 fps, medium bitrate
- Output: `preview-<originalname>.mp4`
- Original files are not deleted or modified

## Requirements
- ffmpeg must be installed and available in your PATH 