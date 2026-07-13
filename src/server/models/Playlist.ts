import mongoose, { Schema, Document } from "mongoose";

export interface IPlaylist extends Document {
  name: string;
  title: string; // compatibility field
  description: string;
  coverUrl: string;
  cover: string; // compatibility field
  trackIds: string[]; // string IDs of songs
  songs: string[]; // compatibility field
  userId: string; // owner ID representation
  owner: string; // compatibility field
  isAiGenerated: boolean;
  prompt?: string;
  createdAt: Date;
}

const PlaylistSchema: Schema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    title: { type: String }, // compatibility field
    description: { type: String, default: "" },
    coverUrl: { type: String, required: true },
    cover: { type: String }, // compatibility field
    trackIds: { type: [String], default: [] },
    songs: { type: [String], default: [] }, // compatibility field
    userId: { type: String, required: true },
    owner: { type: String }, // compatibility field
    isAiGenerated: { type: Boolean, default: false },
    prompt: { type: String }
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: (doc: any, ret: any) => {
        ret.id = ret._id?.toString();
        delete ret._id;
        delete ret.__v;
        return ret;
      }
    }
  }
);

// Synchronize properties before save
PlaylistSchema.pre("save", function (this: any, next: any) {
  const playlist = this;
  if (playlist.name && !playlist.title) {
    playlist.title = playlist.name;
  }
  if (playlist.coverUrl && !playlist.cover) {
    playlist.cover = playlist.coverUrl;
  }
  if (playlist.trackIds && (!playlist.songs || playlist.songs.length === 0)) {
    playlist.songs = playlist.trackIds;
  }
  if (playlist.userId && !playlist.owner) {
    playlist.owner = playlist.userId;
  }
  next();
});

export const PlaylistModel = mongoose.model<IPlaylist>("Playlist", PlaylistSchema);
export default PlaylistModel;
