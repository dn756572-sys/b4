class UpdateProfileUseCase {
  constructor(userRepository, profileRepository) {
    this._userRepository = userRepository;
    this._profileRepository = profileRepository;
  }

  async execute(userId, profileData) {
    // Check if user exists
    const user = await this._userRepository.findById(userId);
    if (!user) {
      throw new Error('User not found');
    }

    // Update user basic info
    if (profileData.firstName || profileData.lastName || profileData.phoneNumber) {
      user.updateProfile(profileData);
      await this._userRepository.update(user);
    }

    // Handle profile-specific data
    let profile = await this._profileRepository.findByUserId(userId);
    
    if (profileData.dateOfBirth || profileData.avatarUrl || profileData.preferences) {
      if (!profile) {
        // Create new profile
        const Profile = require('../../domain/entities/profile-entity');
        profile = new Profile({
          profileId: require('crypto').randomUUID(),
          userId,
          ...profileData
        });
        await this._profileRepository.save(profile);
      } else {
        // Update existing profile
        profile.updateProfile(profileData);
        await this._profileRepository.update(profile);
      }
    }

    // Return updated user data
    const updatedUser = await this._userRepository.findById(userId);
    const updatedProfile = await this._profileRepository.findByUserId(userId);

    return {
      user: updatedUser.toJSON(),
      profile: updatedProfile ? updatedProfile.toJSON() : null
    };
  }
}

module.exports = UpdateProfileUseCase;