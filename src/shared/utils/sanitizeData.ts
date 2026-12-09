import { type IUser } from '../../modules/users/user.model';

export const sanitizeUser = (user: IUser) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  phone: user.phone,
  role: user.role,
  ...(user.profileImage && { profileImage: user.profileImage })
});
