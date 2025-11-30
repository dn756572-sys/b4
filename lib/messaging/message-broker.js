import amqp from 'amqplib';
import { logger } from '../logging/logger.js';
import { EventMessage } from './event-types.js';

class MessageBroker {
  constructor() {
    this.connection = null;
    this.channel = null;
    this.isConnected = false;
    this.exchangeName = 'food_ordering_events';
    this.queues = new Map();
  }

  async connect() {
    try {
      const rabbitmqUrl = process.env.RABBITMQ_URL || 'amqp://localhost:5672';
      this.connection = await amqp.connect(rabbitmqUrl);
      this.channel = await this.connection.createChannel();
      
      // Assert exchange
      await this.channel.assertExchange(this.exchangeName, 'topic', {
        durable: true
      });

      this.isConnected = true;
      logger.info('Message broker connected successfully');

      // Handle connection close
      this.connection.on('close', () => {
        this.isConnected = false;
        logger.warn('Message broker connection closed');
      });

      // Handle errors
      this.connection.on('error', (error) => {
        logger.error('Message broker connection error:', error);
      });

    } catch (error) {
      logger.error('Failed to connect to message broker:', error);
      throw error;
    }
  }

  async publish(eventType, payload, routingKey = '', metadata = {}) {
    if (!this.isConnected || !this.channel) {
      await this.connect();
    }

    try {
      const eventMessage = new EventMessage(eventType, payload, metadata);
      const messageBuffer = Buffer.from(JSON.stringify(eventMessage));

      this.channel.publish(
        this.exchangeName,
        routingKey || eventType,
        messageBuffer,
        { persistent: true }
      );

      logger.debug('Event published:', { eventType, routingKey });
    } catch (error) {
      logger.error('Failed to publish event:', error);
      throw error;
    }
  }

  async subscribe(queueName, routingKey, handler) {
    if (!this.isConnected || !this.channel) {
      await this.connect();
    }

    try {
      // Assert queue
      const { queue } = await this.channel.assertQueue(queueName, {
        durable: true,
        arguments: {
          'x-dead-letter-exchange': `${this.exchangeName}.dlx`
        }
      });

      // Bind queue to exchange with routing key
      await this.channel.bindQueue(queue, this.exchangeName, routingKey);

      // Store queue info
      this.queues.set(queue, { routingKey, handler });

      // Consume messages
      await this.channel.consume(queue, async (message) => {
        if (message !== null) {
          try {
            const content = JSON.parse(message.content.toString());
            await handler(content);
            this.channel.ack(message);
          } catch (error) {
            logger.error('Error processing message:', error);
            // Negative acknowledgement - message goes to DLX
            this.channel.nack(message, false, false);
          }
        }
      });

      logger.info(`Subscribed to queue: ${queue} with routing key: ${routingKey}`);
    } catch (error) {
      logger.error('Failed to subscribe to queue:', error);
      throw error;
    }
  }

  async close() {
    if (this.channel) {
      await this.channel.close();
    }
    if (this.connection) {
      await this.connection.close();
    }
    this.isConnected = false;
    logger.info('Message broker connection closed');
  }
}

export const messageBroker = new MessageBroker();