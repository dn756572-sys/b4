class RegisterUserUseCase {
  constructor(userRepository, userDomainService, passwordEncoder, notificationClient) {
    this._userRepository = userRepository;
    this._userDomainService = userDomainService;
    this._passwordEncoder = passwordEncoder;
    this._notificationClient = notificationClient;
  }

  async execute(registerData) {
    // Validate registration data
    const validationErrors = await this._userDomainService.validateUserRegistration(registerData);
    if (validationErrors.length > 0) {
      throw new Error(`Registration validation failed: ${validationErrors.join(', ')}`);
    }

    // Hash password
    const passwordHash = await this._passwordEncoder.hashPassword(registerData.password);

    // Create user entity
    const User = require('../../domain/entities/user-entity');
    const user = new User({
      ...registerData,
      passwordHash,
      userId: require('crypto').randomUUID()
    });

    // Validate entity
    const entityErrors = user.validate();
    if (entityErrors.length > 0) {
      throw new Error(`User entity validation failed: ${entityErrors.join(', ')}`);
    }

    // Save user
    const savedUser = await this._userRepository.save(user);

    // Create user role
    await this._userRepository.saveUserRole({
      userId: savedUser.userId,
      roleName: 'Customer'
    });

    // Send welcome notification
    try {
      await this._notificationClient.sendWelcomeEmail({
        userId: savedUser.userId,
        email: savedUser.email,
        firstName: savedUser.firstName,
        lastName: savedUser.lastName
      });
    } catch (error) {
      console.error('Failed to send welcome email:', error);
      // Don't fail registration if notification fails
    }

    return savedUser.toJSON();
  }
}

module.exports = RegisterUserUseCase;