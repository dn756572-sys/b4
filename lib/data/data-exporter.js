const { Parser } = require('json2csv');
const ExcelJS = require('exceljs');
const { AppError } = require('../errors/app-error');

class DataExporter {
  async exportToCSV(data, fields, options = {}) {
    try {
      const parser = new Parser({
        fields,
        delimiter: options.delimiter || ',',
        quote: options.quote || '"',
        excelStrings: options.excelStrings || false
      });

      const csv = parser.parse(data);
      return csv;
    } catch (error) {
      throw new AppError('Failed to export data to CSV', 500);
    }
  }

  async exportToExcel(data, worksheetConfig, options = {}) {
    try {
      const workbook = new ExcelJS.Workbook();
      const worksheet = workbook.addWorksheet(worksheetConfig.name || 'Sheet1');

      // Add headers
      worksheet.columns = worksheetConfig.columns;

      // Add data
      data.forEach(item => {
        worksheet.addRow(item);
      });

      // Apply styling
      if (worksheetConfig.style) {
        this.applyWorksheetStyle(worksheet, worksheetConfig.style);
      }

      // Generate buffer
      const buffer = await workbook.xlsx.writeBuffer();
      return buffer;
    } catch (error) {
      throw new AppError('Failed to export data to Excel', 500);
    }
  }

  async exportToJSON(data, options = {}) {
    try {
      const jsonData = {
        metadata: {
          exportedAt: new Date().toISOString(),
          totalRecords: data.length,
          format: 'json'
        },
        data
      };

      return JSON.stringify(jsonData, null, options.pretty ? 2 : 0);
    } catch (error) {
      throw new AppError('Failed to export data to JSON', 500);
    }
  }

  applyWorksheetStyle(worksheet, style) {
    if (style.header) {
      const headerRow = worksheet.getRow(1);
      headerRow.font = { bold: true, color: { argb: 'FFFFFFFF' } };
      headerRow.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FF0070C0' }
      };
    }

    if (style.autoFilter) {
      worksheet.autoFilter = {
        from: { row: 1, column: 1 },
        to: { row: worksheet.rowCount, column: worksheet.columnCount }
      };
    }

    if (style.freezeColumns) {
      worksheet.views = [
        { state: 'frozen', xSplit: style.freezeColumns, ySplit: 1 }
      ];
    }
  }

  async generateSalesReport(orders, period) {
    const report = {
      period,
      generatedAt: new Date().toISOString(),
      summary: {
        totalOrders: orders.length,
        totalRevenue: 0,
        averageOrderValue: 0,
        popularProducts: []
      },
      dailyBreakdown: {},
      categoryBreakdown: {}
    };

    // Calculate metrics
    orders.forEach(order => {
      report.summary.totalRevenue += order.totalAmount;

      // Daily breakdown
      const date = order.createdAt.toISOString().split('T')[0];
      if (!report.dailyBreakdown[date]) {
        report.dailyBreakdown[date] = {
          orders: 0,
          revenue: 0
        };
      }
      report.dailyBreakdown[date].orders++;
      report.dailyBreakdown[date].revenue += order.totalAmount;

      // Category breakdown
      order.items.forEach(item => {
        if (!report.categoryBreakdown[item.category]) {
          report.categoryBreakdown[item.category] = {
            quantity: 0,
            revenue: 0
          };
        }
        report.categoryBreakdown[item.category].quantity += item.quantity;
        report.categoryBreakdown[item.category].revenue += item.total;
      });
    });

    report.summary.averageOrderValue = report.summary.totalRevenue / report.summary.totalOrders;

    // Find popular products
    const productSales = {};
    orders.forEach(order => {
      order.items.forEach(item => {
        if (!productSales[item.productId]) {
          productSales[item.productId] = {
            name: item.name,
            quantity: 0,
            revenue: 0
          };
        }
        productSales[item.productId].quantity += item.quantity;
        productSales[item.productId].revenue += item.total;
      });
    });

    report.summary.popularProducts = Object.values(productSales)
      .sort((a, b) => b.quantity - a.quantity)
      .slice(0, 10);

    return report;
  }
}

module.exports = DataExporter;