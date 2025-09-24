import { OCRResponse, ExtractedReceiptData, ReceiptLineItem } from '../types/receipt';
import { v4 as uuidv4 } from 'uuid';

// Google Vision API configuration
const GOOGLE_VISION_API_KEY = process.env.EXPO_PUBLIC_GOOGLE_VISION_API_KEY || 'your-api-key-here';
const VISION_API_URL = `https://vision.googleapis.com/v1/images:annotate?key=${GOOGLE_VISION_API_KEY}`;

class OCRService {
  async processReceiptImage(imageUri: string): Promise<OCRResponse> {
    try {
      // For development, return mock data
      if (__DEV__ || !GOOGLE_VISION_API_KEY || GOOGLE_VISION_API_KEY === 'your-api-key-here') {
        return this.getMockOCRResponse();
      }

      // Convert image to base64
      const base64Image = await this.convertImageToBase64(imageUri);
      
      // Prepare Vision API request
      const requestBody = {
        requests: [
          {
            image: {
              content: base64Image
            },
            features: [
              {
                type: 'TEXT_DETECTION',
                maxResults: 1
              }
            ]
          }
        ]
      };

      // Call Google Vision API
      const response = await fetch(VISION_API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody)
      });

      if (!response.ok) {
        throw new Error(`Vision API error: ${response.status}`);
      }

      const data = await response.json();
      
