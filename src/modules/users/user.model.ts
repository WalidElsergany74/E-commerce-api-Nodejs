import mongoose, { Schema, type Document, type Types } from 'mongoose';
import { getBaseUrl } from '../../shared/utils/uploads';
import bcrypt from 'bcryptjs';

export interface IAddress {
  _id: Types.ObjectId;
  alias: string;
  details: string;
  phone: string;
  city: string;
  postalCode?: string;
}

export interface IUser extends Document {
  name: string;
  slug?: string;
  email: string;
  phone: string;
  profileImage?: string;
  password: string;
  role: 'user' | 'manager' | 'admin';
  active: boolean;
  createdAt: Date;
  updatedAt: Date;
  changePasswordAt?: Date;
  logoutAt?: Date;
  PasswordResetToken?: string;
  PasswordResetTokenExpire?: Date;
  PasswordResetTokenVerify?: boolean;
  wishlist: Types.ObjectId[];
  addresses: IAddress[];
}

const addressSchema = new Schema<IAddress>(
  {
    alias: {
      type: String,
      trim: true,
      required: [true, 'Address alias is required']
    },
    details: {
      type: String,
      trim: true,
      required: [true, 'Address details are required']
    },
    phone: {
      type: String,
      trim: true,
      required: [true, 'Address phone is required']
    },
    city: {
      type: String,
      trim: true,
      required: [true, 'City is required']
    },
    postalCode: {
      type: String,
      trim: true
    }
  },
  { _id: true }
);

const userSchema = new Schema<IUser>(
  {
    name: {
      type: String,
      trim: true,
      required: [true, 'Name is required'],
      minlength: [3, 'Name must be 3 characters at least'],
      maxlength: [30, 'Name must be equal or less than 30 characters']
    },
    slug: {
      type: String,
      lowercase: true
    },
    email: {
      type: String,
      trim: true,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true
    },
    phone: {
      type: String,
      trim: true,
      required: [true, 'Phone is required'],
      unique: true
    },
    profileImage: {
      type: String
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [8, 'Password must be 8 characters at least'],
      select: false
    },
    role: {
      type: String,
      enum: ['user', 'manager', 'admin'],
      default: 'user'
    },
    active: {
      type: Boolean,
      default: true
    },
    changePasswordAt: {
      type: Date
    },
    logoutAt: {
      type: Date
    },
    PasswordResetToken: {
      type: String,
      select: false
    },
    PasswordResetTokenExpire: {
      type: Date,
      select: false
    },
    PasswordResetTokenVerify: {
      type: Boolean,
      select: false
    },
    wishlist: {
      type: [
        {
          type: Schema.Types.ObjectId,
          ref: 'Product'
        }
      ],
      default: []
    },
    addresses: {
      type: [addressSchema],
      default: []
    }
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret: Record<string, any>) {
        delete ret.password;
        delete ret.PasswordResetToken;
        delete ret.PasswordResetTokenExpire;
        delete ret.PasswordResetTokenVerify;
        delete ret.logoutAt;
        delete ret.changePasswordAt;
        delete ret.__v;
        return ret;
      }
    }
  }
);

const setImageURL = (doc: IUser) => {
  if (doc.profileImage && !doc.profileImage.startsWith('http')) {
    const baseUrl = getBaseUrl();
    const imageUrl = `${baseUrl}/users/${doc.profileImage}`;
    doc.profileImage = imageUrl;
  }
};

userSchema.post('init', (doc: IUser) => {
  setImageURL(doc);
});

userSchema.post('save', (doc: IUser) => {
  setImageURL(doc);
});

userSchema.pre('save', async function () {
  if (!this.isModified('password')) return;
  this.password = await bcrypt.hash(this.password, 12);
});
const UserModel = mongoose.model<IUser>('User', userSchema);

export default UserModel;
