class Profile {
  constructor({ profileId, userId, dateOfBirth, avatarUrl, preferences, createdAt, updatedAt }) {
    this._profileId = profileId;
    this._userId = userId;
    this._dateOfBirth = dateOfBirth;
    this._avatarUrl = avatarUrl;
    this._preferences = preferences ? JSON.parse(preferences) : {};
    this._createdAt = createdAt || new Date();
    this._updatedAt = updatedAt || new Date();
  }

  // Getters
  get profileId() { return this._profileId; }
  get userId() { return this._userId; }
  get dateOfBirth() { return this._dateOfBirth; }
  get avatarUrl() { return this._avatarUrl; }
  get preferences() { return this._preferences; }
  get createdAt() { return this._createdAt; }
  get updatedAt() { return this._updatedAt; }

  // Business logic
  updateProfile({ dateOfBirth, avatarUrl, preferences }) {
    if (dateOfBirth) this._dateOfBirth = dateOfBirth;
    if (avatarUrl) this._avatarUrl = avatarUrl;
    if (preferences) this._preferences = { ...this._preferences, ...preferences };
    this._updatedAt = new Date();
  }

  updateAvatar(newAvatarUrl) {
    this._avatarUrl = newAvatarUrl;
    this._updatedAt = new Date();
  }

  updatePreferences(newPreferences) {
    this._preferences = { ...this._preferences, ...newPreferences };
    this._updatedAt = new Date();
  }

  getAge() {
    if (!this._dateOfBirth) return null;
    const today = new Date();
    const birthDate = new Date(this._dateOfBirth);
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age;
  }

  toJSON() {
    return {
      profileId: this._profileId,
      userId: this._userId,
      dateOfBirth: this._dateOfBirth,
      avatarUrl: this._avatarUrl,
      preferences: this._preferences,
      age: this.getAge(),
      createdAt: this._createdAt,
      updatedAt: this._updatedAt
    };
  }
}

module.exports = Profile;