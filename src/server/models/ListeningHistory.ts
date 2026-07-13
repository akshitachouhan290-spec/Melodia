import mongoose, { Schema, Document } from "mongoose";

export interface IListeningHistory extends Document {
  user: mongoose.Types.ObjectId;
  song: mongoose.Types.ObjectId;
  timestamp: Date;
}

const ListeningHistorySchema: Schema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true },
    song: { type: Schema.Types.ObjectId, ref: "Song", required: true },
    timestamp: { type: Date, default: Date.now }
  },
  {
    timestamps: false,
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

export const ListeningHistoryModel = mongoose.model<IListeningHistory>("ListeningHistory", ListeningHistorySchema);
export default ListeningHistoryModel;