      if (data.responses && data.responses[0] && data.responses[0].textAnnotations) {
        const extractedText = data.responses[0].textAnnotations[0].description;
        const extractedData = this.parseReceiptText(extractedText);
        
        return {
          success: true,
          extractedData,
          originalText: extractedText,
          confidence: 0.85 // Vision API doesn't provide overall confidence, estimate based on detection
        };
      } else {
        throw new Error('No text detected in image');
      }
    } catch (error) {
      console.error('OCR processing failed:', error);
      return {
        success: false,
        extractedData: {},
        originalText: '',
        confidence: 0,
        error: error instanceof Error ? error.message : 'Unknown OCR error'
      };
    }
  }

  private async convertImageToBase64(imageUri: string): Promise<string> {
    try {
      const response = await fetch(imageUri);
      const blob = await response.blob();
      
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
          const base64 = (reader.result as string).split(',')[1];
          resolve(base64);
        };
        reader.onerror = reject;
        reader.readAsDataURL(blob);
      });
    } catch (error) {
      throw new Error('Failed to convert image to base64');
    }
  }

  private parseReceiptText(text: string): ExtractedReceiptData {
    const lines = text.split('\n').map(line => line.trim()).filter(line => line.length > 0);
    
    const extractedData: ExtractedReceiptData = {};

    // Extract vendor (usually first meaningful line)
    extractedData.vendor = this.extractVendor(lines);
    
    // Extract total amount
    extractedData.total = this.extractTotal(text);
    
    // Extract date
    extractedData.date = this.extractDate(text);
    
    // Extract line items
    extractedData.lineItems = this.extractLineItems(lines);
    
    // Extract tax and subtotal
    extractedData.taxAmount = this.extractTax(text);
    extractedData.subtotal = this.extractSubtotal(text);

    return extractedData;
  }

  private extractVendor(lines: string[]): string | undefined {
    // Look for vendor name in first few lines, skip obvious non-vendor lines
    const skipPatterns = /^(receipt|invoice|bill|tax|total|subtotal|date|\d+\/\d+|\d+-\d+)/i;
    
    for (const line of lines.slice(0, 5)) {
      if (line.length > 2 && !skipPatterns.test(line) && !/^\d+$/.test(line)) {
        return line;
      }
    }
    
    return undefined;
  }

  private extractTotal(text: string): number | undefined {
    // Look for total patterns
    const totalPatterns = [
      /total[:\s]+\$?(\d+\.?\d*)/i,
      /amount[:\s]+\$?(\d+\.?\d*)/i,
      /\$(\d+\.\d{2})\s*(?:total|amount)?/i,
      /(\d+\.\d{2})\s*(?:total|amount|$)/i
    ];

    for (const pattern of totalPatterns) {
      const match = text.match(pattern);
      if (match) {
        const amount = parseFloat(match[1]);
        if (amount > 0 && amount < 10000) { // Reasonable range
          return amount;
        }
      }
    }

    return undefined;
  }

  private extractDate(text: string): Date | undefined {
    // Common date patterns
    const datePatterns = [
      /(\d{1,2}\/\d{1,2}\/\d{2,4})/,
      /(\d{1,2}-\d{1,2}-\d{2,4})/,
      /(\d{4}-\d{1,2}-\d{1,2})/,
      /(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)\s+\d{1,2},?\s+\d{2,4}/i
    ];

    for (const pattern of datePatterns) {
      const match = text.match(pattern);
      if (match) {
        const date = new Date(match[1]);
        if (!isNaN(date.getTime()) && date.getTime() > new Date('2020-01-01').getTime()) {
          return date;
        }
      }
    }

    return undefined;
  }

  private extractLineItems(lines: string[]): ReceiptLineItem[] {
    const lineItems: ReceiptLineItem[] = [];
    
    // Look for lines with prices
    const pricePattern = /(.+?)\s+\$?(\d+\.?\d*)/;
    
    for (const line of lines) {
      const match = line.match(pricePattern);
      if (match) {
        const description = match[1].trim();
        const price = parseFloat(match[2]);
        
        // Skip obvious non-item lines
        if (!/^(total|subtotal|tax|amount|change)/i.test(description) && price > 0 && price < 1000) {
          lineItems.push({
            id: uuidv4(),
            description,
            totalPrice: price,
            category: this.categorizeLineItem(description),
            quantity: this.extractQuantity(description),
            unitPrice: this.extractQuantity(description) ? price / this.extractQuantity(description) : price,
            allocations: [],
            isAllocated: false
          });
        }
      }
    }

    return lineItems;
  }

  private extractTax(text: string): number | undefined {
    const taxPattern = /tax[:\s]+\$?(\d+\.?\d*)/i;
    const match = text.match(taxPattern);
    return match ? parseFloat(match[1]) : undefined;
  }

  private extractSubtotal(text: string): number | undefined {
    const subtotalPattern = /subtotal[:\s]+\$?(\d+\.?\d*)/i;
    const match = text.match(subtotalPattern);
    return match ? parseFloat(match[1]) : undefined;
  }

  private categorizeLineItem(description: string): string {
    const categoryKeywords = {
      materials: ['nail', 'screw', 'shingle', 'lumber', 'wood', 'metal', 'pipe', 'wire', 'cement', 'concrete'],
      equipment: ['drill', 'saw', 'hammer', 'tool', 'ladder', 'rental'],
      fuel: ['gas', 'fuel', 'diesel', 'gasoline'],
      food: ['lunch', 'coffee', 'sandwich', 'pizza', 'drink', 'water', 'soda']
    };

    const desc = description.toLowerCase();
    
    for (const [category, keywords] of Object.entries(categoryKeywords)) {
      if (keywords.some(keyword => desc.includes(keyword))) {
        return category;
      }
    }
    
    return 'other';
  }

  private extractQuantity(description: string): number {
    // Look for quantity patterns like "5x", "10 ea", "2 pack", etc.
    const quantityPatterns = [
      /(\d+)\s*x\s/i,
      /(\d+)\s*(ea|each|pc|pcs|pieces?|pack|pkg)/i,
      /(\d+)\s*(lb|lbs|pounds?)/i,
      /(\d+)\s*(ft|feet|foot)/i,
      /(\d+)\s*(gal|gallons?)/i,
    ];

    for (const pattern of quantityPatterns) {
      const match = description.match(pattern);
      if (match) {
        const qty = parseInt(match[1]);
        if (qty > 0 && qty <= 100) { // Reasonable quantity range
          return qty;
        }
      }
    }

    return 1; // Default quantity
  }

  // Mock data for development and testing
  private getMockOCRResponse(): OCRResponse {
    const mockResponses = [
      {
        success: true,
        extractedData: {
          vendor: 'Home Depot',
          total: 127.45,
          date: new Date(),
          subtotal: 119.50,
          taxAmount: 7.95,
          lineItems: [
            {
              id: uuidv4(),
              description: 'Roofing Nails 5lb Box',
              quantity: 2,
              unitPrice: 12.50,
              totalPrice: 24.99,
              category: 'materials',
              allocations: [],
              isAllocated: false
            },
            {
              id: uuidv4(),
              description: 'Shingles Bundle 3-Tab',
              quantity: 3,
              unitPrice: 29.99,
              totalPrice: 89.99,
              category: 'materials',
              allocations: [],
              isAllocated: false
            },
            {
              id: uuidv4(),
              description: 'Safety Gloves Pair',
              quantity: 1,
              unitPrice: 4.52,
              totalPrice: 4.52,
              category: 'equipment',
              allocations: [],
              isAllocated: false
            }
          ]
        },
        originalText: `HOME DEPOT
Store #1234
123 Main St
Austin, TX 78701

Date: ${new Date().toLocaleDateString()}

Roofing Nails 5lb    $24.99
Shingles Bundle      $89.99
Safety Gloves        $4.52

Subtotal:           $119.50
Tax:                 $7.95
Total:              $127.45

Thank you for shopping!`,
        confidence: 0.92
      },
      {
        success: true,
        extractedData: {
          vendor: 'Lowes',
          total: 89.67,
          date: new Date(),
          subtotal: 83.99,
          taxAmount: 5.68,
          lineItems: [
            {
              description: 'Drill Bits Set',
              totalPrice: 19.99,
              category: 'equipment'
            },
            {
              description: 'Construction Screws',
              totalPrice: 15.50,
              category: 'materials'
            },
            {
              description: 'Work Boots Size 10',
              totalPrice: 48.50,
              category: 'equipment'
            }
          ]
        },
        originalText: `LOWE'S HOME IMPROVEMENT
Store #0542
456 Oak Ave
Austin, TX 78702

${new Date().toLocaleDateString()}

Drill Bits Set       $19.99
Construction Screws  $15.50
Work Boots Size 10   $48.50

Subtotal:            $83.99
Tax:                 $5.68
Total:               $89.67`,
        confidence: 0.88
      }
    ];

    // Return random mock response
    return mockResponses[Math.floor(Math.random() * mockResponses.length)];
  }
}

export default new OCRService();
