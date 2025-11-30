class ProfileDTO {
  constructor(profile) {
    this.profileId = profile.profileId;
    this.userId = profile.userId;
    this.dateOfBirth = profile.dateOfBirth;
    this.avatarUrl = profile.avatarUrl;
    this.preferences = profile.preferences;
    this.age = profile.age;
    this.createdAt = profile.createdAt;
    this.updatedAt = profile.updatedAt;
  }

  static fromEntity(profileEntity) {
    return new ProfileDTO(profileEntity.toJSON());
  }

  toJSON() {
    return {
      profileId: this.profileId,
      userId: this.userId,
      dateOfBirth: this.dateOfBirth,
      avatarUrl: this.avatarUrl,
      preferences: this.preferences,
      age: this.age,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt
    };
  }
}

module.exports = ProfileDTO;