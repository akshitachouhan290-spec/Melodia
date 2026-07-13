import mongoose, { Schema, Document } from "mongoose";

export interface IUser extends Document {
  username: string;
  email: string;
  passwordHash: string; // bcrypt hash
  displayName: string;
  avatarUrl: string;
  avatar: string; // compatibility field
  favoriteGenre: string;
  playbackQuality: "high" | "medium" | "low";
  theme: "dark" | "light";
  role: "admin" | "user";
  likedSongIds: string[];
  likedSongs: string[]; // compatibility field
  playlists: mongoose.Types.ObjectId[];
  history: {
    songId: string;
    playedAt: Date;
  }[];
  createdAt: Date;
}

const UserSchema: Schema = new Schema(
  {
    username: { type: String, required: true, unique: true, trim: true, lowercase: true },
    email: { type: String, required: true, unique: true, trim: true, lowercase: true },
    passwordHash: { type: String, required: true },
    displayName: { type: String, required: true },
    avatarUrl: { type: String, required: true },
    avatar: { type: String },
    favoriteGenre: { type: String, default: "None" },
    playbackQuality: { type: String, enum: ["high", "medium", "low"], default: "high" },
    theme: { type: String, enum: ["dark", "light"], default: "dark" },
    role: { type: String, enum: ["admin", "user"], default: "user" },
    likedSongIds: { type: [String], default: [] },
    likedSongs: { type: [String], default: [] },
    playlists: [{ type: Schema.Types.ObjectId, ref: "Playlist" }],
    history: [
      {
        songId: { type: String, required: true },
        playedAt: { type: Date, default: Date.now }
      }
    ]
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: (doc: any, ret: any) => {
        ret.id = ret._id?.toString();
        delete ret._id;
        delete ret.__v;
        delete ret.passwordHash; // Don't leak passwords!
        return ret;
      }
    }
  }
);

// Synchronize avatar and likedSongs to ensure both naming patterns work
UserSchema.pre("save", function (this: any, next: any) {
  const user = this;
  if (user.avatarUrl && !user.avatar) {
    user.avatar = user.avatarUrl;
  }
  if (user.likedSongIds && (!user.likedSongs || user.likedSongs.length === 0)) {
    user.likedSongs = user.likedSongIds;
  }
  next();
});

export const UserModel = mongoose.model<IUser>("User", UserSchema);
export default UserModel;
