class ProfileRepository {
  constructor(db) {
    this._db = db;
    this._Profile = db.models.UserProfile;
  }

  async findByUserId(userId) {
    try {
      const profileModel = await this._Profile.findOne({ 
        where: { UserId: userId } 
      });
      
      if (!profileModel) return null;

      const ProfileEntity = require('../../../domain/entities/profile-entity');
      return new ProfileEntity(profileModel.toJSON());
    } catch (error) {
      throw new Error(`Failed to find profile by user ID: ${error.message}`);
    }
  }

  async findById(profileId) {
    try {
      const profileModel = await this._Profile.findByPk(profileId);
      if (!profileModel) return null;

      const ProfileEntity = require('../../../domain/entities/profile-entity');
      return new ProfileEntity(profileModel.toJSON());
    } catch (error) {
      throw new Error(`Failed to find profile by ID: ${error.message}`);
    }
  }

  async save(profileEntity) {
    try {
      const profileData = profileEntity.toJSON();
      
      const [profileModel, created] = await this._Profile.upsert({
        ProfileId: profileData.profileId,
        UserId: profileData.userId,
        DateOfBirth: profileData.dateOfBirth,
        AvatarUrl: profileData.avatarUrl,
        Preferences: profileData.preferences,
        CreatedAt: profileData.createdAt,
        UpdatedAt: profileData.updatedAt
      });

      return new (require('../../../domain/entities/profile-entity'))(profileModel.toJSON());
    } catch (error) {
      throw new Error(`Failed to save profile: ${error.message}`);
    }
  }

  async update(profileEntity) {
    try {
      const profileData = profileEntity.toJSON();
      
      const [affectedCount] = await this._Profile.update({
        DateOfBirth: profileData.dateOfBirth,
        AvatarUrl: profileData.avatarUrl,
        Preferences: profileData.preferences,
        UpdatedAt: profileData.updatedAt
      }, {
        where: { ProfileId: profileData.profileId }
      });

      if (affectedCount === 0) {
        throw new Error('Profile not found for update');
      }

      return profileEntity;
    } catch (error) {
      throw new Error(`Failed to update profile: ${error.message}`);
    }
  }

  async delete(profileId) {
    try {
      const affectedCount = await this._Profile.destroy({
        where: { ProfileId: profileId }
      });

      return affectedCount > 0;
    } catch (error) {
      throw new Error(`Failed to delete profile: ${error.message}`);
    }
  }
}

module.exports = ProfileRepository;