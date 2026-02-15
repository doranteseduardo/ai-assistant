/**
 * Vision / Image Processing Utilities
 * Convert images to base64 for GLM-4.6V-Flash vision
 */

import { readFileSync } from 'fs';
import logger from './logger.js';

// Try to load sharp, but make it optional
let sharp: any = null;
try {
  sharp = (await import('sharp')).default;
} catch (error) {
  logger.warn('Sharp module not available - image processing will use basic base64 encoding only');
}

export class ImageProcessor {
  /**
   * Convert image file to base64
   */
  async imageToBase64(imagePath: string, maxSize: number = 1568): Promise<string> {
    try {
      if (sharp) {
        // Use sharp for optimized processing if available
        const buffer = await sharp(imagePath)
          .resize(maxSize, maxSize, {
            fit: 'inside',
            withoutEnlargement: true,
          })
          .jpeg({ quality: 85 })
          .toBuffer();

        return buffer.toString('base64');
      } else {
        // Fallback: basic base64 encoding without optimization
        logger.warn('Using basic base64 encoding (sharp not available)');
        const buffer = readFileSync(imagePath);
        return buffer.toString('base64');
      }
    } catch (error: any) {
      logger.error(`Failed to process image: ${imagePath}`, error);
      throw new Error(`Image processing failed: ${error.message}`);
    }
  }

  /**
   * Get image dimensions
   */
  async getImageInfo(imagePath: string): Promise<{ width: number; height: number; format: string }> {
    try {
      if (sharp) {
        const metadata = await sharp(imagePath).metadata();
        return {
          width: metadata.width || 0,
          height: metadata.height || 0,
          format: metadata.format || 'unknown',
        };
      } else {
        // Can't get info without sharp
        return {
          width: 0,
          height: 0,
          format: 'unknown',
        };
      }
    } catch (error: any) {
      logger.error(`Failed to get image info: ${imagePath}`, error);
      throw new Error(`Failed to get image info: ${error.message}`);
    }
  }

  /**
   * Buffer to base64
   */
  bufferToBase64(buffer: Buffer): string {
    return buffer.toString('base64');
  }

  /**
   * Check if sharp is available
   */
  isSharpAvailable(): boolean {
    return sharp !== null;
  }
}
