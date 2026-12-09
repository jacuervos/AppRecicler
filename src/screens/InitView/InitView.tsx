import React, { useEffect, useState } from 'react';
import {Text, View, Image, TouchableOpacity, Alert, ActivityIndicator} from 'react-native';
import {PrincipalTextInput} from '../../components/textInput/PrincipalTextInput.tsx';
import {Formik} from 'formik';
import * as Yup from 'yup';
import {useNavigation} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import InitViewStyles from './styles.tsx';
import {colors} from '../../utils/constants.tsx';
import {PrimaryButton} from '../../components/buttons/PrimaryButton.tsx';
import {useAuth} from '../../hooks/useAuth';
import {openWhatsApp} from '../../functions/WhatsApp';
import LinearGradient from 'react-native-linear-gradient';

type RootStackParamList = {
  Tab: undefined;
  Register: undefined;
  ChangePassword: {email: string};
  ForgotPassword: undefined;
};

const InitView = ({}) => {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const { login, isLoading, error, isAuthenticated, clearError } = useAuth();
  const [isInitializing, setIsInitializing] = useState(true);

  // Verificar si el usuario ya está autenticado al cargar el componente
  useEffect(() => {
    const checkAuthStatus = async () => {
      // Dar un pequeño delay para que se complete la inicialización
      await new Promise(resolve => setTimeout(resolve, 1000));
      if (isAuthenticated) {
        navigation.replace('Tab');
      } else {
        setIsInitializing(false);
      }
    };

    checkAuthStatus();
  }, [isAuthenticated, navigation]);

  const creteSchema = Yup.object().shape({
    email: Yup.string()
      .email('Ingresa un email válido')
      .required('El email es requerido'),
    password: Yup.string()
      .min(6, 'La contraseña debe tener al menos 6 caracteres')
      .required('La contraseña es requerida'),
  });

  const handleLogin = async (values: {email: string; password: string}) => {
    try {
      clearError(); // Limpiar errores previos
      await login(values);
      // Si el login es exitoso, navegar a la pantalla principal
      navigation.replace('Tab');
    } catch (error) {
      Alert.alert(
        'Error de autenticación',
        error instanceof Error ? error.message : 'Error al iniciar sesión',
      );
    }
  };

  // Mostrar loading mientras se inicializa la autenticación
  if (isInitializing) {
    return (
      <View style={InitViewStyles.container}>
        <LinearGradient
          style={InitViewStyles.gradientStyles}
          start={{x: 0.5, y: 0}}
          end={{x: 0.5, y: 1}}
          colors={[colors.primary, colors.white]}>
          <View style={InitViewStyles.containerImage}>
            <Image
              source={require('../../../assets/images/login.png')}
              style={InitViewStyles.image}
            />
          </View>
          <View style={InitViewStyles.containerTitle}>
            <Text style={InitViewStyles.firstTitle}>Recycler</Text>
            <Text style={InitViewStyles.secondTitle}>App</Text>
          </View>
        </LinearGradient>
        <View style={[InitViewStyles.containerButton, { justifyContent: 'center', alignItems: 'center', flex: 1 }]}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={[InitViewStyles.textHelp, { marginTop: 10, color: colors.primary }]}>
            Verificando sesión...
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View style={InitViewStyles.container}>
      <LinearGradient
        style={InitViewStyles.gradientStyles}
        start={{x: 0.5, y: 0}}
        end={{x: 0.5, y: 1}}
        colors={[colors.primary, colors.white]}>
        <View style={InitViewStyles.containerImage}>
          <Image
            source={require('../../../assets/images/login.png')}
            style={InitViewStyles.image}
          />
        </View>
        <View style={InitViewStyles.containerTitle}>
          <Text style={InitViewStyles.firstTitle}>Recycler</Text>
          <Text style={InitViewStyles.secondTitle}>App</Text>
        </View>
      </LinearGradient>
      <Formik
        initialValues={{email: '', password: ''}}
        validationSchema={creteSchema}
        onSubmit={handleLogin}>
        {({errors, touched, handleSubmit, values, setFieldValue}) => (
          <View>
            {error && (
              <View style={InitViewStyles.errorContainer}>
                <Text style={InitViewStyles.errorText}>{error}</Text>
              </View>
            )}
            <PrincipalTextInput
              value={values.email}
              valueChange={'email'}
              change={setFieldValue}
              style={InitViewStyles.textInput}
              label={'Correo electrónico'}
              mode={'flat'}
              keyboard={'email-address'}
              error={!!errors?.email && touched?.email}
              errorMessage={touched?.email ? errors?.email : undefined}
            />
            <PrincipalTextInput
              value={values.password}
              valueChange={'password'}
              change={setFieldValue}
              style={InitViewStyles.textInput}
              label={'Contraseña'}
              mode={'flat'}
              keyboard={'default'}
              security={true}
              error={!!errors?.password && touched?.password}
              errorMessage={touched?.password ? errors?.password : undefined}
            />
            <TouchableOpacity
              onPress={() => navigation.navigate('ForgotPassword')}>
              <Text style={InitViewStyles.textHelpForgot}>
                ¿Olvidaste tu contraseña?
              </Text>
            </TouchableOpacity>
            <View style={InitViewStyles.containerButton}>
              <PrimaryButton
                text={isLoading ? 'Iniciando...' : 'Iniciar sesión'}
                width={150}
                height={50}
                backgroundColor={colors.primary}
                disabled={isLoading}
                action={() => handleSubmit()}
              />
              <TouchableOpacity
                onPress={() =>
                  openWhatsApp(
                    'Hola, necesito ayuda con la aplicación de recolector.',
                  )
                }>
                <Text style={InitViewStyles.textHelp}>Necesitas Ayuda?</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => navigation.navigate('Register')}>
                <Text style={InitViewStyles.textHelp}>Registrarse</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </Formik>
    </View>
  );
};

export default InitView;
