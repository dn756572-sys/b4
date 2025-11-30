export class DateUtils {
  static formatDate(date, format = 'vi-VN') {
    const options = {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    };
    return new Date(date).toLocaleDateString(format, options);
  }

  static formatDateTime(date, format = 'vi-VN') {
    const options = {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    };
    return new Date(date).toLocaleDateString(format, options);
  }

  static addMinutes(date, minutes) {
    return new Date(date.getTime() + minutes * 60000);
  }

  static addHours(date, hours) {
    return new Date(date.getTime() + hours * 3600000);
  }

  static addDays(date, days) {
    return new Date(date.getTime() + days * 86400000);
  }

  static isAfter(date, compareDate) {
    return new Date(date) > new Date(compareDate);
  }

  static isBefore(date, compareDate) {
    return new Date(date) < new Date(compareDate);
  }

  static getCurrentTimestamp() {
    return new Date().toISOString();
  }

  static getStartOfDay(date = new Date()) {
    const d = new Date(date);
    d.setHours(0, 0, 0, 0);
    return d;
  }

  static getEndOfDay(date = new Date()) {
    const d = new Date(date);
    d.setHours(23, 59, 59, 999);
    return d;
  }

  static calculateEstimatedDelivery(preparationTime = 30) {
    return this.addMinutes(new Date(), preparationTime + 15); // +15 minutes for delivery
  }
}