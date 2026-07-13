import mongoose, { Schema, Document } from "mongoose";

export interface IReviewSub {
  id: string;
  userId: string;
  username: string;
  rating: number;
  comment: string;
  createdAt: Date;
}

const ReviewSubSchema = new Schema({
  id: { type: String, required: true },
  userId: { type: String, required: true },
  username: { type: String, required: true },
  rating: { type: Number, required: true, min: 1, max: 5 },
  comment: { type: String, required: true },
  createdAt: { type: Date, default: Date.now }
});

export interface ISong extends Document {
  title: string;
  artist: string;
  album: string;
  genre: string;
  duration: number;
  audioUrl: string;
  coverUrl: string;
  image: string; // compatibility field
  lyrics: string;
  likesCount: number;
  averageRating: number;
  reviews: IReviewSub[];
  createdAt: Date;
}

const SongSchema: Schema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    artist: { type: String, required: true, trim: true },
    album: { type: String, required: true, trim: true },
    genre: { type: String, required: true, trim: true },
    duration: { type: Number, required: true }, // in seconds
    audioUrl: { type: String, required: true },
    coverUrl: { type: String, required: true },
    image: { type: String }, // compatibility field
    lyrics: { type: String, default: "" },
    likesCount: { type: Number, default: 0 },
    averageRating: { type: Number, default: 0 },
    reviews: [ReviewSubSchema]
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

// Synchronize coverUrl and image before saving
SongSchema.pre("save", function (this: any, next: any) {
  const song = this;
  if (song.coverUrl && !song.image) {
    song.image = song.coverUrl;
  }
  
  // Calculate average rating automatically
  if (song.reviews && song.reviews.length > 0) {
    const total = song.reviews.reduce((sum: number, r: any) => sum + r.rating, 0);
    song.averageRating = parseFloat((total / song.reviews.length).toFixed(1));
  } else {
    song.averageRating = 0;
  }
  next();
});

export const SongModel = mongoose.model<ISong>("Song", SongSchema);
export default SongModel;
