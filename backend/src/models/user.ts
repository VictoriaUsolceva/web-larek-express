import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import UnauthorizedError from '../errors/unauthorized-error';

interface IToken {
  token: string;
}

export interface IUser {
  name: string;
  email: string;
  password: string;
  tokens: IToken[];
}

interface UserModel extends mongoose.Model<IUser> {
  findUserByCredentials: (
    email: string,
    password: string,
  ) => Promise<mongoose.Document<unknown, any, IUser> & IUser>;
}

const userSchema = new mongoose.Schema<IUser, UserModel>({
  name: {
    type: String,
    minlength: 2,
    maxlength: 30,
    required: false,
    default: 'Ё-мое',
  },
  email: {
    type: String,
    required: true,
    unique: true,
  },
  password: {
    type: String,
    minlength: 6,
    required: true,
    select: false,
  },
  tokens: {
    type: [
      {
        token: String,
        _id: false,
      },
    ],
    select: false,
  },
});

userSchema.static(
  'findUserByCredentials',
  function findUserByCredentials(email: string, password: string) {
    return this.findOne({ email })
      .select('+password')
      .then((user) => {
        if (!user) {
          return Promise.reject(
            new UnauthorizedError('Неправильная почта или пароль'),
          );
        }

        return bcrypt.compare(password, user.password).then((matched) => {
          if (!matched) {
            return Promise.reject(
              new UnauthorizedError('Неправильная почта или пароль'),
            );
          }

          return user;
        });
      });
  },
);

export default mongoose.model<IUser, UserModel>('user', userSchema);
