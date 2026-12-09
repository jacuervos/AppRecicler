import {OrderHistoryItem} from './order.types';

export type RootStackParamList = {
  InitView: undefined;
  Register: undefined;
  Tab: undefined;
  Account: undefined;
  ChangePassword: {email: string};
  ForgotPassword: undefined;
  ResetPassword: {email: string; token: string};
  OrderDetail: {order: OrderHistoryItem};
};
