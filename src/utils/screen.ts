/**
 * Screen Capture Utility
 * Captures screenshots for AI vision analysis using native OS commands
 * Works in standalone executables without external dependencies!
 */

import { exec } from 'child_process';
import { promisify } from 'util';
import { readFileSync, unlinkSync, existsSync } from 'fs';
import { tmpdir } from 'os';
import path from 'path';
import { ImageProcessor } from './vision.js';
import logger from './logger.js';

const execAsync = promisify(exec);

export class ScreenCapture {
  private imageProcessor: ImageProcessor;
  private platform: string;

  constructor() {
    this.imageProcessor = new ImageProcessor();
    this.platform = process.platform;
  }

  /**
   * Check if screenshot capability is available for current platform
   */
  isAvailable(): boolean {
    // All major platforms supported with native commands
    return ['darwin', 'linux', 'win32'].includes(this.platform);
  }

  /**
   * Capture current screen as base64
   */
  async captureScreen(display: number = 0): Promise<string> {
    try {
      logger.info('Capturing screenshot using native OS commands...');

      const imgBuffer = await this.captureScreenNative(display);
      const base64 = this.imageProcessor.bufferToBase64(imgBuffer);

      logger.info('Screenshot captured successfully');
      return base64;
    } catch (error: any) {
      logger.error('Failed to capture screenshot:', error);
      throw new Error(`Screenshot capture failed: ${error.message}`);
    }
  }

  /**
   * Capture screenshot using native OS commands
   */
  private async captureScreenNative(display: number = 0): Promise<Buffer> {
    const tmpFile = path.join(tmpdir(), `screenshot-${Date.now()}-${Math.random().toString(36).substring(7)}.png`);

    try {
      if (this.platform === 'darwin') {
        // macOS: screencapture command (built-in)
        // -x = no sound, -D = display number
        const displayArg = display > 0 ? `-D ${display + 1}` : '';
        await execAsync(`screencapture -x ${displayArg} "${tmpFile}"`);
      } else if (this.platform === 'linux') {
        // Linux: Try multiple screenshot tools (in order of preference)
        try {
          // Try scrot first (most common)
          await execAsync(`scrot "${tmpFile}"`);
        } catch {
          try {
            // Try import (ImageMagick)
            await execAsync(`import -window root "${tmpFile}"`);
          } catch {
            try {
              // Try gnome-screenshot
              await execAsync(`gnome-screenshot -f "${tmpFile}"`);
            } catch {
              throw new Error('No screenshot tool found. Install: scrot, imagemagick, or gnome-screenshot');
            }
          }
        }
      } else if (this.platform === 'win32') {
        // Windows: PowerShell screenshot using .NET classes
        const psScript = `
          Add-Type -AssemblyName System.Windows.Forms,System.Drawing
          $screens = [Windows.Forms.Screen]::AllScreens
          $screen = $screens[${display}]
          $bitmap = New-Object Drawing.Bitmap $screen.Bounds.Width, $screen.Bounds.Height
          $graphics = [Drawing.Graphics]::FromImage($bitmap)
          $graphics.CopyFromScreen($screen.Bounds.Left, $screen.Bounds.Top, 0, 0, $bitmap.Size)
          $bitmap.Save('${tmpFile.replace(/\\/g, '\\\\')}')
          $bitmap.Dispose()
          $graphics.Dispose()
        `.replace(/\n/g, '; ');

        await execAsync(`powershell -Command "${psScript}"`);
      } else {
        throw new Error(`Unsupported platform: ${this.platform}`);
      }

      // Verify file was created
      if (!existsSync(tmpFile)) {
        throw new Error('Screenshot file was not created');
      }

      // Read the file
      const buffer = readFileSync(tmpFile);

      // Clean up temp file
      unlinkSync(tmpFile);

      return buffer;
    } catch (error) {
      // Clean up temp file if it exists
      if (existsSync(tmpFile)) {
        try {
          unlinkSync(tmpFile);
        } catch {}
      }
      throw error;
    }
  }

  /**
   * List available displays
   */
  async listDisplays(): Promise<number> {
    try {
      if (this.platform === 'darwin') {
        // macOS: Use system_profiler to count displays
        const { stdout } = await execAsync('system_profiler SPDisplaysDataType | grep -c "Resolution:"');
        const count = parseInt(stdout.trim()) || 1;
        logger.info(`Found ${count} display(s)`);
        return count;
      } else if (this.platform === 'linux') {
        // Linux: Use xrandr
        try {
          const { stdout } = await execAsync('xrandr --listmonitors | grep -c "^ "');
          const count = parseInt(stdout.trim()) || 1;
          logger.info(`Found ${count} display(s)`);
          return count;
        } catch {
          return 1; // Default to 1 if xrandr not available
        }
      } else if (this.platform === 'win32') {
        // Windows: PowerShell to count screens
        const { stdout } = await execAsync('powershell -Command "[Windows.Forms.Screen]::AllScreens.Count"');
        const count = parseInt(stdout.trim()) || 1;
        logger.info(`Found ${count} display(s)`);
        return count;
      }

      return 1; // Default
    } catch (error: any) {
      logger.error('Failed to list displays:', error);
      return 1; // Default to 1 display
    }
  }

  /**
   * Capture and resize for optimal LLM processing
   */
  async captureForAI(maxSize: number = 1568): Promise<string> {
    try {
      const imgBuffer = await this.captureScreenNative();

      // Try to use sharp for optimization
      try {
        const sharp = (await import('sharp')).default;
        const optimized = await sharp(imgBuffer)
          .resize(maxSize, maxSize, {
            fit: 'inside',
            withoutEnlargement: true,
          })
          .jpeg({ quality: 85 })
          .toBuffer();

        logger.info(`Screenshot optimized to max ${maxSize}px with sharp`);
        return optimized.toString('base64');
      } catch (sharpError) {
        // Fallback to basic base64 if sharp not available
        logger.warn('Sharp not available, using basic encoding (image may be large)');
        return imgBuffer.toString('base64');
      }
    } catch (error: any) {
      logger.error('Failed to capture and process screenshot:', error);
      throw error;
    }
  }

  /**
   * Get platform-specific screenshot tool info
   */
  getScreenshotInfo(): { platform: string; tool: string; available: boolean } {
    const info = {
      platform: this.platform,
      tool: '',
      available: this.isAvailable(),
    };

    if (this.platform === 'darwin') {
      info.tool = 'screencapture (built-in)';
    } else if (this.platform === 'linux') {
      info.tool = 'scrot/imagemagick/gnome-screenshot';
    } else if (this.platform === 'win32') {
      info.tool = 'PowerShell .NET';
    }

    return info;
  }
}
