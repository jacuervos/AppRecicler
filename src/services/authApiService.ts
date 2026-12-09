import axios, { AxiosInstance, AxiosResponse } from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  ChangePasswordCredentials,
  ForgotPasswordRequest,
  ForgotPasswordResponse,
  LoginCredentials,
  LoginResponse,
  RegisterCredentials,
  RegisterResponse,
  UserInfoResponse,
} from '../types/auth.types';

class AuthApiService {
  private api: AxiosInstance;
  private baseURL: string;

  constructor() {
    this.baseURL = 'https://ms-auth-eha5d8bchthmdtd7.canadacentral-01.azurewebsites.net/api';

    this.api = axios.create({
      baseURL: this.baseURL,
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      timeout: 30000,
    });

    // Interceptor to add token to requests
    this.api.interceptors.request.use(
      async config => {
        // NO agregar token en login
        if (config.url?.includes('/login')) {
          console.log('Login request - skipping token');
          return config;
        }

        const token = await AsyncStorage.getItem('access_token');
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      error => {
        return Promise.reject(error);
      },
    );

    // Interceptor to handle responses and errors
    this.api.interceptors.response.use(
      response => response,
      async error => {
        if (error.response?.status === 401) {
          // Token expired or invalid, clear storage
          await AsyncStorage.multiRemove(['access_token', 'user_info']);
        }
        return Promise.reject(error);
      },
    );
  }

  /**
   * Register user with diferents params
   * @param credentials - Email, password, name, phone, identification, typeIdentification
   * @returns Register response with info user
   */
  async register(credentials: RegisterCredentials): Promise<RegisterResponse> {
    try {
      const formData = new FormData();
      formData.append('name', credentials.name);
      formData.append('phone', credentials.phone);
      formData.append('identification', credentials.identification);
      formData.append('type_identification', credentials.type_identification);
      formData.append('email', credentials.email.toLowerCase());
      formData.append('password', credentials.password);
      formData.append(
        'password_confirmation',
        credentials.password_confirmation,
      );
      formData.append('images', {
        uri: credentials.images,
        type: 'image/png',
        name: `image_${credentials.name.replace(/\s+/g, '_')}_${
          credentials.identification
        }.png`,
      });
      formData.append('identification_document', {
        uri: credentials.identification_document,
        type: 'application/pdf',
        name: `identificacion_${credentials.name.replace(/\s+/g, '_')}_${
          credentials.identification
        }.pdf`,
      });
      formData.append('driving_license_document', {
        uri: credentials.driving_license_document,
        type: 'application/pdf',
        name: `licencia_${credentials.name.replace(/\s+/g, '_')}_${
          credentials.identification
        }.pdf`,
      });
      const response: AxiosResponse<RegisterResponse> = await this.api.post(
        '/register_controller',
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        },
      );
      return response.data;
    } catch (error: any) {
      throw this.handleError(error);
    }
  }

  /**
   * Login user with email and password
   * @param credentials - Email and password
   * @returns Login response with token and role
   */
  async login(credentials: LoginCredentials): Promise<LoginResponse> {
    try {
      console.log('=== LOGIN DEBUG ===');
      console.log('Base URL:', this.baseURL);
      console.log('Full URL:', `${this.baseURL}/login`);
      console.log('Credentials:', {
        email: credentials.email.toLowerCase(),
        password: credentials.password,
      });

      const response: AxiosResponse<LoginResponse> = await this.api.post(
        '/login',
        {
          email: credentials.email.toLowerCase(),
          password: credentials.password,
        },
      );

      console.log('Response status:', response.status);
      console.log('Response data:', response.data);

      // Save token to AsyncStorage only for Recolector role
      if (response.data.success && response.data.data?.access_token) {
        const roleName = response.data.data.rol?.trim().toLowerCase();
        if (roleName && roleName !== 'recolector') {
          await AsyncStorage.multiRemove(['access_token', 'user_info']);
          throw new Error(
            'Acceso denegado. Solo los usuarios con rol Recolector pueden iniciar sesión.',
          );
        }

        await AsyncStorage.setItem(
          'access_token',
          response.data.data.access_token,
        );
        console.log('Token guardado exitosamente');
      }

      return response.data;
    } catch (error: any) {
      console.error('=== LOGIN ERROR ===');
      console.error('Error status:', error.response?.status);
      console.error('Error data:', error.response?.data);
      console.error('Request URL:', error.config?.url);
      console.error('Request headers:', error.config?.headers);
      throw this.handleError(error);
    }
  }

  async updateFirebaseToken(firebaseToken: string): Promise<void> {
    try {
      await this.api.post('/firebase-token', {
        firebase_token: firebaseToken,
      });
    } catch (error) {
      console.error('Update firebase token error:', error);
      throw this.handleError(error);
    }
  }

