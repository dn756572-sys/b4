const { AppError } = require('../errors/app-error');
const { logger } = require('../logging/logger');

class DataImporter {
  constructor(productRepository, categoryRepository) {
    this.productRepository = productRepository;
    this.categoryRepository = categoryRepository;
  }

  async importProductsFromCSV(csvData, options = {}) {
    const { 
      updateExisting = false, 
      categoryMap = {},
      defaultCategory = null 
    } = options;

    try {
      const lines = csvData.split('\n').filter(line => line.trim());
      const headers = lines[0].split(',').map(h => h.trim().toLowerCase());
      
      let imported = 0;
      let updated = 0;
      let errors = [];

      for (let i = 1; i < lines.length; i++) {
        try {
          const values = this.parseCSVLine(lines[i]);
          const productData = this.mapCSVToProduct(headers, values, categoryMap, defaultCategory);
          
          // Validate required fields
          if (!productData.name || !productData.price) {
            errors.push(`Row ${i}: Missing required fields (name, price)`);
            continue;
          }

          // Check if product exists
          const existingProduct = await this.productRepository.findBySKU(productData.sku);
          
          if (existingProduct && updateExisting) {
            // Update existing product
            await this.productRepository.update(existingProduct.id, productData);
            updated++;
          } else if (!existingProduct) {
            // Create new product
            await this.productRepository.save(productData);
            imported++;
          }

        } catch (error) {
          errors.push(`Row ${i}: ${error.message}`);
        }
      }

      return {
        imported,
        updated,
        errors,
        totalProcessed: imported + updated
      };

    } catch (error) {
      logger.error('CSV import failed:', error);
      throw new AppError('Failed to import products from CSV', 500);
    }
  }

  async importCategoriesFromJSON(jsonData, options = {}) {
    try {
      const categories = JSON.parse(jsonData);
      let imported = 0;
      let errors = [];

      for (const categoryData of categories) {
        try {
          await this.categoryRepository.save(categoryData);
          imported++;
        } catch (error) {
          errors.push(`Category ${categoryData.name}: ${error.message}`);
        }
      }

      return { imported, errors };

    } catch (error) {
      logger.error('JSON import failed:', error);
      throw new AppError('Failed to import categories from JSON', 500);
    }
  }

  parseCSVLine(line) {
    const values = [];
    let current = '';
    let inQuotes = false;

    for (let i = 0; i < line.length; i++) {
      const char = line[i];
      
      if (char === '"') {
        inQuotes = !inQuotes;
      } else if (char === ',' && !inQuotes) {
        values.push(current.trim());
        current = '';
      } else {
        current += char;
      }
    }
    
    values.push(current.trim());
    return values;
  }

  mapCSVToProduct(headers, values, categoryMap, defaultCategory) {
    const product = {};
    
    headers.forEach((header, index) => {
      if (index < values.length) {
        const value = values[index];
        
        switch (header) {
          case 'name':
            product.name = value;
            break;
          case 'description':
            product.description = value;
            break;
          case 'price':
            product.price = parseFloat(value) || 0;
            break;
          case 'original_price':
            product.originalPrice = parseFloat(value) || null;
            break;
          case 'category':
            product.categoryId = categoryMap[value] || defaultCategory;
            break;
          case 'sku':
            product.sku = value || this.generateSKU();
            break;
          case 'stock':
            product.stockQuantity = parseInt(value) || 0;
            break;
          case 'images':
            product.images = value.split(';').filter(img => img.trim());
            break;
          case 'tags':
            product.tags = value.split(';').filter(tag => tag.trim());
            break;
          case 'attributes':
            try {
              product.attributes = JSON.parse(value);
            } catch {
              product.attributes = {};
            }
            break;
        }
      }
    });

    return product;
  }

  generateSKU() {
    const timestamp = Date.now().toString(36);
    const random = Math.random().toString(36).substr(2, 5);
    return `SKU-${timestamp}-${random}`.toUpperCase();
  }
}

module.exports = DataImporter;