  /**
   * Get current user information
   * @returns User information
   */
  async getUserInfo(): Promise<UserInfoResponse> {
    try {
      const response: AxiosResponse<UserInfoResponse> = await this.api.get(
        '/auth_me',
      );

      // Save user info to AsyncStorage
      if (response.data.success && response.data.data) {
        await AsyncStorage.setItem(
          'user_info',
          JSON.stringify(response.data.data),
        );
      }

      return response.data;
    } catch (error) {
      console.error('Get user info error:', error);
      throw this.handleError(error);
    }
  }

  /**
   * Logout user - clear tokens and data
   */
  async logout(): Promise<void> {
    try {
      await AsyncStorage.multiRemove(['access_token', 'user_info']);
    } catch (error) {
      console.error('Logout error:', error);
      throw this.handleError(error);
    }
  }

  /**
   * Check if user has valid token
   * @returns boolean indicating if user is authenticated
   */
  async isAuthenticated(): Promise<boolean> {
    try {
      const token = await AsyncStorage.getItem('access_token');
      return !!token;
    } catch (error) {
      console.error('Check authentication error:', error);
      return false;
    }
  }

  /**
   * Get stored token
   * @returns stored access token or null
   */
  async getStoredToken(): Promise<string | null> {
    try {
      return await AsyncStorage.getItem('access_token');
    } catch (error) {
      console.error('Get stored token error:', error);
      return null;
    }
  }

  /**
   * Get stored user info
   * @returns stored user info or null
   */
  async getStoredUserInfo(): Promise<any | null> {
    try {
      const userInfo = await AsyncStorage.getItem('user_info');
      return userInfo ? JSON.parse(userInfo) : null;
    } catch (error) {
      console.error('Get stored user info error:', error);
      return null;
    }
  }

  /**
   * Send forgot password email
   * @returns Response indicating if email was sent
   * @param request
   */
  async forgotPassword(
    request: ForgotPasswordRequest,
  ): Promise<ForgotPasswordResponse> {
    try {
      const response: AxiosResponse<ForgotPasswordResponse> =
        await this.api.post('/send_code', request);
      return response.data;
    } catch (error) {
      console.error('Forgot password error:', error);
      throw this.handleError(error);
    }
  }

  /**
   * Validate Code
   * @param code - Code to validate
   * @returns message string
   */
  async validateCode(code: string): Promise<string> {
    try {
      const response: AxiosResponse<RegisterResponse> = await this.api.post(
        '/validate_code',
        {code: code},
      );
      return response.data?.message;
    } catch (error: any) {
      throw this.handleError(error);
    }
  }

  /**
   * Change Password
   * @param credentials - Email, password, code, password_confirmation
   * @returns message string
   */
  async changePassword(
    credentials: ChangePasswordCredentials,
  ): Promise<string> {
    try {
      const response: AxiosResponse<RegisterResponse> = await this.api.post(
        '/change_password',
        credentials,
      );
      return response.data?.message;
    } catch (error: any) {
      throw this.handleError(error);
    }
  }

  /**
   * Handle API errors
   * @param error - Error from API call
   * @returns formatted error message
   */
  private extractValidationMessages(errorsObject: unknown): string | null {
    if (!errorsObject || typeof errorsObject !== 'object') {
      return null;
    }

    const record = errorsObject as Record<string, unknown>;

    if (typeof record.error === 'string' && record.error.trim().length > 0) {
      return record.error.trim();
    }

    const messages: string[] = [];
    Object.values(record).forEach(value => {
      if (Array.isArray(value)) {
        value.forEach(item => {
          if (typeof item === 'string' && item.trim().length > 0) {
            messages.push(item.trim());
          }
        });
      } else if (typeof value === 'string' && value.trim().length > 0) {
        messages.push(value.trim());
      }
    });

    return messages.length > 0 ? messages.join('\n') : null;
  }

  private handleError(error: any): Error {
    if (error.response) {
      // Server responded with error status
      const responseData = error.response.data;
      const detailedMessage =
        this.extractValidationMessages(responseData?.data) ||
        this.extractValidationMessages(responseData?.errors);

      const message =
        detailedMessage ||
        responseData?.message ||
        `Error ${error.response.status}: ${error.response.statusText}`;
      return new Error(message);
    } else if (error.request) {
      // Request was made but no response received
      return new Error(
        'No se pudo conectar con el servidor. Verifica tu conexión a internet.',
      );
    } else {
      // Something else happened
      return new Error(error.message || 'Ocurrió un error inesperado');
    }
  }
}

// Export singleton instance
export const authApiService = new AuthApiService();
export default authApiService;
